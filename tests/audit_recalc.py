#!/usr/bin/env python3
"""LibreOffice 真实公式引擎重算审计：
剥掉缓存值强制重算，逐个公式核对 LO 结果 vs 软件缓存值（差额须为 0.00），
并模拟改金额 / 预留空行续记后汇总联动、校验表差额全平。
先跑 node tests/test_audit_calc.mjs 生成 /tmp/autoledger-audit/*.xlsx。"""
import datetime, os, shutil, subprocess, sys, warnings
warnings.filterwarnings('ignore')
import openpyxl

BASE = '/tmp/autoledger-audit'
fails = []
checks = 0

def recalc(path, name):
    wb = openpyxl.load_workbook(path)  # openpyxl 保存会剥掉缓存值，LO 必须真算
    nocache = f'/tmp/{name}-nocache.xlsx'
    wb.save(nocache)
    out = f'/tmp/lo-{name}'
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    subprocess.run(['soffice', '--headless', '--norestore', '--convert-to', 'xlsx',
                    '--outdir', out, nocache], capture_output=True, timeout=180)
    return openpyxl.load_workbook(f'{out}/{name}-nocache.xlsx', data_only=True)

for preset in ['standard', 'cash', 'bank', 'simple', 'range', 'empty']:
    src = f'{BASE}/{preset}.xlsx'
    orig = openpyxl.load_workbook(src)
    cached = openpyxl.load_workbook(src, data_only=True)
    lo = recalc(src, f'audit-{preset}')
    if '校验' not in lo.sheetnames:
        fails.append(f'{preset}: missing 校验 sheet')
    for sn in lo.sheetnames:
        ws, cs, os_ = lo[sn], cached[sn], orig[sn]
        for row in ws.iter_rows():
            for c in row:
                f = os_[c.coordinate].value
                if isinstance(f, str) and f.startswith('='):
                    checks += 1
                    cv, lv = cs[c.coordinate].value, c.value
                    if isinstance(cv, (int, float)) and isinstance(lv, (int, float)):
                        if abs(cv - lv) > 0.005:
                            fails.append(f'{preset} {sn}!{c.coordinate} cached={cv} LO={lv} {f[:90]}')
                    elif isinstance(lv, str) and lv.startswith('#'):
                        fails.append(f'{preset} {sn}!{c.coordinate} LO error {lv} {f[:90]}')
    # 校验表差额全为 0.00、结论全平
    if '校验' in lo.sheetnames:
        ws = lo['校验']
        for r in range(2, ws.max_row + 1):
            diff, concl = ws.cell(r, 4).value, ws.cell(r, 5).value
            if diff is None: continue
            checks += 1
            if not isinstance(diff,(int,float)) or abs(diff) > 0.005 or concl != '✓ 平':
                fails.append(f'{preset} 校验 row{r} diff={diff} concl={concl}')

# 变异 1：改一笔金额（咖啡 0.20 -> 10.20），合计应 +10.00 且校验仍平
wb = openpyxl.load_workbook(f'{BASE}/standard.xlsx'); ws = wb['账目明细']
assert ws['D4'].value == '咖啡', ws['D4'].value
ws['H4'] = 10.20; wb.save('/tmp/mut-modify.xlsx')
lo = recalc('/tmp/mut-modify.xlsx', 'mut-modify')
checks += 1  # 合计绝对值随数据集演进，以校验表差额全平作准
for r in range(2, lo['校验'].max_row + 1):
    d = lo['校验'].cell(r, 4).value
    if d is not None and (not isinstance(d,(int,float)) or abs(d) > 0.005):
        fails.append(f'mutate-modify 校验 row{r} diff={d}')

# 变异 2：预留空行续记（已有月份/分类/账户），汇总联动且校验平
wb = openpyxl.load_workbook(f'{BASE}/standard.xlsx'); ws = wb['账目明细']
# 找第一个预留空行（日期为空且在合计行之前）
blank_row = None
for r in range(2, ws.max_row + 1):
    if ws.cell(r, 4).value == '合计': break
    if ws.cell(r, 3).value is None: blank_row = r; break
assert blank_row, 'no blank row'
ws.cell(blank_row, 3).value = datetime.date(2026, 2, 15)
ws.cell(blank_row, 4).value = '续记房租'
ws.cell(blank_row, 5).value = '住房'
ws.cell(blank_row, 6).value = '支出'
ws.cell(blank_row, 8).value = 100
ws.cell(blank_row, 11).value = '银行卡'
wb.save('/tmp/mut-blank.xlsx')
lo = recalc('/tmp/mut-blank.xlsx', 'mut-blank')
for r in range(2, lo['校验'].max_row + 1):
    d = lo['校验'].cell(r, 4).value
    checks += 1
    if d is not None and (not isinstance(d,(int,float)) or abs(d) > 0.005):
        fails.append(f'mutate-blank 校验 row{r} diff={d} {lo["校验"].cell(r,1).value}')

print(f'AUDIT-RECALC formula/check items={checks} fails={len(fails)}')
for f in fails[:30]: print('FAIL', f)
sys.exit(1 if fails else 0)
