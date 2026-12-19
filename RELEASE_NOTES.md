# 自动做账 AutoLedger v3.0.1（计算审计修复）

## 中文
- **独立计算正确性审计**：用已知答案数据集逐项核对软件内统计、导出 Excel 公式（LibreOffice 真实公式引擎剥缓存重算）与手算期望，三方一致、差额全为 0.00；修复审计发现的公式与金额解析错误（年度/预算 DATE 条件、月度/年度笔数公式、累计结余含转账还款、账户余额公式、现金/银行/简洁预设缺转账列、范围导出期初勾稽、2.675 类金额误判千分位、一句话记账数量误作金额、拆分差 1 分放行等）。
- **专业防错**：导出新增「校验」表（三方勾稽、期初+本期-期末、账户余额合计、借贷平衡，差额非零标红）；导出前自检弹窗；修改留痕操作日志（只存本机，导出可选附表）；金额一律按分整数运算。
- 新增审计回归测试 `tests/test_audit_calc.mjs` + `tests/audit_recalc.py`。

## English
- Independent calculation audit with a known-answer dataset: in-app totals vs exported Excel formulas (recalculated in LibreOffice with cached values stripped) vs hand-computed expectations — all differences 0.00. Fixed formula and amount-parsing errors found by the audit.
- Professional safeguards: reconciliation "Check" sheet, pre-export self-check, change-history operation log (local only), all money computed in integer cents.

---
# 自动做账 AutoLedger v3.0.0

## 中文

本地运行、开源的自动做账软件。账本只存自己电脑，不联网、不上传，断网/内网可用。

### 本次更新（v3.0.0）
- **Excel 导出细节拉满**：4 种样式预设（标准账本 / 现金日记账式 / 银行流水式 / 简洁流水账式）；明细带序号、按月凭证号、逐行累计结余公式、中文大写金额、分类/账户下拉校验（含预留空行，可在 Excel 直接续记）、条件格式（大额支出/待报销/负结余/重复行）；原生月度收支柱状图 + 分类支出饼图；新增年度汇总、账户流水、报销单（签字栏）、发票台账、预算执行（数据条）表；导出选项（时间范围/包含表/列顺序隐藏/列名自定义/金额与日期格式/公式版或数值版/表名前缀/纸张方向/锁定公式单元格）全部记住。
- **导入兼容最宽**：合并表头、两行表头、无表头推断、年月日分列、多种日期金额形态（括号负数/红字负数/中文大写金额/万元单位）、期初余额与合计/结转行处理、横向月份表转置、未识别列并入备注不丢数据；列映射界面（借贷方向开关、模板复用）、从 Excel 复制粘贴导入、导入前校验报告；CSV 的 GBK/UTF-8 与分隔符自动识别；.xls 明确提示另存为 xlsx。
- **10 种语言**：简体中文 / 繁體中文 / English / Tiếng Việt / Bahasa Melayu / Bahasa Indonesia / Français / 日本語 / Русский / Español。中文与越南语重点校对（会计术语、越南语金额日期格式、导出表头图表下拉全覆盖）；导入识别中/英/越南语（含无声调）表头。
- 快捷键（Ctrl+S 导出 Excel、Ctrl+N 记一笔、/ 一句话记账）、金额算式输入（35+12*2）、日期快捷按钮。

### 下载
- Windows：下载本 Release 的 `自动做账.exe`，双击即用（免安装）。首次运行若出现 SmartScreen 蓝色提示，点「更多信息 → 仍要运行」。
- 其他系统：下载源码里的 `auto-bookkeeping.html`，浏览器打开即可（发票 PDF 识别为 Windows 版功能）。

## English

Local-first, open-source bookkeeping. Your ledger stays on your device — no account, no upload, works offline.

### What's new in v3.0.0
- **Formula-rich Excel export**: 4 style presets (standard / cash journal / bank statement / simple); serial numbers, monthly voucher numbers, running-balance formulas, Chinese uppercase amounts (Chinese exports), dropdown validation with reserved blank rows, conditional formatting; native column + pie charts; annual summary, account flow, reimbursement sheet with signature lines, invoice ledger, budget execution with data bars; export options (date range, sheets, column order/hiding/renaming, amount & date formats, formula or values mode, sheet-name prefix, paper/orientation, formula-cell locking) all remembered.
- **Widest-format import**: merged/two-row/no headers, split date columns, many amount formats (parenthesized/red-font negatives, Chinese uppercase, ten-thousand unit), opening/total row handling, horizontal month-table transpose, unrecognized columns preserved in notes; column-mapping UI with templates, paste-from-Excel import, pre-import validation report; CSV encoding/delimiter auto-detection.
- **10 languages** with Chinese and Vietnamese carefully proofread (accounting terms, Vietnamese number/date formats across UI and Excel export); import recognizes Chinese/English/Vietnamese (incl. no-accent) headers.
- Keyboard shortcuts, amount-expression input (35+12*2), date quick buttons.

### Download
- Windows: download `自动做账.exe` from this release and double-click (no install). If SmartScreen appears, choose "More info → Run anyway".
- Other systems: open `auto-bookkeeping.html` from the source in any browser (invoice-PDF recognition is Windows-only).

MIT licensed. Developer: Cheng (Cay) · https://cillicay.eu.cc · chengzihang0531@gmail.com
