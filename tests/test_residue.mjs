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
eval(code+`;globalThis.__api={applyLang,trText,trExact,I18N,get LANG(){return LANG}};`);
const A=globalThis.__api;
// static body text nodes + placeholders
const body=html.split('<body>')[1].split('<script>')[0];
let texts=[...body.matchAll(/>([^<]+)</g)].map(m=>m[1].trim()).filter(Boolean);
texts.push(...[...body.matchAll(/placeholder="([^"]+)"/g)].map(m=>m[1]));
// dynamic UI strings from module (xlBuildUI innerHTML literals are in code; sample key ones)
texts.push('Excel 导出选项','列映射与导入预览','导入校验报告','导入预览','每一列是什么','快捷键','粘贴导入（从 Excel 复制后粘贴）');
const skip=/简体中文|繁體中文|日本語|AutoLedger|Cay/;
let fail=0;
for(const lang of ['en','vi','ms','id','fr','ru','es']){
  A.applyLang(lang,false);
  const bad=[];
  for(const t of texts){
    if(skip.test(t))continue;
    const out=A.trText(t);
    if(/[\u4e00-\u9fff]/.test(out))bad.push(t+' => '+out);
  }
  console.log(lang,'residue',bad.length);
  bad.slice(0,10).forEach(b=>console.log('  ',b));
  if(bad.length)fail++;
}
// zh: no vi residue in keys check is trivial; vi dict values contain no Chinese
for(const lang of Object.keys(A.I18N)){
  if(lang==='zh-TW'||lang==='ja')continue;
  const bad=Object.entries(A.I18N[lang]).filter(([k,v])=>/[\u4e00-\u9fff]/.test(v));
  console.log(lang,'dict values with Chinese:',bad.length,bad.slice(0,5));
  if(bad.length)fail++;
}
console.log(fail?'RESIDUE FAIL':'RESIDUE OK');
process.exit(fail?1:0);
