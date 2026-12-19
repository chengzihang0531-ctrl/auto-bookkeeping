/* 计算正确性审计回归测试：已知答案数据集，分级精确。
   数据集（手算期望）：
   账户 现金期初1000 / 银行卡5000 / 信用卡-2000
   收入合计 16020.20（0.01+8000.10+19.99+8000.10），支出合计 4035.19（0.10+0.20+1234.56+300.33+2500，
   不含转账还款100与两笔转账），结余 11985.01
   现金 1519.69，银行卡 16365.32，信用卡 -2000，资产 18385.06，负债 2200.02，净资产 16185.04 */
import fs from 'fs';
const html=fs.readFileSync(new URL('../auto-bookkeeping.html',import.meta.url),'utf8');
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
eval(code+`;globalThis.__api={addTx,addTransfer,buildXLSX,analyzeImport,applyImport,parseMoneyX,parseMoney,cnUpper,cnUpperToNumber,
 evalAmountExpr,xlOpts,accountBalance,netWorth,loanTotals,catBudgetStatus,addSplitTx,addAATx,forecast,trendData,
 parseInvoiceText,auditBook,logOp,round2,toCents,sumAmt,quickAdd,
 get txs(){return txs},set txs(v){txs=v},get S(){return S},get settings(){return settings},applyLang,save,
 setQuick(v){document.getElementById('quick').value=v}};`);
const A=globalThis.__api;
let pass=0,fail=0;
const eq=(got,want,name)=>{const ok=typeof want==='number'?Math.abs(got-want)<0.000001:got===want;
  if(ok)pass++;else{fail++;console.log('FAIL',name,'got',got,'want',want)}};
const ok=(cond,name,extra)=>{if(cond)pass++;else{fail++;console.log('FAIL',name,extra??'')}};

/* ---- 金额解析：精确到分 ---- */
eq(A.parseMoneyX('2.675'),2.68,'2.675 rounds half-up, not thousands');
eq(A.parseMoneyX('1.005'),1.01,'1.005');
eq(A.parseMoneyX('1.234.567,89'),1234567.89,'vi format');
eq(A.parseMoneyX('1.234.567'),1234567,'vi thousands no decimal');
eq(A.parseMoneyX('1234,56'),1234.56,'comma decimal');
eq(A.parseMoneyX('(1,234.50)'),-1234.50,'paren negative');
eq(A.parseMoneyX('1,234.50'),1234.50,'thousands comma');
eq(A.parseMoneyX('2.5万元'),25000,'wan unit');
eq(A.parseMoneyX('100',{red:true}),-100,'red negative');
eq(A.parseMoneyX('壹万贰仟叁佰肆拾伍元陆角柒分'),12345.67,'cn upper');
eq(A.parseMoney('1.234.567,89'),1234567.89,'legacy parseMoney vi');
eq(A.evalAmountExpr('0.1+0.2'),0.3,'expr float');
eq(A.evalAmountExpr('2.675'),2.68,'expr half-up');
eq(A.evalAmountExpr('(100+20)/3'),40,'expr paren');
eq(A.cnUpper(-99.99),'负玖拾玖元玖角玖分','cnUpper negative');
eq(A.cnUpper(0.1+0.2),'零元叁角整','cnUpper float sum');
eq(A.round2(0.1+0.2),0.3,'round2 float');

/* ---- 数据集 ---- */
A.S.accounts=[
 {id:'cash',name:'现金',type:'现金',initial:1000},
 {id:'bank',name:'银行卡',type:'银行卡',initial:5000},
 {id:'credit',name:'信用卡',type:'信用卡',initial:-2000,creditLimit:10000,repayDay:10}];
A.S.catBudgets={'餐饮':100};
A.S.goals=[{id:'g1',name:'旅行',target:10000,saved:3333.33,deadline:'2027-01-01'}];
A.S.loans=[{id:'l1',person:'甲',dir:'out',amount:500.05,date:'2026-01-01',due:'',settled:false},
 {id:'l2',person:'乙',dir:'in',amount:200.02,date:'2026-01-01',due:'',settled:false}];
const T=[
 ['2024-02-29','闰日奖金',0.01,'in','工资','bank',{}],
 ['2025-12-31','工资到账',8000.10,'in','工资','bank',{}],
 ['2026-01-01','午饭',0.10,'out','餐饮','cash',{reimburse:true}],
 ['2026-01-01','咖啡',0.20,'out','餐饮','cash',{}],
 ['2026-01-02','退款到账',19.99,'in','其他收入','cash',{}],
 ['2026-01-03','设备',1234.56,'out','办公经营','bank',{tax:141.85,invoiceNo:'12345678'}],
 ['2026-01-05','刷卡购物',300.33,'out','购物','credit',{reimburse:true}],
 ['2026-01-07','外部还款',100,'out','转账还款','bank',{}],
 ['2026-02-01','房租',2500,'out','住房','bank',{}],
 ['2026-02-02','工资到账',8000.10,'in','工资','bank',{}]];
for(const [d,desc,amt,type,cat,acc,opts] of T)
  A.addTx(d,desc,amt,type,'手动',{cat,accountId:acc,...opts,allowDup:true,key:'k'+d+desc});
A.addTransfer('2026-01-04',500,'bank','cash','取现',{allowDup:true,key:'tr1'});
A.addTransfer('2026-01-06',300.33,'bank','credit','还信用卡',{allowDup:true,key:'tr2'});

eq(A.accountBalance(A.S.accounts[0]),1519.69,'cash balance');
eq(A.accountBalance(A.S.accounts[1]),16365.32,'bank balance');
eq(A.accountBalance(A.S.accounts[2]),-2000,'credit balance');
const nw=A.netWorth();
eq(nw.assets,18385.06,'assets');eq(nw.liabilities,2200.02,'liabilities');eq(nw.net,16185.04,'net worth');
eq(A.loanTotals().receivable,500.05,'receivable');eq(A.loanTotals().payable,200.02,'payable');
const bud=A.catBudgetStatus('2026-01')[0];
eq(bud.used,0.3,'budget used 0.1+0.2 exact');eq(bud.left,99.7,'budget left');
eq(A.auditBook(A.txs).length,0,'auditBook clean dataset: '+A.auditBook(A.txs).join(';'));

/* ---- 拆分 / AA / 一句话 ---- */
ok(A.addSplitTx('2026-03-01','拆分',100,'out',[{cat:'餐饮',amount:60},{cat:'交通',amount:39.99}],{accountId:'cash'}).ok===false,
   'split off by 1 cent rejected');
ok(A.addSplitTx('2026-03-01','拆分',100,'out',[{cat:'餐饮',amount:60},{cat:'交通',amount:40}],{accountId:'cash'}).ok===true,
   'split exact accepted');
const aa=A.addAATx('2026-03-02','聚餐',100,3,{accountId:'cash'},true);
eq(aa.own,33.33,'AA own');eq(aa.loan.amount,66.67,'AA receivable remainder');
eq(A.round2(aa.own+aa.loan.amount),100,'AA own+receivable=total');
A.setQuick('买3个苹果 15');A.quickAdd();
eq(A.txs[A.txs.length-1].amount,15,'quick count not amount');
A.setQuick('午饭 35+12');A.quickAdd();
eq(A.txs[A.txs.length-1].amount,47,'quick expression');
A.setQuick('退款到账 19.99');A.quickAdd();
eq(A.txs[A.txs.length-1].type,'in','quick refund income');

/* ---- 发票 ---- */
const inv=A.parseInvoiceText('发票号码:26112000000123456789 开票日期:2026年12月10日 价税合计 ¥200.00 合计税额 ¥11.32 销售方名称:深圳市美味餐饮有限公司');
eq(inv.total,200,'invoice total');eq(inv.tax,11.32,'invoice tax');

/* ---- 导入金额形态 ---- */
const rows=[['日期','摘要','收入','支出'],
 ['2026-01-01','千分位','1,234.50',''],
 ['2026-01-02','括号负数','','(100.00)'],
 ['2026-01-03','越南格式','1.234.567,89',''],
 ['2026-01-04','大写','壹佰元整',''],
 ['2026-01-05','万元','1.5万','']];
const an=A.analyzeImport(rows,{});
eq(an.entries.length,5,'import entries');
eq(an.entries[0].amount,1234.50,'import thousands');
eq(an.entries[1].amount,100,'import paren -> out 100');eq(an.entries[1].type,'in','import paren in expense col = reversal to income (net unchanged)');
eq(an.entries[2].amount,1234567.89,'import vi');
eq(an.entries[3].amount,100,'import cn upper');
eq(an.entries[4].amount,15000,'import wan');

/* ---- 导出工作簿：无 null 公式、无畸形引号、含校验表 ---- */
fs.mkdirSync('/tmp/autoledger-audit',{recursive:true});
for(const preset of ['standard','cash','bank','simple']){
  A.settings.xl=undefined;const o=A.xlOpts();o.preset=preset;o.blankRows=5;o.protect=0;o.sheets.oplog=1;
  const buf=Buffer.from(await A.buildXLSX().arrayBuffer());
  fs.writeFileSync('/tmp/autoledger-audit/'+preset+'.xlsx',buf);
  const text=buf.toString('latin1');
  ok(!text.includes('null)'),'no null formula '+preset);
  ok(!text.includes('""&gt;='),'no malformed DATE criteria '+preset);
}
A.settings.xl=undefined;{const o=A.xlOpts();o.range='custom';o.from='2026-01-01';o.to='2026-01-31';o.blankRows=5;
  fs.writeFileSync('/tmp/autoledger-audit/range.xlsx',Buffer.from(await A.buildXLSX().arrayBuffer()));}
/* 空数据导出不报错 */
const savedTxs=A.txs;A.txs=[];
A.settings.xl=undefined;{const o=A.xlOpts();o.blankRows=0;
  fs.writeFileSync('/tmp/autoledger-audit/empty.xlsx',Buffer.from(await A.buildXLSX().arrayBuffer()));}
A.txs=savedTxs;
/* 导出格式再导入往返：金额不变 */
const rtRows=[['日期','说明','分类','收支类型','收入','支出','转账金额','账户','转入账户'],
 ...A.txs.map(t=>[t.date,t.desc,t.cat,t.type==='in'?'收入':t.type==='out'?'支出':'转账',
   t.type==='in'?t.amount.toFixed(2):'',t.type==='out'?t.amount.toFixed(2):'',
   t.type==='transfer'?t.amount.toFixed(2):'','现金',t.type==='transfer'?'银行卡':''])];
const rt=A.analyzeImport(rtRows,{});
eq(rt.entries.length,A.txs.length,'roundtrip entry count');
eq(A.sumAmt(rt.entries,e=>e.amount),A.sumAmt(A.txs,t=>t.amount),'roundtrip amount total unchanged');
/* 操作日志 */
A.logOp('编辑账目','午饭','2026-01-01 午饭 -0.10 餐饮','2026-01-01 午饭 -10.10 餐饮');
ok(A.S.opLog.length>=1,'opLog recorded');

console.log(`AUDIT-CALC pass=${pass} fail=${fail}`);
process.exit(fail?1:0);
