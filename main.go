// 自动做账 AutoLedger — Windows EXE 版
// 双击运行后在本机打开软件界面；所有数据只存在本机，不联网上传。
package main

import (
	"bytes"
	_ "embed"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"

	"github.com/ledongthuc/pdf"
)

//go:embed auto-bookkeeping.html
var indexHTML []byte

const addr = "127.0.0.1:17654"

// openAppWindow 以独立软件窗口打开界面（无地址栏、无标签页），
// 借用系统已有的 Chrome/Edge 内核渲染，不用另外打包一个浏览器，EXE 才能保持小体积。
// 不指定 user-data-dir，沿用该浏览器原有配置，之前记的账本数据不会丢。
func openAppWindow(url string) {
	if runtime.GOOS == "windows" && os.Getenv("AUTOLDGER_BROWSER") == "" {
		candidates := []string{
			os.Getenv("ProgramFiles") + `\Google\Chrome\Application\chrome.exe`,
			os.Getenv("ProgramFiles(x86)") + `\Google\Chrome\Application\chrome.exe`,
			os.Getenv("LOCALAPPDATA") + `\Google\Chrome\Application\chrome.exe`,
			os.Getenv("ProgramFiles(x86)") + `\Microsoft\Edge\Application\msedge.exe`,
			os.Getenv("ProgramFiles") + `\Microsoft\Edge\Application\msedge.exe`,
			os.Getenv("LOCALAPPDATA") + `\Microsoft\Edge\Application\msedge.exe`,
		}
		for _, exe := range candidates {
			if exe == "" {
				continue
			}
			if _, err := os.Stat(exe); err == nil {
				cmd := exec.Command(exe, "--app="+url, "--window-size=1280,880", "--no-first-run")
				if cmd.Start() == nil {
					return
				}
			}
		}
	}
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	case "darwin":
		cmd = exec.Command("open", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	_ = cmd.Start()
}

// 账本数据文件：存到用户配置目录（Windows 上是 %AppData%\AutoLedger\data.json），
// 不再只靠浏览器缓存，清缓存或换浏览器打开都不会丢账。
// 每次写入前把上一版留一份 data.json.bak，写坏了也能找回。
var dataMu sync.Mutex

func dataFilePath() string {
	if p := os.Getenv("AUTOLDGER_DATA"); p != "" {
		return p
	}
	if dir, err := os.UserConfigDir(); err == nil && dir != "" {
		return filepath.Join(dir, "AutoLedger", "data.json")
	}
	if exe, err := os.Executable(); err == nil {
		return filepath.Join(filepath.Dir(exe), "autoldger-data.json")
	}
	return "autoldger-data.json"
}

func handleData(w http.ResponseWriter, r *http.Request) {
	dataMu.Lock()
	defer dataMu.Unlock()
	path := dataFilePath()
	switch r.Method {
	case http.MethodGet:
		b, err := os.ReadFile(path)
		if err != nil {
			// 还没有数据文件：返回空对象，前端会把浏览器里的旧账迁移进来
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			_, _ = w.Write([]byte("{}"))
			return
		}
		var check map[string]string
		if json.Unmarshal(b, &check) != nil {
			http.Error(w, "data file is not valid json", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_, _ = w.Write(b)
	case http.MethodPost:
		body, err := io.ReadAll(io.LimitReader(r.Body, 64<<20))
		if err != nil || len(body) == 0 {
			http.Error(w, "empty body", http.StatusBadRequest)
			return
		}
		var data map[string]string
		if json.Unmarshal(body, &data) != nil {
			http.Error(w, "not a json object of strings", http.StatusBadRequest)
			return
		}
		for k := range data {
			if !strings.HasPrefix(k, "autoldger_") {
				http.Error(w, "unexpected key", http.StatusBadRequest)
				return
			}
		}
		out, err := json.Marshal(data)
		if err != nil {
			http.Error(w, "cannot encode data", http.StatusInternalServerError)
			return
		}
		dir := filepath.Dir(path)
		if err := os.MkdirAll(dir, 0o755); err != nil {
			http.Error(w, "cannot create data dir", http.StatusInternalServerError)
			return
		}
		if old, err := os.ReadFile(path); err == nil && len(old) > 0 {
			_ = os.WriteFile(path+".bak", old, 0o644)
		}
		tmp := path + ".tmp"
		if err := os.WriteFile(tmp, out, 0o644); err != nil {
			http.Error(w, "cannot write data file", http.StatusInternalServerError)
			return
		}
		if err := os.Rename(tmp, path); err != nil {
			http.Error(w, "cannot replace data file", http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	default:
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
	}
}

func parseInvoice(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	data, err := io.ReadAll(io.LimitReader(r.Body, 32<<20))
	if err != nil || len(data) == 0 {
		http.Error(w, "empty file", http.StatusBadRequest)
		return
	}
	reader, err := pdf.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		http.Error(w, "not a readable pdf", http.StatusBadRequest)
		return
	}
	textReader, err := reader.GetPlainText()
	if err != nil {
		http.Error(w, "cannot extract text", http.StatusBadRequest)
		return
	}
	text, err := io.ReadAll(textReader)
	if err != nil {
		http.Error(w, "cannot extract text", http.StatusBadRequest)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_ = json.NewEncoder(w).Encode(map[string]string{"text": string(text)})
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write(indexHTML)
	})
	mux.HandleFunc("/api/data", handleData)
	mux.HandleFunc("/api/parse-invoice", parseInvoice)
	mux.HandleFunc("/api/exit", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
		go func() {
			time.Sleep(200 * time.Millisecond)
			os.Exit(0)
		}()
	})

	url := "http://" + addr + "/"
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		// 已经在运行了：直接打开界面即可，避免开两个
		openAppWindow(url)
		return
	}
	fmt.Println("自动做账 AutoLedger 正在运行：" + url)
	fmt.Println("关闭这个窗口即可退出软件。账本数据保存在本机文件：" + dataFilePath())
	go func() {
		time.Sleep(300 * time.Millisecond)
		openAppWindow(url)
	}()
	_ = http.Serve(ln, mux)
}
