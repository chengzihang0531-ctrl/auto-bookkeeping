# 自动做账 AutoLedger 技术文档

## 架构
单文件前端 `auto-bookkeeping.html`（界面+逻辑+6语言）+ Go 壳 `main.go`（内嵌 HTML、独立窗口、本地数据文件读写、发票 PDF 文字提取 API）。无服务器、无账号、无联网上传。

## 目录结构
- `auto-bookkeeping.html` 网页版/界面源码
- `main.go` Windows 壳与本地 API
- `sample-bill.csv` 示例账单
- `.github/workflows/build-windows.yml` 打 v* 标签自动构建 EXE 附 Release

## 构建
需 Go：`GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H windowsgui" -o 自动做账.exe .`

## 数据格式与隐私
Windows 版账本 `%AppData%\AutoLedger\data.json`（含 .bak 上一版）；网页版 localStorage。备份为 JSON（含全部账本/账户/预算/目标/周期/借贷/规则，兼容 v1）。PIN 仅哈希防窥，非强加密。导出 Excel/CSV/PDF 本地生成。

## 依赖与许可证
本项目 MIT。Go 标准库为主；界面借用系统 Chrome/Edge 内核渲染。

## 常见问题
- SmartScreen 提示：未购签名，更多信息→仍要运行。
- 换电脑：备份账本→新设备恢复。
- 发票识别：电子发票 PDF（文字层）；扫描件 OCR 暂不支持。
- 银行同步：不支持直连，导入银行导出 CSV/Excel/OFX/QIF。

## 开发者联系
Cheng (Cay) · https://cillicay.eu.cc · chengzihang0531@gmail.com · QQ 1250852360

## English Summary
AutoLedger is a local-first bookkeeping app: bill/invoice-PDF auto-entry, multi-account, budgets, reports, Excel/CSV/PDF export, 6 languages. Data stays on your device. Build with Go as above; MIT licensed.
