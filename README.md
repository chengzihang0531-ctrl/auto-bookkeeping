# 自动做账 AutoLedger v3

一个本地运行、开源的自动做账 / 个人财务软件，复刻主流记账软件能在本地实现的主要功能。

- **Windows 版**：双击 `自动做账.exe` 以独立软件窗口打开（免安装，约 6.7 MB，无地址栏/标签页；界面借用系统 Chrome/Edge 内核渲染，所以体积小，数据仍只存本机），发票 PDF 识别最完整
- **网页版**：双击 `auto-bookkeeping.html` 用浏览器打开，不用安装、不用注册、断网可用

账本只保存在自己设备里，不联网上传，**断网、内网电脑也能用**（界面和全部功能都打包在本地，不加载任何外网资源）。v1 的账本数据会自动迁移，不会丢失。

## 多语言 / Languages

界面支持 10 种语言：**简体中文 / 繁體中文 / English / Tiếng Việt / Bahasa Melayu / Bahasa Indonesia / Français / 日本語 / Русский / Español**。右上角 🌐 处切换，立即生效并记住选择；首次打开按系统语言自动匹配。中文（简体）与越南语做了重点校对：会计术语按当地习惯（凭证/借方贷方/期初余额/待报销；Chứng từ/Nợ/Có/Số dư đầu kỳ/Chờ hoàn ứng/Diễn giải），越南语金额用点分千位、逗号小数、日期 dd/mm/yyyy，导出 Excel 同步。金额与日期格式随语言本地化（不换算汇率）。内置分类、账户类型等显示随语言翻译，存储值不变、兼容旧数据；用户自己输入的说明、商户名、自定义分类/账户名按原文显示。导出 Excel 的表名/表头/图表标题/下拉选项/页眉页脚/报销单签字栏跟随当前语言，中文大写金额列只在中文导出出现。导入能识别中/英/越南语（含无声调）表头。一句话记账的中文解析在所有语言下都可用。

## 功能

### 记账
- **一句话记账**：输入「午饭 35」「工资到账 8000」「昨天打车 28」，自动识别金额、收支和分类
- **完整记账表单**：收入 / 支出 / 转账、日期、金额、分类、账户、标签、备注、待报销标记
- **编辑 / 复制账目**，**拆分账单**（一笔拆到多个分类），**AA 分摊**（自动算自己那份，可记一笔待收）
- **账单自动导入**：微信支付 / 支付宝 / 银行流水的 CSV、Excel（.xlsx）可一次拖多个，自动识别表头、去重、分类，跳过已关闭交易和「不计收支」行；也支持通用财务格式 **OFX / QIF** 导入
- **自制 Excel 表格导入（格式兼容最宽）**：习惯自己用 Excel 做账的，表格直接拖进来即可。表头：合并单元格表头、两行表头、无表头纯数据（按列内容推断）、表头带单位括号（如「金额（元）」）、中英越混合表头都认。日期：年月日分列、2026/12/20、2026.12.20、12月20日、Excel 序列号、带时间都认。金额：千分位、¥/$、括号负数、红字负数、中文大写金额、万元/元单位开关、「元」后缀都认。结构：期初余额行转初始余额、本月合计/本年累计/结转行跳过、科目编码/部门/项目/经办人等未识别列并入备注不丢数据、一借多贷凭证多行提示、横向月份展开表（行=分类、列=1-12月）转置导入。文件：.xlsx/.csv（GBK/UTF-8 自动识别，逗号/分号/制表符自动识别）/.tsv/从 Excel 复制粘贴导入；.xls 老格式会明确提示另存为 xlsx；加密/损坏文件给人话报错。导入前有**列映射界面**（逐列指定用途、借贷方向开关、映射存模板复用）和**校验报告**（日期失败/金额异常/重复/空行计数与行号、预览确认可取消）。全部本地解析，不上传
- **发票 PDF 自动识别**：电子发票 PDF 批量拖入，自动提取开票日期、价税合计、税额、销售方、项目、发票号码，自动入账、按发票号去重；可下载按「日期_销售方_金额_发票号」重命名整理好的发票包
- **自动分类 + 学习 + 规则管理**：内置中文商户规则；改一次分类软件会记住；也可自己加「关键词 → 分类」规则并应用到旧账

### 账户与资产
- **多账户**：现金 / 银行卡 / 支付宝 / 微信 / 信用卡 / 投资，增删改、初始余额、余额自动计算
- **信用卡**额度、可用额度、欠款、还款日提醒
- **转账 / 还款**不计入收支；**资产 / 负债 / 净资产**总览，账户资产分布图

### 预算与计划
- **总预算 + 分类预算（信封预算）**：每分类每月预算、已用 / 剩余 / 超支标红提醒
- **周期账单 / 订阅**：房租、会员、工资等按周 / 月 / 年自动生成账目（防重复），未来到期提醒
- **存钱目标**：目标金额、已存、截止日、存入、进度条
- **借贷往来**：借出 / 借入、待收待还汇总、标记已还清
- **现金流预测**：按周期账单 + 近 3 个月平均收支，预测下个月结余

### 报表
- 近 6 / 12 个月**收支趋势图**、支出**分类占比环图**、**记账日历**（每日支出热力）、**年度汇总**、账户资产分布（纯本地绘制，无外部库）
- 自动分析：最大支出、储蓄率、异常大额、与上月对比、预算超支、信用卡还款提醒
- **高级筛选**：日期范围、金额范围、账户、标签、待报销；勾选批量删除 / 删除当前筛选结果

### 数据与隐私
- **多账本**：个人 / 小店 / 公司等账本切换与新建，数据互不干扰
- **自定义分类**，出现在所有下拉里
- **整理成通用格式下载（带公式的 Excel，细节拉满）**：4 种导出样式预设（标准账本 / 现金日记账式 / 银行流水式 / 简洁流水账式，列结构与借贷/收支表达不同，可选并记住；列名可改、列顺序可调、可隐藏列、日期格式可选）。明细表带序号、按月自动凭证号（如 202612-001）、逐行累计结余公式、中文大写金额（公式生成）、分类/账户/收支类型下拉校验（含预留空行带公式校验，在 Excel 里可直接续记）、条件格式（大额支出标色、待报销高亮、负结余红字、重复行提示）。工作表：账目明细 / 月度汇总 / 分类汇总 / 图表（原生月度收支柱状图+分类支出饼图，随数据联动）/ 年度汇总 / 账户 / 账户流水 / 报销单（待报销明细+合计+大写+报销人/审核/批准签字栏）/ 发票台账（税率公式）/ 预算执行（执行率数据条）/ 存钱目标。导出选项：时间范围（本月/今年/全部/自定义）、包含哪些表、金额格式（¥/纯数字/千分位）、公式版/数值版、表名前缀、纸张 A4/Letter、纵横向、预留空行数、可选锁定公式单元格（防误改，非加密）、文档属性；全部设置记住。**汇总全部是真公式**（SUMIFS / COUNTIFS 引用明细表），改一笔金额自动重算。排版：表头样式、金额格式、冻结首行、自动筛选、边框、合计行、每表打印标题/页边距/打印区域/页眉页脚页码。也可下载 CSV、PDF 报表
- **键盘快捷键**：Ctrl+S 导出 Excel、Ctrl+N 记一笔、/ 聚焦一句话记账；金额输入支持算式（如 35+12*2）；日期快捷（今天/昨天/本月初）
- **完整备份 / 恢复**：包含全部账本、账户、预算、目标、周期、借贷、规则；兼容 v1 旧备份
- **隐藏金额开关、深色模式、本地密码锁**（PIN 哈希存储；这是本地防窥，不是强加密，数据本身没有加密）

## 明确不做的功能（及原因）

- **云同步 / 多人协作**：需要服务器和账号体系，本地版不做
- **银行账号直连同步**：需要银行接口资质和账号授权，本地版只支持导入银行导出的账单文件
- **扫描件发票 OCR**：需要 OCR 引擎，暂不支持；电子发票 PDF（带文字层）可直接识别
- **专业报税**：需要税务资质与各地规则，本软件只做记账整理，不提供报税服务

## 账单从哪里导出

- 微信：我 → 服务 → 钱包 → 账单 → 常见问题 → 下载账单
- 支付宝：我的 → 账单 → 右上角「...」→ 开具交易流水证明 / 下载账单
- 银行 App：流水查询 → 导出 CSV / Excel / OFX

## 隐私

Windows 版的账本数据保存在本机数据文件 `%AppData%\AutoLedger\data.json` 中（每次写入自动保留上一版 `data.json.bak`），不联网、不上传；清浏览器缓存、换浏览器打开都不会丢账，旧版本存在浏览器里的账会在首次打开新版时自动迁移进数据文件。网页版数据存在浏览器 localStorage 中。换电脑前请用「备份账本」导出，再在新设备「恢复备份」。密码锁只是防窥，忘了 PIN 可删除数据文件重新开始（账本也会一起没），请先备份。

## 从源码构建 EXE

需要 Go：`GOOS=windows GOARCH=amd64 go build -ldflags="-s -w -H windowsgui" -o 自动做账.exe .`

## 路线图

- [x] 电子发票 PDF 批量识别、重命名、导出 Excel
- [x] Windows EXE 打包
- [x] 多账户 / 转账 / 信用卡、分类预算、周期账单、存钱目标、借贷往来
- [x] 趋势图 / 环图 / 记账日历 / 年度汇总、现金流预测
- [x] 多账本、自定义分类、自动规则管理、OFX/QIF 导入
- [x] 隐藏金额、深色模式、本地密码锁
- [x] 10 种界面语言（简体中文 / 繁體中文 / English / Tiếng Việt / Bahasa Melayu / Bahasa Indonesia / Français / 日本語 / Русский / Español），中文与越南语重点校对
- [x] Excel 细节全集：4 种导出预设、凭证号/累计结余/大写金额/下拉校验/条件格式/原生图表/报销单/发票台账/预算执行/打印与保护选项
- [x] 导入兼容最宽：合并/多行/无表头、年月日分列、大写金额、横向月份表、期初/合计行、列映射模板、粘贴导入、校验报告
- [x] 带公式的 Excel 导出（改金额汇总自动重算）+ 自制表格导入（分列/正负/借贷、多工作表）
- [ ] 扫描件发票 OCR
- [ ] macOS 版打包

## 协议

MIT

## English

AutoLedger is a local-first, open-source bookkeeping app. Everything runs on your own device — no account, no upload, works offline / on intranet PCs.

- **Windows**: double-click `自动做账.exe` (standalone window, no install). **Web**: open `auto-bookkeeping.html` in any browser.
- **10 languages**: Simplified Chinese, Traditional Chinese, English, Vietnamese, Malay, Indonesian, French, Japanese, Russian, Spanish. Chinese and Vietnamese are carefully proofread with local accounting terms; Vietnamese uses dot thousand separators, comma decimals and dd/mm/yyyy dates, including in Excel exports.
- **Excel export with live formulas**: 4 style presets (standard ledger / cash journal / bank statement / simple ledger), monthly voucher numbers, running-balance formulas, Chinese uppercase amount column (Chinese exports only), dropdown validation with reserved blank rows for continuing in Excel, conditional formatting (large expenses, pending reimbursement, negative balance, duplicate rows), native charts, annual summary, account flow, reimbursement sheet with signature lines, invoice ledger, budget execution with data bars, print setup and optional sheet protection. Edit any amount in Excel and all summaries recalculate.
- **Widest-format import**: merged/two-row/no headers (inferred), split year-month-day columns, many date/amount formats (parenthesized negatives, red-font negatives, Chinese uppercase amounts, ten-thousand unit), opening-balance and total rows, horizontal month tables transposed, unrecognized columns kept in notes, column-mapping UI with saved templates, paste-from-Excel import, and a validation report before confirming. CSV auto-detects GBK/UTF-8 and comma/semicolon/tab delimiters. Chinese/English/Vietnamese (incl. no-accent) headers recognized.
- Plus: one-sentence entry, WeChat/Alipay/bank statement import, e-invoice PDF recognition, multi-account, credit cards, budgets, recurring bills, savings goals, loans, reports, multi-book, dark mode, local PIN lock.
- Not included (by design): cloud sync, direct bank connections, scanned-invoice OCR, tax filing.

MIT licensed. Developer: Cheng (Cay) · https://cillicay.eu.cc · chengzihang0531@gmail.com
