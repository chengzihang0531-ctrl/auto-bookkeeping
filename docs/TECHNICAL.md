# 自动做账 AutoLedger 技术文档

## 架构
单文件前端 `auto-bookkeeping.html`（界面+逻辑+10语言（简/繁/英/越/马来/印尼/法/日/俄/西，中文与越南语重点校对））+ Go 壳 `main.go`（内嵌 HTML、独立窗口、本地数据文件读写、发票 PDF 文字提取 API）。无服务器、无账号、无联网上传。

## 目录结构
- `auto-bookkeeping.html` 网页版/界面源码
- `main.go` Windows 壳与本地 API
- `sample-bill.csv` 示例账单
- `tests/` Node/openpyxl 测试（导出预设/导入形态/i18n 残留/公式校验）
- `.github/workflows/build-windows.yml` 打 v* 标签自动构建 EXE 附 Release

## Excel 引擎（v3）
导出：手写 OOXML（zip+XML），4 种样式预设（标准/现金日记账/银行流水/简洁流水），真公式（SUMIFS/COUNTIFS/EDATE）、凭证号按月编号、累计结余公式、中文大写金额公式（[DBNum2]）、数据校验下拉（隐藏 _lists 表）、条件格式（大额/待报销/负结余/重复行/预算数据条）、原生图表（柱状+饼图）、报销单/发票台账/预算执行/年度汇总/账户流水/校验（勾稽差额公式）/操作日志（可选）表、打印标题/区域/页眉页脚、可选工作表保护（防误改非加密）、文档属性；公式版/数值版可选。
导入：表头定位（合并/两行/无表头推断）、中英越（含无声调）表头别名、年月日分列、多日期/金额形态（括号负数/红字/中文大写/万元）、期初/合计/结转行处理、横向月份表转置、未识别列并入备注、列映射界面+模板、粘贴 TSV、校验报告；.xls 提示另存 xlsx，加密/损坏人话报错。CSV 支持 GBK/UTF-8 与逗号/分号/制表符自动识别。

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
AutoLedger is a local-first bookkeeping app: bill/invoice-PDF auto-entry, multi-account, budgets, reports, formula-rich Excel export (4 presets, native charts, data validation, conditional formatting) with widest-format import (merged/no headers, Chinese uppercase amounts, horizontal month tables, column mapping + validation report), CSV/PDF export, 10 languages with Chinese and Vietnamese carefully proofread. Data stays on your device. Build with Go as above; MIT licensed.
