import fs from 'fs';
const html=fs.readFileSync(process.env.HOME+'/workspace/auto-bookkeeping/auto-bookkeeping.html','utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
function makeEl(){return{value:'',textContent:'',innerHTML:'',hidden:false,checked:false,style:{},dataset:{},
 classList:{add(){},remove(){},toggle(){},contains:()=>false},addEventListener(){},appendChild(){},click(){},
 setAttribute(){},getAttribute:()=>null,querySelectorAll:()=>[],querySelector:()=>null,closest:()=>null,after(){},scrollIntoView(){},focus(){}}}
const els={};
globalThis.document={getElementById:id=>els[id]||(els[id]=makeEl()),createElement:()=>makeEl(),
 querySelectorAll:()=>[],querySelector:()=>null,body:makeEl(),documentElement:{},title:'',addEventListener(){}};
globalThis.window=globalThis;globalThis.location={protocol:'file:'};
Object.defineProperty(globalThis,'navigator',{value:{language:'zh-CN'},configurable:true});
const store=new Map();
globalThis.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
globalThis.sessionStorage={getItem:()=>null,setItem(){}};
eval(code+`;globalThis.__api={addTx,addTransfer,buildXLSX,analyzeImport,applyImport,parseCSV,parseMoneyX,parseDateStrict,
 cnUpperToNumber,cnUpper,evalAmountExpr,xlOpts,importRows,
 get txs(){return txs},set txs(v){txs=v},get S(){return S},get settings(){return settings},
 applyLang,I18N,save};`);
const A=globalThis.__api;
let pass=0,fail=0;
const ok=(c,n,x='')=>{if(c){pass++;console.log('PASS',n)}else{fail++;console.log('FAIL',n,x)}};
A.S.accounts.push({id:'bank2',name:'招商银行卡',type:'银行卡',initial:1000});
A.S.catBudgets={'餐饮':2000};
A.S.goals.push({id:'g1',name:'旅行基金',target:10000,saved:3500,deadline:'2027-06-01'});
A.addTx('2026-11-05','工资到账',8000,'in','手动',{cat:'工资',accountId:'bank2'});
A.addTx('2026-11-06','午饭',35.5,'out','手动',{cat:'餐饮',accountId:'cash',reimburse:true});
A.addTx('2026-12-02','超市购物',199.99,'out','手动',{cat:'购物',accountId:'cash',tax:11.32,invoiceNo:'26112000000123456789'});
A.addTx('2026-12-03','大额设备',5000,'out','手动',{cat:'办公经营',accountId:'bank2'});
A.addTransfer('2026-12-04',500,'bank2','cash','取现');
for(const preset of ['standard','cash','bank','simple']){
  A.settings.xl=undefined;const o=A.xlOpts();o.preset=preset;o.protect=1;o.protectPw='1234';
  const buf=Buffer.from(await A.buildXLSX().arrayBuffer());
  fs.writeFileSync('/tmp/export-'+preset+'.xlsx',buf);
  ok(buf.length>5000,'export preset '+preset,buf.length);
}
for(const lang of ['vi','en','zh-TW','ru']){
  A.applyLang(lang,false);A.settings.xl=undefined;A.xlOpts().preset='standard';
  const buf=Buffer.from(await A.buildXLSX().arrayBuffer());
  fs.writeFileSync('/tmp/export-'+lang+'.xlsx',buf);
  ok(buf.length>5000,'export lang '+lang);
}
A.applyLang('zh',false);
A.settings.xl=undefined;{const o=A.xlOpts();o.formula=0;o.range='month';
 const buf=Buffer.from(await A.buildXLSX().arrayBuffer());fs.writeFileSync('/tmp/export-values.xlsx',buf);ok(buf.length>3000,'export values mode');}
A.settings.xl=undefined;
ok(A.cnUpper(1234.56)==='壹仟贰佰叁拾肆元伍角陆分','cnUpper',A.cnUpper(1234.56));
ok(A.cnUpper(100000)==='壹拾万元整','cnUpper wan',A.cnUpper(100000));
ok(A.cnUpperToNumber('壹仟贰佰叁拾肆元伍角陆分')===1234.56,'cnUpperToNumber');
ok(A.evalAmountExpr('35+12*2')===59&&A.evalAmountExpr('(100+20)/3')===40&&isNaN(A.evalAmountExpr('1;alert(1)')),'evalAmountExpr');
ok(A.parseDateStrict('2026.12.20')==='2026-12-20','date dot');
ok(A.parseDateStrict('20/12/2026')==='2026-12-20','date dd/mm');
ok(A.parseDateStrict('12月20日')===new Date().getFullYear()+'-12-20','date cn');
ok(A.parseDateStrict('46000')!==null,'date serial');
ok(A.parseDateStrict('garbage')===null,'date fail null');
ok(A.parseMoneyX('(1,234.50)')===-1234.5,'money paren');
ok(A.parseMoneyX('1.234.567,89')===1234567.89,'money vi format',A.parseMoneyX('1.234.567,89'));
ok(A.parseMoneyX('2.5万元')===25000,'money wan');
ok(A.parseMoneyX('100',{red:true})===-100,'money red');
function reset(){A.txs.length=0}
function imp(rows,opts){reset();return A.analyzeImport(rows,opts||{})}
let a=imp([['日期','摘要','收入','支出','部门','经办人'],
 ['2026/12/01','工资','8000','','财务部','张三'],['2026.12.02','午饭','','35','行政','李四'],
 ['','本月合计','8000','35','',''],['bad','坏日期','10','','',''],['2026-12-03','坏金额','abc','','',''],
 ['2026-12-01','工资','8000','','财务部','张三']]);
ok(a.ok&&a.report.ready===2,'import basic+dup+report',JSON.stringify(a.report));
ok(a.report.dateFail.length===1&&a.report.amountBad.length===1&&a.report.skipTotal.length===1,'import report counts');
ok(a.entries[0].note.includes('部门:财务部'),'extra cols to note',a.entries[0].note);
a=imp([['现金日记账','','','',''],['日期','凭证号','摘要','借方','贷方'],
 ['2026-12-01','001','收款','1000',''],['2026-12-01','001','付款','','200'],['2026-12-02','002','付款','','50']]);
ok(a.ok&&a.entries.length===3&&a.report.voucherMulti===1,'voucher multi',JSON.stringify(a.report));
a=imp([['日期','摘要','借方','贷方'],['2026-12-01','银行付款','300','']],{debitDir:'out'});
ok(a.entries[0].type==='out','debit dir switch');
a=imp([['年','月','日','说明','金额'],['2026','12','5','午饭','-35'],['2026','12','6','工资','8000']]);
ok(a.ok&&a.entries[0].date==='2026-12-05'&&a.entries[1].type==='in','ymd split');
a=imp([['2026-12-01','午饭','-35'],['2026-12-02','工资','8000'],['2026-12-03','打车','-28']]);
ok(a.ok&&a.report.inferred&&a.entries.length===3,'no header infer',JSON.stringify(a.report));
a=imp([['分类','1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
 ['餐饮','100','120','0','90','80','70','60','50','40','30','20','10']]);
ok(a.ok&&a.report.transposed&&a.entries.length===11,'horizontal months',a.entries.length);
a=imp([['Ngày','Diễn giải','Thu','Chi','Số dư'],['01/12/2026','Lương','8000','','8000'],['02/12/2026','Ăn trưa','','35','7965']]);
ok(a.ok&&a.entries.length===2&&a.entries[0].date==='2026-12-01','vi headers',JSON.stringify(a.entries));
a=imp([['Ngay','Dien giai','Thu','Chi'],['01/12/2026','Luong','8000','']]);
ok(a.ok&&a.entries.length===1,'vi no-accent headers');
a=imp([['Date','Description','Income','Expense','Category','Account','Balance'],
 ['2026-12-01','Salary','8000','','Salary','Bank','8000']]);
ok(a.ok&&a.entries.length===1,'en headers');
a=imp([['日期','摘要','金额（元）'],['2026-12-01','大写金额','壹仟元整'],['2026-12-02','万元','2.5']],{unit:10000});
ok(a.ok&&a.entries[0].amount===10000000,'unit wan + upper',JSON.stringify(a.entries.map(e=>e.amount)));
a=imp([['日期','摘要','收入','支出'],['','期初余额','5000',''],['2026-12-01','午饭','','35']]);
ok(a.openingRows.length===1&&a.openingRows[0].amount===5000,'opening row');
a=imp([['日期','科目编码','科目名称','摘要','借方','贷方'],['2026-12-01','1001','库存现金','收款','100','']]);
ok(a.ok&&a.entries[0].note.includes('科目编码:1001'),'account code to note',a.entries[0].note);
let rows=A.parseCSV('日期;摘要;金额\n2026-12-01;午饭;-35');
ok(rows[0].length===3,'csv semicolon');
rows=A.parseCSV('日期\t摘要\t金额\n2026-12-01\t午饭\t-35');
ok(rows[0].length===3,'csv tab');
a=imp([['甲','乙','丙'],['2026-12-01','午饭','-35']],{mapping:['date','desc','amount'],headerRow:0,header:['甲','乙','丙']});
ok(a.ok&&a.entries.length===1,'manual mapping');
reset();A.S.accounts[0].initial=0;
a=A.analyzeImport([['日期','摘要','收入','支出'],['','期初余额','500',''],['2026-12-01','午饭','','35']]);
const res=A.applyImport(a,'test');
ok(res.added===1&&A.S.accounts[0].initial===500,'apply opening',JSON.stringify(res)+' init='+A.S.accounts[0].initial);
const base=Object.keys(A.I18N.en).sort().join('|');
for(const l of Object.keys(A.I18N)){
  ok(Object.keys(A.I18N[l]).sort().join('|')===base,'i18n aligned '+l,Object.keys(A.I18N[l]).length);
  ok(Object.values(A.I18N[l]).every(v=>v&&String(v).trim()),'i18n no empty '+l);
}
console.log('langs',Object.keys(A.I18N).join(','));
console.log(`RESULT pass=${pass} fail=${fail}`);
process.exit(fail?1:0);
