import openpyxl, zipfile, sys
fails=[]
def ok(c,n,x=''):
    print(('PASS' if c else 'FAIL'),n,x if not c else '')
    if not c: fails.append(n)
for preset in ['standard','cash','bank','simple']:
    f=f'/tmp/export-{preset}.xlsx'
    wb=openpyxl.load_workbook(f)
    names=wb.sheetnames
    print(preset,names)
    ok(len(names)>=8,f'{preset} sheets>=8',names)
    ws=wb[names[0]]
    headers=[c.value for c in ws[1]]
    print(' headers',headers)
    formulas=[c.value for row in ws.iter_rows() for c in row if isinstance(c.value,str) and c.value.startswith('=')]
    ok(len(formulas)>=5,f'{preset} detail formulas',len(formulas))
    ok(ws.protection.sheet, f'{preset} protection on')
    ok(ws.freeze_panes=='A2',f'{preset} freeze',ws.freeze_panes)
    ok(ws.auto_filter.ref is not None,f'{preset} filter')
    ok(ws.print_title_rows is not None,f'{preset} print titles',ws.print_title_rows)
    ok(ws.print_area not in (None,''),f'{preset} print area',ws.print_area)
    if preset=='standard':
        ok('序号' in headers and '凭证号' in headers and '累计结余' in headers and '大写金额' in headers,'standard extra cols')
        ok(len(ws.data_validations.dataValidation)>=3,'validations',len(ws.data_validations.dataValidation))
        ok(len(ws.conditional_formatting._cf_rules)>=3,'cond fmt',len(ws.conditional_formatting._cf_rules))
        vals=[c.value for row in ws.iter_rows(min_col=2,max_col=2) for c in row]
        ok(any(isinstance(v,str) and v.startswith('202612-') for v in vals),'voucher numbering',vals[:6])
    z=zipfile.ZipFile(f)
    ok('xl/charts/chart1.xml' in z.namelist(),f'{preset} chart1')
    ok('docProps/core.xml' in z.namelist(),f'{preset} core props')
    ok('月度收支图' in z.read('xl/charts/chart1.xml').decode(),f'{preset} chart title')
    ok(wb.properties.creator=='AutoLedger',f'{preset} creator',wb.properties.creator)
wb=openpyxl.load_workbook('/tmp/export-vi.xlsx')
ws=wb[wb.sheetnames[0]]
headers=[c.value for c in ws[1]]
print('vi headers',headers)
ok(not any(h and '大写' in str(h) for h in headers),'vi no upper col')
ok(any(h=='Ngày' for h in headers),'vi date header')
fmt=None
for row in ws.iter_rows(min_row=2,max_row=3):
    for c in row:
        nf=str(c.number_format or '')
        if 'yyyy' in nf or 'dd' in nf: fmt=nf
ok(fmt=='dd/mm/yyyy','vi date format',fmt)
wb=openpyxl.load_workbook('/tmp/export-values.xlsx')
ws=wb[wb.sheetnames[0]]
formulas=[c.value for row in ws.iter_rows() for c in row if isinstance(c.value,str) and c.value.startswith('=')]
ok(len(formulas)==0,'values mode no formulas',formulas[:3])
print('FAILURES',fails)
sys.exit(1 if fails else 0)
