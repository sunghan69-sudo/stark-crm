/* 史塔克CRM｜商品明細庫、條款統計、條款匯入
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";

/* ========== 商品明細庫 ========== */
const STARTER_PRODUCTS=[{"id": "pd-cathay-BG_", "company": "國泰人壽", "code": "BG_", "name": "全心住院日額健康保險附約", "aliases": ["國泰人壽全心住院日額健康保險附約"], "effective": "2003-01-02", "basis": "住院醫療保險金日額（元/日）", "source": "https://finfo.tw/products/BG-%E5%9C%8B%E6%B3%B0%E4%BA%BA%E5%A3%BD%E5%85%A8%E5%BF%83%E4%BD%8F%E9%99%A2%E6%97%A5%E9%A1%8D%E5%81%A5%E5%BA%B7%E4%BF%9D%E9%9A%AA%E9%99%84%E7%B4%84-2003-01-02", "status": "草稿", "rules": [{"key": "i_hosp", "mode": "mult", "a": "1", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：一般住院日額＝日額"}, {"key": "a_hosp", "mode": "mult", "a": "1", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：疾病或傷害住院皆適用"}], "starter": true}, {"id": "pd-cathay-BP_", "company": "國泰人壽", "code": "BP_", "name": "全方位傷害保險附約(醫療日額)", "aliases": ["全方位傷害保險-住院日額", "國泰人壽全方位傷害保險附約(醫療日額)", "全方位傷害保險附約醫療日額"], "effective": "2006-12-28", "basis": "意外住院日額（元/日）", "source": "https://finfo.tw/products/BP-%E5%9C%8B%E6%B3%B0%E4%BA%BA%E5%A3%BD%E5%85%A8%E6%96%B9%E4%BD%8D%E5%82%B7%E5%AE%B3%E4%BF%9D%E9%9A%AA%E9%99%84%E7%B4%84%E9%86%AB%E7%99%82%E6%97%A5%E9%A1%8D-2006-12-28", "status": "草稿", "rules": [{"key": "a_hosp", "mode": "mult", "a": "1", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：日額1,000元→意外住院1,000元"}, {"key": "a_icu", "mode": "mult", "a": "2", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：日額1,000元→加護病房2,000元"}], "starter": true}, {"id": "pd-cathay-BO_", "company": "國泰人壽", "code": "BO_", "name": "全方位傷害保險附約(傷害死殘)", "aliases": ["全方位傷害保險-死殘", "國泰人壽全方位傷害保險附約(傷害死殘)", "全方位傷害保險附約傷害死殘"], "effective": "2006-12-28", "basis": "保險金額（萬）", "source": "https://finfo.tw/products/BO-%E5%9C%8B%E6%B3%B0%E4%BA%BA%E5%A3%BD%E5%85%A8%E6%96%B9%E4%BD%8D%E5%82%B7%E5%AE%B3%E4%BF%9D%E9%9A%AA%E9%99%84%E7%B4%84%E5%82%B7%E5%AE%B3%E6%AD%BB%E6%AE%98-2006-12-28", "status": "草稿", "rules": [{"key": "d_acc", "mode": "mult", "a": "1", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：意外身故＝保額100%（大眾運輸最高300%、重大燒燙傷40%未列入）"}], "starter": true}, {"id": "pd-cathay-BQ_", "company": "國泰人壽", "code": "BQ_", "name": "全方位傷害保險附約(醫療限額)", "aliases": ["全方位傷害保險-醫療限額(有社保)", "全方位傷害保險-醫療限額", "國泰人壽全方位傷害保險附約(醫療限額)"], "effective": "2006-12-28", "basis": "傷害醫療保險金額（萬）", "source": "https://finfo.tw/products/BQ-%E5%9C%8B%E6%B3%B0%E4%BA%BA%E5%A3%BD%E5%85%A8%E6%96%B9%E4%BD%8D%E5%82%B7%E5%AE%B3%E4%BF%9D%E9%9A%AA%E9%99%84%E7%B4%84%E9%86%AB%E7%99%82%E9%99%90%E9%A1%8D-2006-12-28", "status": "草稿", "rules": [{"key": "r_inj", "mode": "mult", "a": "1", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：意外實支實付，限額＝保額（非健保身分打65折）"}], "starter": true}, {"id": "pd-cathay-BF_", "company": "國泰人壽", "code": "BF_", "name": "全意住院醫療健康保險附約", "aliases": ["國泰人壽全意住院醫療健康保險附約"], "effective": "2003-01-02", "basis": "計畫別（M10、M20…）", "source": "https://finfo.tw/products/BF-%E5%9C%8B%E6%B3%B0%E4%BA%BA%E5%A3%BD%E5%85%A8%E6%84%8F%E4%BD%8F%E9%99%A2%E9%86%AB%E7%99%82%E5%81%A5%E5%BA%B7%E4%BF%9D%E9%9A%AA%E9%99%84%E7%B4%84-2003-01-02", "status": "草稿", "rules": [{"key": "r_misc", "mode": "fixed", "a": "100000", "b": "", "plan": "M10", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：M10 住院雜費（含手術）每次10萬"}, {"key": "r_room", "mode": "fixed", "a": "1000", "b": "", "plan": "M10", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：表列一般住院1,000元，頁面未明示為M10，請核對"}, {"key": "r_misc", "mode": "fixed", "a": "200000", "b": "", "plan": "M20", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：M20 手術費與雜費合併20萬"}, {"key": "r_room", "mode": "fixed", "a": "2000", "b": "", "plan": "M20", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：M20 每日病房費2,000元"}, {"key": "r_opd", "mode": "fixed", "a": "10000", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：門診手術實支實付型上限1萬（或定額1,000元二擇一），頁面未標示計畫別"}], "starter": true}, {"id": "pd-cathay-CV", "company": "國泰人壽", "code": "CV", "name": "新真全意住院醫療健康保險附約", "aliases": ["國泰人壽新真全意住院醫療健康保險附約"], "effective": "2015-08-04", "basis": "計畫別（M10、M20…）", "source": "https://finfo.tw/products/CV-%E5%9C%8B%E6%B3%B0%E4%BA%BA%E5%A3%BD%E6%96%B0%E7%9C%9F%E5%85%A8%E6%84%8F%E4%BD%8F%E9%99%A2%E9%86%AB%E7%99%82%E5%81%A5%E5%BA%B7%E4%BF%9D%E9%9A%AA%E9%99%84%E7%B4%84-2020-01-01", "status": "草稿", "rules": [{"key": "r_misc", "mode": "fixed", "a": "100000", "b": "", "plan": "M10", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：M10 雜費10萬（含住院手術）"}, {"key": "r_room", "mode": "fixed", "a": "2000", "b": "", "plan": "M20", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：M20 每日病房費2,000元"}, {"key": "r_misc", "mode": "fixed", "a": "200000", "b": "", "plan": "M20", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：手術費與雜費合併20萬，頁面未標示計畫別，推定M20，請核對"}, {"key": "r_opd", "mode": "fixed", "a": "10000", "b": "", "plan": "", "text": "", "cite": "Finfo 商品頁摘要（免費版，未對照官方條款，請核對）：門診手術實支實付型上限1萬，頁面未標示計畫別；部分版本限醫院施行"}], "starter": true}];
const COS_BASE=["國泰人壽","全球人壽","安聯人壽","新光人壽","南山人壽","富邦人壽","凱基人壽","台灣人壽"];
/* 保險公司清單：預設主要公司＋從商品庫、客戶保單中自動辨識到的新公司（依出現次數排序），「其他」放最後 */
function cosList(){const cnt={};const add=k=>{if(k&&k!=="其他")cnt[k]=(cnt[k]||0)+1};S.products.forEach(x=>add(coKey(x.company)));S.clients.forEach(c=>(c.policies||[]).forEach(p=>add(coKey(polCo(p)))));
  const extra=Object.keys(cnt).filter(k=>!COS_BASE.includes(k)).sort((a,b)=>cnt[b]-cnt[a]);return COS_BASE.concat(extra,["其他"])}
const RULE_MODES=[["","—"],["mult","保額×倍數"],["range","保額×倍數範圍"],["fixed","固定金額(元)"],["text","文字"]];
const CO_MAP=[[/國泰/,"國泰人壽"],[/全球/,"全球人壽"],[/安聯/,"安聯人壽"],[/新光/,"新光人壽"],[/南山/,"南山人壽"],[/富邦/,"富邦人壽"],[/凱基|中國人壽/,"凱基人壽"],[/台灣人壽|臺灣人壽/,"台灣人壽"],[/三商美邦/,"三商美邦人壽"],[/遠雄/,"遠雄人壽"],[/宏泰/,"宏泰人壽"],[/保誠/,"保誠人壽"],[/元大/,"元大人壽"],[/第一金/,"第一金人壽"],[/合作金庫|合庫/,"合作金庫人壽"],[/臺銀|台銀/,"臺銀人壽"],[/友邦/,"友邦人壽"],[/法國巴黎|法巴/,"法國巴黎人壽"],[/安達/,"安達人壽"],[/中華郵政|郵局/,"中華郵政"],[/幸福人壽|國寶/,"國泰人壽"]];
function coKey(n){n=String(n||"").trim();if(!n)return "";const pm=n.match(/([A-Za-z\u4e00-\u9fff]{2,8}?)(產物保險|產物|產險)/);if(pm)return pm[1]+"產物";for(const [re,k] of CO_MAP)if(re.test(n))return k;
  const m=n.match(/([A-Za-z\u4e00-\u9fff]{2,8}?)(人壽|保險)/);if(m&&!/^(其他|未填)/.test(m[1]))return m[1]+"人壽";return "其他"}
function prodCode(name){const g=[...String(name||"").matchAll(/[（(]([^()（）]+)[)）]/g)].map(m=>m[1].trim()).filter(x=>/^[A-Z0-9][A-Z0-9_\-]{0,7}$/i.test(x)&&/[A-Z_]/i.test(x));return g.length?g[g.length-1].toUpperCase():""}
function baseName(name){return String(name||"").replace(/[（(][^()（）]*[)）]/g,"").trim()}
/* 商品比對快取：商品庫變動（PV）或陣列更換時重建索引，避免大量商品時畫面卡住 */
let PV=0,_mc=null;function mcache(){if(!_mc||_mc.ref!==S.products||_mc.pv!==PV||_mc.n!==S.products.length){const byCode={},byName={};S.products.forEach(x=>{if(x.status==="停用")return;if(x.code){const k=x.code.toUpperCase();(byCode[k]=byCode[k]||[]).push(x)}[x.name,...(x.aliases||[])].forEach(n=>{if(n)(byName[n]=byName[n]||new Set()).add(x)})});_mc={ref:S.products,pv:PV,n:S.products.length,byCode,byName,memo:new Map()}}return _mc}
function matchProduct(p){if(!S.products.length)return null;const mc=mcache();const mk=(p.product||"")+"|"+(p.company||"")+"|"+(p.insurer||"")+"|"+(p.start||"");if(mc.memo.has(mk))return mc.memo.get(mk);const r=matchProduct0(p,mc);mc.memo.set(mk,r);return r}
/* 匯入的商品名常帶雜字（先生／小姐、繳清、前公司名、身分證字號…），比對不到時去掉再試一次 */
function cleanProdName(n){return String(n||"").replace(/[A-Z][12]\d{8}-?/g,"").replace(/[（(](繳清件滿期|繳清件|繳清|展期|減額繳清|減額|滿期|停效)[)）]/g,"").replace(/^[（(](國華|保德信|安泰|國寶|幸福|宏利|大都會|康健|紐約|中國人壽|全球|環球瑞泰|朝陽|ING)[)）]/,"").replace(/(先生|小姐|個人保單|個人)$/,"").replace(/\s+/g,"").trim()}
function matchProduct0(p,mc){const r=matchCore(p,p.product,mc);if(r)return r;const c=cleanProdName(p.product);if(c&&c!==p.product){const r2=matchCore(p,c,mc);if(r2)return r2}
  const code=prodCode(p.product);if(code&&/-\d+$/.test(code)){const r3=matchCore(p,c.replace(code,code.replace(/-\d+$/,"")),mc);if(r3)return r3}return null}
function matchCore(p,name,mc){const code=prodCode(name),co=coKey(polCo(p)),bn=baseName(name);
  const cs=new Set();if(code)(mc.byCode[code]||[]).forEach(x=>cs.add(x));if(bn)(mc.byName[bn]||[]).forEach(x=>cs.add(x));if(name)(mc.byName[name]||[]).forEach(x=>{if((x.aliases||[]).includes(name))cs.add(x)});
  let cand=[...cs];
  if(co&&co!=="其他"){const same=cand.filter(x=>coKey(x.company)===co);if(same.length)cand=same;else{const none=cand.filter(x=>!x.company||x.company==="其他");
    /* 保單公司標錯（例：三商的 AWL 被標成國泰）：代碼＋商品名都對得上、且只屬於同一家公司的已核對商品，就跨公司配對 */
    const nmOk=x=>[x.name,...(x.aliases||[])].some(n=>n&&(n===bn||baseName(n)===bn||n===name));
    const xco=cand.filter(x=>x.status==="已核對"&&nmOk(x)&&((code&&code.length>=3&&x.code&&x.code.toUpperCase()===code)||(!code&&/[A-Z]{2,}/i.test(bn)&&x.name===bn)));
    cand=none.length?none:(new Set(xco.map(x=>coKey(x.company))).size===1?xco:[])}}
  if(!cand.length)return null;if(code){const exact=cand.filter(x=>x.code&&x.code.toUpperCase()===code);if(exact.length)cand=exact}
  const st=p.start||"9999";cand.sort((a,b)=>(b.status==="已核對")-(a.status==="已核對")||(b.effective||"").localeCompare(a.effective||""));
  return cand.find(x=>!x.effective||x.effective<=st)||cand.find(x=>x.status==="已核對")||cand[cand.length-1]}
function policyBase(p){const t=String(p.sumText||"").replace(/,/g,"");const all=[...t.matchAll(/([\d.]+)\s*(萬|元|美元)/g)];if(all.length){const m=all[all.length-1];const n=parseFloat(m[1]);return m[2]==="萬"?n*10000:n}
  const n=parseFloat(t);return isFinite(n)&&n>0?n:null}
/* 計畫別比對：容許 計劃/計畫、「別」、空白、HS-10 ↔ 計畫10 的寫法差異，且「計畫1」不會誤配「計畫10」 */
function planNorm(x){return String(x||"").toUpperCase().replace(/\s/g,"").replace(/劃/g,"畫").replace(/計畫別/g,"計畫").replace(/[（(]/g,"(").replace(/[）)]/g,")")}
function planNum(x){const m=planNorm(x).match(/^(?:計畫|PLAN|HS-?|方案)?([A-Z]{0,2}\d+)$/);return m?m[1]:null}
function planHit(text,plan){const T=planNorm(text),P=planNorm(plan);if(!P)return false;let i=T.indexOf(P);while(i>=0){const nx=T[i+P.length],pv=i>0?T[i-1]:"";const badN=/\d/.test(P.slice(-1))&&nx&&/[\d.]/.test(nx),badP=/^[\d.]/.test(P)&&pv&&/[\d.]/.test(pv);if(!badN&&!badP)return true;i=T.indexOf(P,i+1)}
  const n=planNum(plan);if(n){const re=new RegExp("(?:計畫|PLAN|HS-?|方案)"+n.replace(/[-]/g,"\\-")+"(?![0-9])");if(re.test(T))return true}return false}
/* 以「單位」計價的商品，保額欄卻填金額（例：60萬）→ 不可相乘，否則會變成幾百萬「萬」 */
function unitClash(p,pr){const t=String(p.sumText||"");return !!(pr&&/單位/.test(pr.basis||"")&&/[萬元]/.test(t)&&!/單位|計[畫劃]/.test(t)&&(policyBase(p)||0)>=1000&&(pr.rules||[]).some(r=>r.mode==="mult"&&num(r.a)>=100))}
function computeFromProduct(p,pr){if(unitClash(p,pr))return {};const base=policyBase(p);const t=String(p.sumText||"");const rules=(pr.rules||[]);
  const NOPLAN=/^(預設|全部|全計畫|不限|一般|通用)$/;const rs=rules.map(r=>NOPLAN.test(String(r.plan||"").trim())?Object.assign({},r,{plan:""}):r);let planned=rs.filter(r=>r.plan&&planHit(t,r.plan));if(!planned.length)planned=rs.filter(r=>r.plan&&planHit(String(p.product||""),r.plan));const use=rs.filter(r=>!r.plan||planned.includes(r));const out={};
  use.forEach(r=>{if(!r.key||!r.mode)return;let v="";
    if(r.mode==="mult"&&base!=null&&num(r.a))v=fmtAmt(base*num(r.a));
    else if(r.mode==="range"&&base!=null&&num(r.b))v=fmtAmt(base*num(r.a))+"~"+fmtAmt(base*num(r.b));
    else if(r.mode==="fixed"&&num(r.a))v=fmtAmt(num(r.a));
    else if(r.mode==="text"&&r.text)v=r.text;
    if(v)out[r.key]=v});return out}
let _um=null;function prodUsage(pr){if(!_um||_um.t<Date.now()-1500){const m=new Map();S.clients.forEach(c=>(c.policies||[]).forEach(p=>{if(!active(p))return;const x=matchProduct(p);if(x)m.set(x,(m.get(x)||0)+1)}));_um={m,t:Date.now()}}return _um.m.get(pr)||0}
function missingProducts(){const m={};S.clients.forEach(c=>(c.policies||[]).forEach(p=>{if(!active(p)||!p.product)return;const pr=matchProduct(p);if(pr&&pr.status==="已核對")return;
  const code=prodCode(p.product),co=coKey(polCo(p))||"未填公司",bn=baseName(p.product);const k=co+"|"+(code||bn);if(!m[k])m[k]={co,code,name:bn,full:p.product,clients:new Set(),draft:pr||null};m[k].clients.add(c.name)}));
  const ig=S.ignoredMissing||[];return Object.values(m).filter(x=>!ig.includes(x.co+"|"+(x.code||x.name))).sort((a,b)=>b.clients.size-a.clients.size)}
function finfoSearchUrl(co,name,code){return "https://www.google.com/search?q="+encodeURIComponent(["site:finfo.tw",(co==="未填公司"||code)?"":co,name,code].filter(Boolean).join(" "))}
function termsSearchUrl(co,name,code){return "https://www.google.com/search?q="+encodeURIComponent([co==="未填公司"?"":co,name,code,"條款"].filter(Boolean).join(" "))}
/* ===== 條款統計：各家保險公司條款數量＋更新狀況（商品庫頁上方） ===== */
function prodStats(){const by={},now=Date.now(),D7=7*864e5,today=new Date();today.setHours(0,0,0,0);
  const g=k=>by[k]=by[k]||{co:k,all:0,act:0,ok:0,aiOk:0,draft:0,unsure:0,off:0,dup:0,ruled:0,miss:0,last:0,lastBy:"",n7:0,nToday:0};
  S.products.forEach(x=>{const r=g(coKey(x.company)||"其他");const st=x.status||"草稿";r.all++;
    if(st==="停用"){r.off++;if(x.dupOf)r.dup++}else{r.act++;if((x.rules||[]).some(q=>q.mode))r.ruled++;
      if(st==="已核對"){r.ok++;if(x.aiVerify&&x.aiVerify.verdict&&x.aiVerify.verdict!=="unsure")r.aiOk++}else{r.draft++;if(x.aiVerify&&x.aiVerify.verdict==="unsure")r.unsure++}}
    const u=+x.updated||0;if(u>r.last){r.last=u;r.lastBy=x.updatedBy||""}if(u>now-D7)r.n7++;if(u>=today.getTime())r.nToday++});
  allMissing().forEach(x=>{if(!x.draft)g(x.co||"其他").miss++});
  const rows=Object.values(by).sort((a,b)=>b.act-a.act||b.miss-a.miss);
  const T=rows.reduce((t,r)=>{["all","act","ok","aiOk","draft","unsure","off","dup","ruled","miss","n7","nToday"].forEach(k=>t[k]+=r[k]);if(r.last>t.last){t.last=r.last;t.lastBy=r.lastBy}return t},{co:"合計",all:0,act:0,ok:0,aiOk:0,draft:0,unsure:0,off:0,dup:0,ruled:0,miss:0,n7:0,nToday:0,last:0,lastBy:""});
  return {rows,T}}
function agoTxt(t){if(!t)return "—";const s=(Date.now()-t)/1e3;if(s<90)return "剛剛";if(s<3600)return Math.round(s/60)+" 分鐘前";if(s<86400)return Math.round(s/3600)+" 小時前";if(s<86400*30)return Math.round(s/86400)+" 天前";return new Date(t).toLocaleDateString("zh-TW")}
function vProdStats(){const {rows,T}=prodStats();const last=(()=>{try{return JSON.parse(lsGet("stark-tidy-last")||"null")}catch(e){return null}})();
  const pct=r=>r.act?Math.round(r.ok/r.act*100):0;
  const bar=r=>{const p=pct(r),pd=r.act?Math.round(r.draft/r.act*100):0;return `<div title="已核對 ${p}%・草稿 ${pd}%" style="display:flex;align-items:center;gap:6px;min-width:120px"><div style="flex:1;height:8px;background:#eef1f5;border-radius:5px;overflow:hidden;display:flex"><span style="width:${p}%;background:var(--ok)"></span><span style="width:${pd}%;background:#f0c55a"></span></div><b style="font-size:12px;width:34px;text-align:right">${p}%</b></div>`};
  const tr=(r,tot)=>`<tr${tot?` style="font-weight:700;background:#f6f8fb"`:` class="click" data-act="prodCo" data-c="${esc(r.co)}"`}><td>${tot?"合計":coName(r.co)}</td><td><b>${r.act}</b></td><td style="color:#21794f">${r.ok}${r.aiOk?`<span class="sub">（Gemini ${r.aiOk}）</span>`:""}</td><td style="color:#b7791f">${r.draft}${r.unsure?`<span class="sub" style="color:#c0392b">（不確定 ${r.unsure}）</span>`:""}</td><td class="hide-m">${r.off}${r.dup?`<span class="sub">（重複 ${r.dup}）</span>`:""}</td><td>${r.miss?`<span class="tag r">${r.miss}</span>`:"0"}</td><td>${bar(r)}</td><td class="sub" style="white-space:nowrap">${agoTxt(r.last)}${r.lastBy?`<div style="font-size:11px">${esc(String(r.lastBy).replace(/@.*/,""))}</div>`:""}</td><td class="hide-m">${r.n7?`<span class="tag g">＋${r.n7}</span>`:"—"}</td></tr>`;
  const k=(l,v,s,c)=>`<div class="card kpi" style="padding:12px 14px"><div class="l">${l}</div><div class="v" style="font-size:22px${c?";color:"+c:""}">${v}</div>${s?`<div class="s">${s}</div>`:""}</div>`;
  return `<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">📊 條款統計與更新狀況</h2>
   ${S.isAdmin&&S.mode==="cloud"?`<div class="row" style="gap:6px"><button class="btn a" data-act="prodLinks" ${S.tidyBusy?"disabled":""} title="待補／待確認的商品，請 Gemini 上 Finfo、Google 找條款連結，找到的先交給 Claude 討論，確認後才上架">${S.tidyBusy?"🤖 Gemini 工作中…":"🤖 Gemini 找條款連結"}</button><button class="btn sm ghost" data-act="prodTidy" ${S.tidyBusy?"disabled":""}>🧹 整理重複</button></div>`:""}</div>
   ${S.tidyBusy?`<div class="banner" style="margin-top:10px">🤖 ${esc(S.tidyBusy)}</div>`:""}
   <div class="grid k4" style="margin:12px 0;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${k("有效條款",T.act,`${rows.length} 家公司`)}${k("已核對",T.ok,`完成率 ${pct(T)}%`,"var(--ok)")}${k("草稿待核對",T.draft,T.unsure?`Gemini 不確定 ${T.unsure}`:"",T.draft?"#b7791f":"")}${k("待補（未建立）",T.miss,"客戶保單有、庫裡沒有",T.miss?"var(--bad)":"")}${k("最近更新",agoTxt(T.last),`今天 ${T.nToday} 筆・7 天 ${T.n7} 筆`)}</div>
   <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>保險公司</th><th>條款數</th><th>已核對</th><th>草稿</th><th class="hide-m">停用</th><th>待補</th><th>核對進度</th><th>最近更新</th><th class="hide-m">7 天異動</th></tr></thead><tbody>${rows.map(r=>tr(r)).join("")}${rows.length>1?tr(T,1):""}</tbody></table></div>
   <div class="hint" style="margin-top:8px">點公司可篩選下方清單。條款數不含停用；綠色＝已核對、黃色＝草稿。${last?`上次 Gemini 整理：${esc(agoTxt(last.at))}，合併重複 ${last.dup||0} 筆、修正公司名 ${last.co||0} 筆${last.ai!=null?`（其中 Gemini 判定 ${last.ai} 筆）`:""}。`:""}</div></div>`}
/* Gemini 找條款連結：待補（未建立）＋待確認（草稿沒有來源網址、或 Gemini 核對不確定）的商品，請 Gemini 用 Google 搜尋（含 Finfo）找條款網址。
   結果只存成候選清單（users/{uid}/items/termLinks，狀態「待Claude審」），不會改商品庫；要回到 Claude 討論、確認後才上架。 */
const TL_MAX=20,TL_DAYS=7;
function tlKey(x){return x.co+"|"+(x.code||x.name)}
function tlTargets(){return allMissing().filter(x=>!x.draft||!x.draft.source||(x.draft.aiVerify&&x.draft.aiVerify.verdict==="unsure"))}
function tlFresh(k){const L=(S.termLinks||{})[k];return L&&(L.status==="已上架"||(L.status==="待Claude審"&&Date.now()-(L.at||0)<TL_DAYS*864e5))}
function tlSafe(u){u=String(u||"").trim();return /^https?:\/\//i.test(u)?u:""}
function tlRow(k){const L=(S.termLinks||{})[k];if(!L)return "";const st=L.status||"待Claude審";
  const a=L.found?L.links.slice(0,4).map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener" title="${esc((l.title||"")+(l.version?"｜"+l.version:"")+(l.why?"｜"+l.why:""))}" style="margin-right:6px">${esc(l.kind||"連結")}</a>`).join(""):`<span style="color:#888">沒找到</span>`;
  return `<div class="sub" style="margin-top:3px">🤖 Gemini${L.confidence?`（${esc(L.confidence)}）`:""}：${a} <span class="tag ${st==="已上架"?"g":st==="退回"?"":"y"}" style="font-size:11px">${esc(st)}</span></div>`}
function tlPrompt(x){return `你是台灣人身保險商品資料研究員。請用 Google 搜尋，找出下面這個商品「保險單條款」可以下載或查看的網址。
保險公司：${x.co==="未填公司"?"（不明）":x.co}
商品代碼：${x.code||"（不明）"}
商品名稱：${x.full||x.name}
優先順序：① 保險公司官網的條款 PDF 或商品資訊頁（含停售商品專區）② 保發中心／壽險公會的人身保險商品公開查詢 ③ Finfo（finfo.tw）的商品頁 ④ 其他可信來源。
規則：只列你在搜尋結果裡真的看到的網址，不要自己拼湊或猜網址；代碼與名稱要對得上；同名不同版本（核准日不同）分開列；找不到就回 found=false。
只回傳一個 JSON：{"found":true,"name":"正式商品全名","code":"商品代碼","sale":"現售|停售|不明","links":[{"url":"","title":"","kind":"條款PDF|商品頁|說明書DM|Finfo|其他","version":"核准或備查日期（看得到才填）","why":"判斷依據（20字內）"}],"note":"需要人判斷的地方（30字內）","confidence":"高|中|低"}`}
async function findTermLinks(){if(S.tidyBusy)return;if(!(window.StarkAI&&window.StarkAI.search&&getCfg())){toast("Gemini 尚未設定（Firebase AI Logic），無法搜尋");return}
  const all=tlTargets(),todo=all.filter(x=>!tlFresh(tlKey(x))).slice(0,TL_MAX);if(!todo.length){toast("沒有需要找連結的商品（7 天內找過的會跳過）");return}
  S.termLinks=Object.assign({},S.termLinks||{});let ok=0,none=0,fail=0;
  let models=["gemini-flash-latest","gemini-3.6-flash","gemini-3.5-flash","gemini-2.5-flash"];const custom=lsGet("stark-ai-model")||"";if(custom)models=[custom].concat(models);
  try{for(let i=0;i<todo.length;i++){const x=todo[i],k=tlKey(x);S.tidyBusy=`Gemini 找條款連結 ${i+1}/${todo.length}：${coName(x.co)} ${x.code||""} ${x.name}`;render();
      let r,d=null;try{r=await window.StarkAI.search(getCfg(),models,tlPrompt(x));const t=String(r.text||"");try{d=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1))}catch(e){d=null}}
      catch(e){console.warn("termlinks",e);fail++;if(/prepay|credits|billing|quota|429|RESOURCE_EXHAUSTED|PERMISSION|api-not-enabled/i.test(String(e&&e.message||e))){toast(scanErr(e));break}continue}
      const links=((d&&d.links)||[]).map(l=>({url:tlSafe(l.url),title:String(l.title||"").slice(0,120),kind:String(l.kind||"其他").slice(0,10),version:String(l.version||"").slice(0,30),why:String(l.why||"").slice(0,60)})).filter(l=>l.url).slice(0,6);
      const found=!!(d&&d.found&&links.length);found?ok++:none++;
      S.termLinks[k]={co:x.co,code:x.code||"",name:x.name,full:x.full||"",draftId:x.draft?x.draft.id:"",clients:x.clients.size+(x.ext||0),found,links,
        gName:String((d&&d.name)||"").slice(0,80),gCode:String((d&&d.code)||"").slice(0,30),sale:String((d&&d.sale)||"").slice(0,6),note:String((d&&d.note)||"").slice(0,120),confidence:String((d&&d.confidence)||"").slice(0,2),
        sources:(r.sources||[]).slice(0,8),queries:(r.queries||[]).slice(0,4),model:r.model||"",at:Date.now(),status:"待Claude審"};
      await writeDoc("termLinks",{type:"meta",items:S.termLinks})}
    const left=all.filter(x=>!tlFresh(tlKey(x))).length;
    toast(`Gemini 找完：${ok} 筆有連結、${none} 筆沒找到${fail?`、${fail} 筆失敗`:""}${left?`，還有 ${left} 筆可再按一次`:""}。回 Claude 說「審條款連結」討論後再上架`)}
  catch(e){toast("找連結失敗："+(e&&e.message||e))}finally{S.tidyBusy="";render()}}
/* Gemini 整理資料庫：①公司名稱統一 ②同代碼＋同版本日＋同名稱的重複條款合併 ③請 Gemini 找出名稱寫法不同的重複（程式再驗證代碼／版本日一致才合併）。重複的只改「停用」並記錄保留哪一筆，可隨時改回。 */
async function tidyProducts(){if(S.tidyBusy)return;const step=t=>{S.tidyBusy=t;render()};const res={co:0,dup:0,ai:0,at:Date.now()};
  const pend=[];const touch=x=>{x.updated=Date.now();x.updatedBy="Gemini 整理資料庫";pend.push(writeProd(x.id,clone(x)))};
  const best=arr=>arr.slice().sort((a,b)=>((b.status==="已核對")-(a.status==="已核對"))||((b.rules||[]).length-(a.rules||[]).length)||((b.updated||0)-(a.updated||0)))[0];
  const retire=(keep,arr,why)=>{let n=0;arr.forEach(x=>{if(x===keep||x.status==="停用")return;if(x.status==="已核對"&&keep.status==="已核對"&&JSON.stringify(x.rules)!==JSON.stringify(keep.rules))return;
    keep.aliases=[...new Set([...(keep.aliases||[]),x.name,...(x.aliases||[])].filter(a=>a&&a!==keep.name))];x.status="停用";x.dupOf=keep.id;x.dupNote=why+"，保留 "+(keep.code||"")+" "+keep.name;touch(x);n++});if(n)touch(keep);return n};
  try{step("① 統一保險公司名稱…");S.products.forEach(x=>{const k=coKey(x.company);if(k&&k!=="其他"&&k!==x.company){x.company=k;touch(x);res.co++}});
    step("② 合併完全重複的條款…");const norm=s=>String(s||"").replace(/[\s()（）「」]|國泰人壽|全球人壽|安聯人壽|新光人壽|富邦人壽|南山人壽|台灣人壽|凱基人壽|保險公司/g,"");
    const g={};S.products.filter(x=>x.status!=="停用"&&(x.code||x.name)).forEach(x=>{const key=coKey(x.company)+"|"+String(x.code||"").toUpperCase()+"|"+(x.effective||"")+"|"+norm(x.name);(g[key]=g[key]||[]).push(x)});
    Object.values(g).forEach(arr=>{if(arr.length>1)res.dup+=retire(best(arr),arr,"重複條款")});
    if(window.StarkAI&&getCfg()){const cos=[...new Set(S.products.filter(x=>x.status!=="停用").map(x=>coKey(x.company)||"其他"))];
      for(const co of cos){const act=S.products.filter(x=>x.status!=="停用"&&(coKey(x.company)||"其他")===co);if(act.length<2)continue;
        for(let i=0;i<act.length;i+=250){const chunk=act.slice(i,i+250);step(`③ Gemini 檢查 ${co} 名稱不同的重複條款（${Math.min(i+250,act.length)}/${act.length}）…`);
          const list=chunk.map((x,j)=>({i:j,code:x.code||"",name:x.name||"",eff:x.effective||"",st:x.status||"草稿",n:(x.rules||[]).length}));
          let d;try{d=await aiExtract([],`你是保險商品資料庫整理員。下面是「${co}」商品庫的條款清單 JSON（i=序號、code=商品代碼、name=名稱、eff=版本日期、st=狀態、n=規則數）。
找出「其實是同一個商品同一個版本」卻重複建立的條目（例如名稱多了公司名、全形半形括號不同、簡稱與全名、代碼一筆有一筆空白）。
不同商品、或同名但版本日期不同的，不算重複。沒把握就不要列。只回傳 JSON：{"groups":[[i,i,...],...]}

`+JSON.stringify(list))}catch(e){console.warn("tidy ai",e);toast(scanErr(e));break}
          (d&&d.groups||[]).forEach(gr=>{const arr=[...new Set((gr||[]).map(Number))].map(j=>chunk[j]).filter(x=>x&&x.status!=="停用");if(arr.length<2)return;
            const codes=new Set(arr.map(x=>String(x.code||"").toUpperCase()).filter(Boolean)),effs=new Set(arr.map(x=>x.effective).filter(Boolean));if(codes.size>1||effs.size>1)return;
            const n=retire(best(arr),arr,"Gemini 判定重複");res.dup+=n;res.ai+=n})}}}
    step(`④ 儲存到雲端（${pend.length} 筆）…`);await Promise.all(pend);
    lsSet("stark-tidy-last",JSON.stringify(res));PV++;_um=null;_mc=null;
    toast(`整理完成：合併重複 ${res.dup} 筆、修正公司名 ${res.co} 筆`)}
  catch(e){toast("整理失敗："+(e&&e.message||e))}finally{S.tidyBusy="";render()}}
function vProducts(){
  const co=S.prodCo;const missAll=allMissing().filter(x=>!co||x.co===co);const mf=S.missF||"";const nDraft=missAll.filter(x=>x.draft).length,nNew=missAll.length-nDraft;const RT=new Set(S.remindTerms||[]);const rk=x=>x.co+"|"+(x.code||x.name);const nRemind=missAll.filter(x=>RT.has(rk(x))).length;const nReq=missAll.filter(x=>x.reqBy&&x.reqBy.length).length;const miss=missAll.filter(x=>mf==="remind"?RT.has(rk(x)):mf==="req"?(x.reqBy&&x.reqBy.length):(!mf||(mf==="new"?!x.draft:!!x.draft)));const list=S.products.filter(x=>!co||coKey(x.company)===co).sort((a,b)=>(a.company||"").localeCompare(b.company||"")||(a.code||"").localeCompare(b.code||""));
  const mkey=x=>x.co+"|"+(x.code||x.name);const sel=(S.missSel||[]).filter(k=>miss.some(x=>mkey(x)===k));
  return `<div class="top ptop"><div><h1>商品明細庫</h1><div class="sub">設定一次給付規則，持有該商品的客戶自動算出保障</div></div><div class="row pact"><button class="btn a" data-act="prodImport">📄 上傳條款<span class="hide-m">建立商品</span></button>${pMore(`<button class="pmi" data-act="prodNew">＋ 手動新增商品</button><button class="pmi" data-act="rematch">🔄 重新比對保單</button>${STARTER_PRODUCTS.some(x=>!S.products.some(y=>y.id===x.id))?`<button class="pmi" data-act="prodStarter">📥 載入預建商品草稿（${STARTER_PRODUCTS.filter(x=>!S.products.some(y=>y.id===x.id)).length}）</button>`:""}`)}</div></div>
  <div class="chips hs"><button class="chip ${!co?"on":""}" data-act="prodCo" data-c="">全部</button>${cosList().map(c=>`<button class="chip ${co===c?"on":""}" data-act="prodCo" data-c="${c}">${c}</button>`).join("")}</div>
  ${vLib()}${vProdStats()}
  <div class="card" style="margin-bottom:14px"><h2>⏳ 待補商品 <span class="sub">（客戶保單裡有、但商品庫還沒有已核對規則的）</span></h2>${(()=>{const P=Object.values(S.termLinks||{}).filter(L=>L.status==="待Claude審"),n=P.length,f=P.filter(L=>L.found).length;return S.isAdmin&&n?`<div class="banner" style="margin:-2px 0 10px;background:#fff7e6;border-color:#f0c55a;color:#8a5a00">🤖 Gemini 已搜尋 <b>${n}</b> 筆（找到連結 <b>${f}</b> 筆、沒找到 ${n-f} 筆），都在「待 Claude 審」。回到 Claude 說「<b>審條款連結</b>」，討論確認後才會上架到商品庫。</div>`:""})()}
   <div class="chips" style="margin:-4px 0 10px"><button class="chip ${!mf?"on":""}" data-act="missF" data-f="">全部 ${missAll.length}</button><button class="chip ${mf==="draft"?"on":""}" data-act="missF" data-f="draft">草稿待核對 ${nDraft}</button><button class="chip ${mf==="new"?"on":""}" data-act="missF" data-f="new">未建立 ${nNew}</button>${nReq?`<button class="chip ${mf==="req"?"on":""}" data-act="missF" data-f="req" style="border-color:#e8590c;background:${mf==="req"?"":"#fff0e6"};font-weight:600">🔔 業務請求建條款 ${nReq}</button>`:""}${nRemind?`<button class="chip ${mf==="remind"?"on":""}" data-act="missF" data-f="remind" style="border-color:#f0b429;font-weight:600">🔔 待更新條款 ${nRemind}</button>`:""}</div>
   ${miss.length?`<div class="row" style="gap:8px;margin:0 0 8px;flex-wrap:wrap;align-items:center"><button class="btn sm ghost" data-act="missSelAll">☑ 全選</button><button class="btn sm ghost" data-act="missSelNone">清除</button><span class="sub">已選 ${sel.length} / ${miss.length}</span><button class="btn sm" data-act="missDelSel"${sel.length?` style="color:#c0392b;border-color:#e3b7b0"`:` disabled style="opacity:.5"`}>🗑 刪除所選${sel.length?`（${sel.length}）`:""}</button></div><div style="overflow-x:auto"><table class="tbl"><thead><tr><th style="width:36px"></th><th>公司</th><th>代碼</th><th>商品名稱</th><th>客戶數</th><th>狀態</th><th></th></tr></thead><tbody>
   ${miss.slice(0,400).map(x=>`<tr><td><input type="checkbox" class="mck" data-act="missTog" data-mk="${esc(mkey(x))}"${sel.includes(mkey(x))?" checked":""}></td><td>${coName(x.co)}</td><td><b>${esc(x.code||"—")}</b></td><td>${esc(x.name)}${tlRow(tlKey(x))}${x.reqBy&&x.reqBy.length?`<div class="sub" style="color:#e8590c;font-weight:600;margin-top:2px">🔔 ${esc([...new Set(x.reqBy)].join("、"))} 請求建條款</div>`:""}</td><td>${x.clients.size}${x.ext?`<span class="sub">＋其他帳號 ${x.ext}</span>`:""}</td><td>${x.draft?`<span class="tag y">草稿待核對</span>`:`<span class="tag r">未建立</span>`}</td>
     <td class="row" style="flex-wrap:nowrap">${x.draft?`<button class="btn sm p" data-act="prodEdit" data-id="${x.draft.id}">核對</button>`:`<a class="btn sm" href="${termsSearchUrl(x.co,x.name,x.code)}" target="_blank" rel="noopener">🔍 查條款</a><a class="btn sm" href="${finfoSearchUrl(x.co,x.name,x.code)}" target="_blank" rel="noopener">🔍 Finfo 查</a><button class="btn sm a" data-act="prodImport" data-co="${esc(x.co)}" data-code="${esc(x.code)}" data-name="${esc(x.name)}">📄 上傳條款</button>${S.isAdmin?`<button class="btn sm" data-act="remTermTog" data-mk="${esc(rk(x))}" style="${RT.has(rk(x))?"background:#fff4e5;border-color:#f0b429;color:#b45309":""}">${RT.has(rk(x))?"🔔 已列待更新":"🔔 提醒更新條款"}</button>`:`<button class="btn sm" data-act="reqTermTog" data-mk="${esc(rk(x))}" style="${(S.termReqKeys||[]).includes(rk(x))?"background:#e6ffe9;border-color:#2f9e44;color:#2b8a3e":"background:#fff0e6;border-color:#e8590c;color:#d9480f"}">${(S.termReqKeys||[]).includes(rk(x))?"✓ 已通知主管":"🔔 通知主管更新條款"}</button>`}`}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty" style="padding:20px">目前沒有待補商品 👍</div>`}</div>
  <div class="card"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">📚 商品庫（${list.length}）</h2></div>${list.length?`<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>公司</th><th>代碼</th><th>商品名稱</th><th>版本日期</th><th>規則</th><th>套用</th><th>狀態</th><th></th></tr></thead><tbody>
   ${list.slice(0,PSHOW).map(x=>`<tr class="click" data-act="prodEdit" data-id="${x.id}"><td>${coName(x.company)}</td><td><b>${esc(x.code||"")}</b></td><td>${esc(x.name||"")}</td><td class="sub">${esc(x.effective||"")}</td><td>${(x.rules||[]).filter(r=>r.mode).length} 項</td><td>${prodUsage(x)} 筆</td>
     <td><span class="tag ${x.status==="已核對"?"g":x.status==="停用"?"":"y"}">${esc(x.status||"草稿")}</span></td><td style="white-space:nowrap"><span class="btn sm ghost">編輯</span> <button class="btn sm" data-act="prodDel" data-id="${x.id}" style="color:#c0392b;border-color:#e3b7b0" onclick="event.stopPropagation()">刪除</button></td></tr>`).join("")}</tbody></table></div>${list.length>PSHOW?`<div class="row" style="margin-top:10px;justify-content:center"><button class="btn" data-act="moreP">顯示更多（已顯示 ${Math.min(PSHOW,list.length)} / ${list.length}）</button></div>`:""}`:`<div class="empty"><b>商品庫還是空的</b>從上方「待補商品」挑一個，按「🔍 查條款」下載條款 PDF，再按「📄 上傳條款」讓 AI 整理給付規則。</div>`}</div>
  <div class="hint" style="margin-top:10px">只有「已核對」的商品會用來計算客戶的保障總覽。AI 整理的規則可能有誤，請務必對照條款核對。</div>`;
}
function openProductEditor(x,isNew,chk){
  const same=chk?S.products.find(y=>y.id!==x.id&&y.status==="已核對"&&coKey(y.company)===coKey(x.company)&&(x.code?String(y.code||"").toUpperCase().replace(/_$/,"")===x.code.replace(/_$/,""):baseName(y.name)===baseName(x.name))):null,df=same?ruleDiff(same.rules,x.rules):[];
  x=clone(x);x.rules=x.rules||[];const rk={};x.rules.forEach((r,i)=>{(rk[r.key]=rk[r.key]||[]).push(r)});
  const rowFor=(key,label,r)=>`<tr data-key="${key}" class="${r&&r.mode?"filled":"blank"}"><td style="font-size:12.5px">${label}</td><td><select class="inp rm" style="padding:4px">${RULE_MODES.map(m=>`<option value="${m[0]}" ${(r&&r.mode||"")===m[0]?"selected":""}>${m[1]}</option>`).join("")}</select></td>
    <td><input class="inp ra" style="padding:4px;width:70px" value="${esc(r&&r.a!=null?r.a:"")}"></td><td><input class="inp rb" style="padding:4px;width:70px" value="${esc(r&&r.b!=null?r.b:"")}"></td><td><input class="inp rp" style="padding:4px;width:60px" value="${esc(r&&r.plan||"")}" placeholder="全部"></td>
    <td><input class="inp rt" style="padding:4px" value="${esc(r&&(r.text||r.cite)||"")}" placeholder="說明／條款出處"></td></tr>`;
  const rows=COVD.map(g=>`<tr class="${g[1].some(i=>(rk[i[0]]||[]).some(r=>r&&r.mode))?"filled":"blank"}"><td colspan="6" class="sec" style="padding-top:8px">${g[0]}</td></tr>`+g[1].map(i=>(rk[i[0]]||[null]).map(r=>rowFor(i[0],i[1],r)).join("")).join("")).join("");
  const box=document.createElement("div");box.innerHTML=`<div class="mask"><div class="modal" style="max-width:980px"><div class="mh"><b>${isNew?"新增商品":"編輯商品"}${x.status?`<span class="tag ${x.status==="已核對"?"g":"y"}" style="margin-left:8px">${esc(x.status)}</span>`:""}</b><button class="btn ghost x" data-x>✕</button></div>
   <div class="mb"><div class="form">
     <label>保險公司<select class="inp" name="company">${[...new Set(cosList().concat(x.company&&!cosList().includes(x.company)?[x.company]:[]))].map(c=>`<option ${c===x.company?"selected":""}>${c}</option>`).join("")}</select></label>
     <label>商品代碼<input class="inp" name="code" value="${esc(x.code||"")}" placeholder="例：BG_"></label>
     <label>商品名稱<input class="inp" name="name" value="${esc(x.name||"")}"></label>
     <label>版本日期（核准／備查）<input class="inp" type="date" name="effective" value="${esc(x.effective||"")}"></label>
     <label>文號<input class="inp" name="approval" value="${esc(x.approval||"")}"></label>
     <label>狀態<select class="inp" name="status">${["草稿","已核對","停用"].map(t=>`<option ${t===(x.status||"草稿")?"selected":""}>${t}</option>`).join("")}</select></label>
     <label class="w2">其他寫法（逗號分隔，用來對應客戶保單名稱）<input class="inp" name="aliases" value="${esc((x.aliases||[]).join(", "))}"></label>
     <label>保額的意義<input class="inp" name="basis" value="${esc(x.basis||"")}" placeholder="例：住院日額（元/日）"></label>
     <label class="w3">條款來源網址<input class="inp" name="source" value="${esc(x.source||"")}" placeholder="https://..."></label>
   </div>
   ${(x.auto||x.autoNote)&&x.status!=="已核對"?`<div class="hint" style="margin-top:12px;background:#fff7e6;border:1px solid #f3d19e;border-radius:8px;padding:8px 10px">🤖 自動整理的草稿（${esc(x.updatedBy||"")}）：規則取自 Finfo 公開摘要或商品類型通則，尚未對照官方條款。${x.autoNote?"<br>⚠ "+esc(x.autoNote):""}${x.terms?`<br><a href="${esc(x.terms)}" target="_blank" rel="noopener">📄 開啟條款</a>`:""}${x.source?` ・ <a href="${esc(x.source)}" target="_blank" rel="noopener">來源頁</a>`:""}</div>`:""}
   ${chk?`<div class="hint" style="margin-top:12px;background:#fff7e6;border:1px solid #f3d19e;border-radius:8px;padding:8px 10px"><b>${chk.length?"⚠ 請先核對這 "+chk.length+" 點":"✅ 程式檢查沒有發現漏項"}</b>${chk.map(t=>"<br>・"+esc(t)).join("")}${same?`<br><b style="display:inline-block;margin-top:6px">${df.length?"和商品庫現有的不同（現有 → 這次讀到）":"和商品庫現有的數字一致"}</b>${df.slice(0,30).map(t=>"<br>・"+esc(t)).join("")}`:""}</div>`:""}
   <div class="row" style="margin:14px 0 6px"><b>給付規則</b><span class="sub">保額×倍數：例如住院日額 1 倍、加護病房 2 倍；範圍：手術 1～30 倍</span><span class="sp"></span><label class="sub" style="white-space:nowrap"><input type="checkbox" id="showAll" ${x.rules.some(r=>r.mode)?"":"checked"}> 顯示全部項目</label><label class="sub">試算保額 <input class="inp" id="testAmt" style="width:110px;display:inline-block" placeholder="例：1000 或 50萬"></label></div>
   <div style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:10px"><table class="tbl ruletbl ${x.rules.some(r=>r.mode)?"onlyfilled":""}" id="ruleTbl"><thead><tr><th>項目</th><th>計算方式</th><th>倍數／金額</th><th>上限倍數</th><th>計畫別</th><th>說明／出處</th></tr></thead><tbody>${rows}</tbody></table></div>
   <div id="testOut" class="hint" style="margin-top:8px"></div>
   ${rtView(x)}
   <div class="row" style="margin:16px 0 6px"><b>💰 年金／生存金排程</b><span class="sub">有「每幾年可領」的還本、年金、滿期金在這裡設定，報表會依年份列出</span><span class="sp"></span><button class="btn sm" id="annAdd">＋ 新增一列</button></div>
   <div style="border:1px solid var(--line);border-radius:10px;overflow:auto"><table class="tbl" id="annTbl"><thead><tr><th>名稱</th><th>每幾年</th><th>第幾保單年度起</th><th>到第幾年度</th><th>金額</th><th>單位</th><th>計畫別</th><th></th></tr></thead><tbody></tbody></table></div>
   <div class="hint" style="margin-top:4px">例：每 2 年領保額 10% → 每幾年 2、起 2、到（空白＝終身，算到 110 歲）、金額 0.1、單位「×保額」；滿期金 → 每幾年 1、起 20、到 20、金額 1。</div></div>
   <div class="mf">${isNew?"":`<button class="btn d" data-del>刪除</button>`}<span class="sp"></span><button class="btn" data-x>取消</button><button class="btn" data-save="草稿">存成草稿</button><button class="btn p" data-save="已核對">✓ 核對完成並啟用</button></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>box.remove());
  const annRow=a=>{a=a||{};const tr=document.createElement("tr");tr.innerHTML=`<td><input class="inp al" style="padding:4px;width:130px" value="${esc(a.label||"")}" placeholder="例：生存保險金"></td><td><input class="inp ae" style="padding:4px;width:56px" value="${esc(a.every||"")}" placeholder="1"></td><td><input class="inp af" style="padding:4px;width:56px" value="${esc(a.from||"")}" placeholder="1"></td><td><input class="inp ato" style="padding:4px;width:56px" value="${esc(a.to||"")}" placeholder="終身"></td><td><input class="inp aa" style="padding:4px;width:80px" value="${esc(a.a!=null?a.a:"")}"></td><td><select class="inp au" style="padding:4px"><option value="mult" ${a.unit!=="fixed"?"selected":""}>×保額</option><option value="fixed" ${a.unit==="fixed"?"selected":""}>固定金額</option></select></td><td><input class="inp ap" style="padding:4px;width:56px" value="${esc(a.plan||"")}" placeholder="全部"></td><td><button class="btn sm ghost" type="button">✕</button></td>`;tr.querySelector("button").onclick=()=>tr.remove();box.querySelector("#annTbl tbody").appendChild(tr)};
  (x.annuity||[]).forEach(annRow);box.querySelector("#annAdd").onclick=()=>annRow();
  const collect=()=>{const g=n=>box.querySelector(`[name=${n}]`).value.trim();const rules=[];box.querySelectorAll("#ruleTbl tr[data-key]").forEach(tr=>{const mode=tr.querySelector(".rm").value;if(!mode)return;const t=tr.querySelector(".rt").value.trim();
      rules.push({key:tr.dataset.key,mode,a:tr.querySelector(".ra").value.trim(),b:tr.querySelector(".rb").value.trim(),plan:tr.querySelector(".rp").value.trim(),text:mode==="text"?t:"",cite:mode==="text"?"":t})});
    return Object.assign(x,{company:g("company"),code:g("code").toUpperCase(),name:g("name"),effective:g("effective"),approval:g("approval"),status:g("status"),aliases:g("aliases").split(/[,，、]/).map(t=>t.trim()).filter(Boolean),basis:g("basis"),source:g("source"),rules,annuity:[...box.querySelectorAll("#annTbl tbody tr")].map(tr=>({label:tr.querySelector(".al").value.trim(),every:tr.querySelector(".ae").value.trim(),from:tr.querySelector(".af").value.trim(),to:tr.querySelector(".ato").value.trim(),a:tr.querySelector(".aa").value.trim(),unit:tr.querySelector(".au").value,plan:tr.querySelector(".ap").value.trim()})).filter(a=>a.a)})};
  const test=()=>{const v=box.querySelector("#testAmt").value.trim();const out=box.querySelector("#testOut");if(!v){out.textContent="";return}const pr=collect();const r=computeFromProduct({sumText:/[萬元]/.test(v)?v:v+"元"},pr);
    out.innerHTML="試算結果："+(Object.keys(r).length?Object.keys(r).map(k=>{const g=COVD.find(g=>g[1].some(i=>i[0]===k));const it=g&&g[1].find(i=>i[0]===k);return `${it?g[0].slice(0,2)+"・"+it[1]:k} <b>${esc(r[k])}</b>`}).join("、"):"（沒有可計算的規則）")};
  box.querySelector("#showAll").onchange=e=>box.querySelector("#ruleTbl").classList.toggle("onlyfilled",!e.target.checked);
  box.querySelector("#testAmt").oninput=test;box.querySelector("#ruleTbl").addEventListener("input",test);box.querySelector("#ruleTbl").addEventListener("change",test);
  box.querySelectorAll("[data-save]").forEach(b=>b.onclick=async()=>{const pr=collect();if(!pr.name&&!pr.code){toast("請填商品名稱或代碼");return}pr.status=b.dataset.save==="已核對"?"已核對":(pr.status==="停用"?"停用":"草稿");if(!pr.id)pr.id="pd"+uid();box.remove();await saveProduct(pr);toast(pr.status==="已核對"?`已啟用，套用到 ${prodUsage(pr)} 筆保單`:"已存成草稿")});
  const del=box.querySelector("[data-del]");if(del)del.onclick=()=>confirmBox("確定刪除這個商品？已套用的客戶會改回估算值。",async()=>{box.remove();await delProduct(x.id);toast("已刪除")});
}
/* ===== 條款新讀法（2026-12-26）：Gemini 只逐條列出給付，對到哪個欄位由程式決定，再做檢查 =====
   原因：直接請 Gemini 填欄位時，「因疾病或傷害」常只填疾病、第 31 日起 2 倍常只填 1 倍 */
const TERM_PAIR={hosp:["i_hosp","a_hosp"],disc:["i_disc","a_disc"],icu:["i_icu","a_icu"],visit:["i_opd","a_opd"],er:["i_er","a_er"]};
const TERM_ONE={burn:"a_burn",evac:"e_evac",majcare:"o_majc",suture:"o_sut",proc:"o_proc",r_room:"r_room",r_misc:"r_misc",r_opd:"r_opd",r_inj:"r_inj",ci:"c_cisp",death:"d_gen",maturity:"s_mat"};
const TERM_DED={r_room:{1000:"r_room1",2000:"r_room2"},r_misc:{100000:"r_misc10",200000:"r_misc20"},r_opd:{1000:"r_opd1",10000:"r_opd10"}};
const TERM_SKIP=["capital","noclaim","waiver","other"];
function termNorm(s){return String(s||"").normalize("NFKC").replace(/\s+/g,"")}
function termKeys(b){let q=String(b.concept||"");const c=b.cause,s=b.setting;
  if(q==="r_opd"&&/^(mult|range)$/.test(b.mode))return ["o_opd"]; /* 按保額倍數給付的是手術金，不是實支限額 */
  if(TERM_PAIR[q])return TERM_PAIR[q].filter((_,i)=>c==="疾病"?i===0:c==="傷害"?i===1:true);
  if(q==="surg")return s==="住院"?["o_in"]:s==="門診"?["o_opd"]:["o_in","o_opd"];
  if(q==="surgcare")return s==="住院"?["o_inc"]:s==="門診"?["o_opdc"]:["o_inc","o_opdc"];
  if(TERM_ONE[q])return [TERM_ONE[q]];return COVD_KEYS.includes(q)?[q]:[]}
/* 逐條給付 → 商品庫規則；同一條、同計畫的分段倍數（第 1～30 日 1 倍、第 31 日起 2 倍）合併成範圍 */
function termPlans(p){return [...new Set(String(p||"").split(/[\/、,，]/).map(t=>t.trim().replace(/^計[劃畫]別?\s*(?=[A-Z])/i,"")))].slice(0,12)}
function termRules(list){const m=new Map();(list||[]).forEach(b=>termPlans(b.plan).forEach(plan=>{const alt=!!b.alt&&/^(hosp|surg)$/.test(b.concept);
    let ks=termKeys(b);if(alt)ks=b.concept==="hosp"?["i_hosp"]:["o_opd"];
    ks.forEach(k=>{const ded=num(b.ded);if(ded&&TERM_DED[k]&&TERM_DED[k][ded])k=TERM_DED[k][ded];
      const id=k+"|"+plan,cite=[b.art,b.name].filter(Boolean).join(" ")+(b.quote?"："+String(b.quote).slice(0,60):"")+(b.cap?"（"+String(b.cap).slice(0,40)+"）":"")+(ded?"（自負額 "+fmt(ded)+"）":"");
      const lo=num(b.a),hi=b.mode==="range"?num(b.b):lo,old=m.get(id);
      if(alt&&lo){m.set(id,{key:k,plan,mode:"text",a:"",b:"",cite:"",text:b.concept==="hosp"?`實支轉日額：${fmt(lo)}元/日（與實支擇一，不另加計）`:`門診手術定額型${fmt(lo)}元（與實支門診手術擇一）`});return}
      if(b.mode==="text"||!hi){if(!old)m.set(id,{key:k,plan,mode:"text",a:"",b:"",text:String(b.note||b.quote||b.name||"").slice(0,120),cite:""});return}
      const kind=b.mode==="fixed"?"fixed":"mult",o=old&&old.mode!=="text"&&old._k===kind&&(kind==="fixed"?false:old._art===b.art)?old:null;
      if(old&&old.mode!=="text"&&!o){old._more=true;old.cite=(old.cite+"；另有 "+cite).slice(0,200);return}
      const a=o?Math.min(o._lo,lo):lo,z=o?Math.max(o._hi,hi):hi;
      m.set(id,{key:k,plan,mode:kind==="fixed"?(a===z?"fixed":"text"):(a===z?"mult":"range"),a:String(a),b:a===z?"":String(z),text:kind==="fixed"&&a!==z?`${fmt(a)}～${fmt(z)}元`:"",cite:o?o.cite:cite,_k:kind,_art:b.art,_lo:a,_hi:z})})}));
  return [...m.values()].map(({_k,_art,_lo,_hi,_more,...r})=>r)}
/* 程式檢查：回傳要人工看的地方。full 是條款全文，掃描檔沒有全文就只提醒 */
function termCheck(d,full){const out=[],bs=(d&&d.benefits)||[],F=termNorm(full);if(!bs.length)return ["沒有讀到任何給付"];
  if(!F)return ["這份是掃描檔或圖片，程式無法對原文，請逐項看條款"];
  const art=s=>termNorm(s).replace(/廿/g,"二十").replace(/卅/g,"三十").match(/第[一二三四五六七八九十百0-9]+條/),A=s=>(art(s)||[""])[0];
  const got=new Set(bs.map(b=>A(b.art)).filter(Boolean)),seen=new Set();
  String(full).split(/\n/).forEach(l=>{const m=l.match(/^\s*(第\s*[一二三四五六七八九十廿卅百]+\s*條)[\s　:：]*(\S.{0,40})$/);if(!m||!/保險金|補償金|給付/.test(m[2])||/申領|申請|受益|通知|限制|上限|總額|減少|除外|不保|變更|時效|調整|定義|方式|優惠|增值|喪失|返還|第.{1,6}條/.test(termNorm(m[2])))return;const a=A(m[1]);if(got.has(a)||seen.has(a))return;seen.add(a);out.push(`${m[1].replace(/\s/g,"")}「${m[2].trim().slice(0,24)}」沒有讀到結果`)});
  /* 原文常被接成一句：依標點與數字切段，八成以上的字在條款裡找得到才算有根據 */
  const bad=bs.filter(b=>{const q=termNorm(b.quote).replace(/(\d[\d.]*)([萬元倍%]?)/g,"|$1$2|").split(/[,，。;；:：、.…「」『』()|]+/).filter(x=>x.length>1);const n=q.reduce((t,x)=>t+x.length,0);return n>5&&q.filter(x=>F.includes(x)).reduce((t,x)=>t+x.length,0)/n<0.8});
  if(bad.length)out.push(`有 ${bad.length} 項的原文在條款裡對不到，請核對：`+[...new Set(bad.map(b=>b.name))].slice(0,5).join("、"));
  const has=k=>bs.some(b=>b.concept===k);
  if(/自負額/.test(F)&&!bs.some(b=>num(b.ded)))out.push("條款有「自負額」，但沒有讀到金額");
  if(/第?(三十一|31)\(?含?\)?日/.test(F)&&has("hosp")&&!bs.some(b=>b.concept==="hosp"&&(num(b.b)>num(b.a)||num(b.a)>=2)))out.push("條款提到第 31 日起另有倍數，但住院日額只有一種");
  if(/給付總額(之)?(的)?上限|累計給付(總額|金額)/.test(F)&&!has("capital"))out.push("條款有累計給付上限，但沒有讀到");
  const oth=bs.filter(b=>b.concept==="other"||(!TERM_SKIP.includes(b.concept)&&!termKeys(b).length));if(oth.length)out.push("沒有對應欄位，請看要不要補："+[...new Set(oth.map(b=>b.name))].slice(0,6).join("、"));
  return out}
/* 和商品庫現有規則比：只列數字或有無不同的 */
function ruleDiff(a,b){const f=l=>{const o={};(l||[]).filter(r=>r.mode).forEach(r=>{o[r.key+"|"+(r.plan||"")]=r.mode==="text"?"文字":r.mode==="range"?num(r.a)+"～"+num(r.b)+" 倍":r.mode==="fixed"?fmt(num(r.a))+" 元":num(r.a)+" 倍"});return o};const x=f(a),y=f(b);
  return [...new Set([...Object.keys(x),...Object.keys(y)])].filter(k=>x[k]!==y[k]&&!(x[k]&&y[k]&&(x[k]==="文字"||y[k]==="文字"))).map(k=>{const [key,plan]=k.split("|");return `${covName(key)}${plan?"（"+plan+"）":""}：${x[k]||"沒有"} → ${y[k]||"沒有"}`})}
async function termText(f){try{const lib=await loadPdfJs();const doc=await lib.getDocument({data:await f.arrayBuffer()}).promise;let out="";
    for(let i=1;i<=doc.numPages;i++){const tc=await (await doc.getPage(i)).getTextContent();let y=null;tc.items.forEach(it=>{if(y!==null&&Math.abs(it.transform[5]-y)>3)out+="\n";else if(y!==null&&it.str)out+=" ";y=it.transform[5];out+=it.str});out+="\n"}
    return out.replace(/\s/g,"").length>doc.numPages*150?out:""}catch(e){console.warn("條款轉文字失敗",e);return ""}}
async function termRead(files,txt,blobs){let full="",all=files.length>0;for(const f of files){const t=/\.pdf$/i.test(f.name)||f.type==="application/pdf"?await termText(f):"";if(t)full+=t+"\n";else all=false}
  if(txt)full+=txt;const useText=txt&&!files.length||all;
  const d=await aiExtract(useText?[]:blobs,TERMS_PROMPT+(full?"\n\n條款全文：\n"+full.slice(0,200000):""))||{};
  return {d,rules:termRules(d.benefits),chk:termCheck(d,useText||all?full:"")}}
/* 商品庫裡看起來漏列或放錯的地方（不花 AI 額度，健檢前核對用） */
function ruleGaps(pr){const rs=((pr&&pr.rules)||[]).filter(r=>r.mode),by=k=>rs.filter(r=>r.key===k),t=r=>String(r.cite||"")+" "+String(r.text||""),out=[];
  const real=by("i_hosp").some(r=>r.mode!=="text")&&!rs.some(r=>/^r_(room|misc)/.test(r.key));
  if(real&&!by("a_hosp").length)out.push("只有疾病住院、沒有意外住院");
  if(["i_hosp","a_hosp"].some(k=>by(k).length&&by(k).every(r=>r.mode==="mult")&&by(k).some(r=>/(31|三十一)\D{0,10}(2|二|兩)\s*倍|31日[^，。；]{0,6}[×x]\s*2/.test(t(r)))))out.push("第 31 日起加倍沒有算進去");
  if(!by("a_burn").length&&rs.some(r=>/icu/.test(r.key)&&/燒燙傷/.test(t(r))))out.push("燒燙傷病房沒有列出");
  if(by("o_proc").some(r=>/縫合/.test(t(r))&&num(r.b)<=1&&num(r.a)<=1))out.push("創傷縫合放在特定處置");
  if(by("o_major").some(r=>/慰問|0\.5\s*倍乘|二分之一/.test(t(r))))out.push("重大手術慰問金放在重大手術");
  return out}
function openTermsImport(pre){pre=pre||{};
  const box=document.createElement("div");document.getElementById("modalRoot").appendChild(box);let files=[],txt="";
  const draw=(busy,msg)=>{box.innerHTML=`<div class="mask"><div class="modal sm" style="max-width:560px"><div class="mh"><b>📄 上傳條款建立商品</b><button class="btn ghost x" data-x>✕</button></div><div class="mb">
    ${pre.name||pre.code?`<div class="banner" style="background:#eef6ff;border-color:#c9def5;color:#1f4f80">商品：${esc(pre.co||"")} ${esc(pre.name||"")} ${esc(pre.code||"")}</div>`:""}
    <div class="scanbox"><div style="font-size:30px">📄</div><b>選擇條款 PDF（或商品 DM、條款照片）</b><div class="hint" style="margin:6px 0 12px">AI 逐條讀出各項給付，程式再對欄位並檢查有沒有漏，存成草稿讓你核對</div>
    <label class="btn a" style="cursor:pointer">選擇檔案<input type="file" id="tFile" accept="application/pdf,.pdf,image/*" multiple style="display:none"></label>
    <div class="thumbs">${files.map(f=>`<div class="tag">${esc(f.name)}</div>`).join("")}</div></div>
    <label class="sub" style="display:block;margin-top:10px">或貼上條款／理賠項目文字（例如從 Finfo 商品頁複製的「理賠項目」）<textarea class="inp" id="tText" rows="5" placeholder="把給付項目與金額的文字貼在這裡">${esc(txt)}</textarea></label>
    ${pre.name||pre.code?`<div class="hint" style="margin-top:8px">還沒有條款？<a href="${termsSearchUrl(pre.co,pre.name,pre.code)}" target="_blank" rel="noopener">🔍 先去查條款</a></div>`:""}
    ${busy?`<div class="banner" style="margin-top:12px">🔍 AI 正在讀條款，約 20～60 秒…</div>`:""}${msg?`<div class="banner err" style="margin-top:12px">${esc(msg)}</div>`:""}</div>
    <div class="mf"><button class="btn" data-x>取消</button><button class="btn p" data-go ${(files.length||txt.trim())&&!busy?"":"disabled"}>${busy?"讀取中…":"開始分析"}</button></div></div></div>`;
    box.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>box.remove());
    const fi=box.querySelector("#tFile");fi.onchange=()=>{txt=box.querySelector("#tText").value;files=[...fi.files].slice(0,4);draw(false)};
    const ta=box.querySelector("#tText");ta.oninput=()=>{txt=ta.value;box.querySelector("[data-go]").disabled=!(files.length||txt.trim())};
    const go=box.querySelector("[data-go]");go.onclick=async()=>{txt=box.querySelector("#tText").value;draw(true);try{const direct=!!(window.StarkAI&&typeof getCfg==="function"&&getCfg());const blobs=[];
      for(const f of files){const pdf=f.type==="application/pdf"||/\.pdf$/i.test(f.name);if(pdf){if(direct)blobs.push(f.type==="application/pdf"?f:new Blob([f],{type:"application/pdf"}));else for(const b of await pdfToImages(f))blobs.push(b)}else blobs.push(await shrink(f))}
      const {d,rules,chk}=await termRead(files,txt.trim(),blobs);
      box.remove();openProductEditor({company:coKey(d.company)||(cosList().includes(pre.co)?pre.co:"其他"),code:(d.code||pre.code||"").toUpperCase(),name:d.name||pre.name||"",effective:/^\d{4}-\d{2}-\d{2}$/.test(d.effective||"")?d.effective:"",approval:d.approval||"",aliases:[...new Set([...(d.aliases||[]),pre.name].filter(Boolean))],basis:d.basis||"",status:"草稿",rules},true,chk);
      toast(`AI 整理出 ${rules.length} 條規則，請核對`)}catch(e){draw(false,scanErr(e))}}};
  draw(false)}

/* ========== 商品庫：同意後才更新（2026-12-21） ==========
   - 商品庫存在這台裝置（IndexedDB），開啟系統時不再下載整個 products 集合。
   - 管理員：開啟時只檢查「有沒有更新」（約 2 次讀取），按「同意更新」才讀取有更動的商品，再打包到 prodPack。
   - 其他帳號：不能讀 products，只會收到管理員同意後發佈的打包檔（幾筆文件）；有問題按「報修」。 */
const LIB_CHUNK=700000,LIB_OVERLAP=120000;
function libDb(fn,mode){return new Promise((ok,no)=>{const q=indexedDB.open("stark-lib",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onerror=()=>no(q.error);
  q.onsuccess=()=>{const db=q.result,tx=db.transaction("kv",mode),r=fn(tx.objectStore("kv"));tx.oncomplete=()=>{db.close();ok(r&&r.result)};tx.onerror=tx.onabort=()=>{db.close();no(tx.error)}}})}
function libSave(){if(!S.libReady)return Promise.resolve();const v={list:S.sharedProducts,at:LIB.at,sync:LIB.sync,del:LIB.del};return libDb(st=>st.put(v,"lib"),"readwrite").catch(e=>console.warn("商品庫存檔失敗",e))}
function libApply(list){PV++;_um=null;S.sharedProducts=list;S.libReady=true;mergeProducts();reportNeeds();if(!M&&S.loaded)render()}
function libMax(list){const now=Date.now();return list.reduce((m,x)=>typeof x.updated==="number"&&x.updated<=now&&x.updated>m?x.updated:m,0)}
/* 管理員自己新增／修改／刪除：直接改本機那份，不必重讀 */
function libLocal(id,data){if(LIB.busy)LIB.mid.push([id,data]);LIB.need=LIB.need||"delta";const l=(S.sharedProducts||[]).filter(x=>x.id!==id);if(data)l.push(Object.assign({},data,{id}));S.sharedProducts=l;LIB.del=LIB.del.filter(x=>x!==id);if(!data)LIB.del.push(id);clearTimeout(LIB.t);LIB.t=setTimeout(libSave,500)}
async function libZip(s){return new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer())}
async function libUnzip(parts){return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream("gzip"))).text()}
function packCol(){return FB.fs.collection("prodPack")}
async function packMeta(){const d=await packCol().doc("meta").get({source:"server"});return d.exists?d.data():null}
async function packRead(meta){const parts=[];for(let i=0;i<meta.parts;i++){const d=await packCol().doc(meta.at+"_"+i).get({source:"server"});if(!d.exists)throw new Error("打包檔不完整，請重試");parts.push(d.data().b.toUint8Array())}
  const l=JSON.parse(await libUnzip(parts));if(!Array.isArray(l)||l.length!==meta.n)throw new Error("打包檔筆數不符，請重試");return l}
async function packWrite(list,sync,old){const z=await libZip(JSON.stringify(list)),at=Date.now(),parts=Math.ceil(z.length/LIB_CHUNK);
  for(let i=0;i<parts;i++)await packCol().doc(at+"_"+i).set({b:firebase.firestore.Blob.fromUint8Array(z.slice(i*LIB_CHUNK,(i+1)*LIB_CHUNK))});
  const meta={at,sync,parts,n:list.length,by:S.email||""};await packCol().doc("meta").set(meta);
  if(old)for(let i=0;i<old.parts;i++)await packCol().doc(old.at+"_"+i).delete().catch(()=>{});return meta}
/* 登入後呼叫：先用裝置裡的商品庫，再看有沒有更新 */
async function libStart(){const u=S.uid;S.sharedOK=true;S.libReady=false;Object.assign(LIB,{at:0,sync:0,del:[],need:"",busy:"",err:"",later:false,meta:null});
  try{const c=await libDb(st=>st.get("lib"),"readonly");if(S.uid!==u)return;if(c&&Array.isArray(c.list)){LIB.at=c.at||0;LIB.sync=c.sync||0;LIB.del=c.del||[];libApply(c.list)}}catch(e){console.warn("讀取本機商品庫失敗",e)}
  if(S.uid===u)await libCheck()}
async function libCheck(manual){const u=S.uid;LIB.err="";
  try{let meta=null;try{meta=await packMeta()}catch(e){if(!(S.isAdmin&&e.code==="permission-denied"))throw e}
    if(S.uid!==u)return;LIB.meta=meta;
    if(!S.isAdmin){if(meta&&(!S.libReady||meta.at!==LIB.at)){const l=await packRead(meta);if(S.uid!==u)return;LIB.at=meta.at;LIB.sync=meta.sync;LIB.del=[];libApply(l);await libSave()}else if(!meta&&!S.libReady)LIB.err="管理員還沒有發佈商品庫";libBar();return}
    if(!S.libReady&&!meta)LIB.need="full";
    else if(!S.libReady||(meta&&meta.at!==LIB.at)||LIB.del.length)LIB.need="delta";
    else{const q=await pcol().where("updated",">",LIB.sync).limit(1).get({source:"server"});if(S.uid!==u)return;LIB.need=!q.empty||!meta?"delta":""}
    if(manual){LIB.later=false;if(!LIB.need)toast("商品庫已經是最新的")}
  }catch(e){if(S.uid!==u)return;LIB.err=e.code==="unavailable"?"目前離線，先使用裝置裡的商品庫":"商品庫檢查失敗："+(e.code||e.message);if(manual)toast(LIB.err)}
  libBar();if(!M&&S.view==="products")render()}
/* 只有管理員按下「同意」才會執行 */
async function libUpdate(full){if(!S.isAdmin||LIB.busy)return;const u=S.uid;LIB.busy="更新中，請不要關閉…";LIB.mid=[];LIB.err="";libBar();let read=0;
  /* 先等尚未送達的新增／刪除寫完，避免剛刪除的商品又被讀回來 */
  try{await Promise.race([Promise.all(Object.values(writeQ)),new Promise(ok=>setTimeout(ok,10000))]);const meta=LIB.meta;let base=null,since=0;
    if(!full){if(S.libReady&&(!meta||meta.at===LIB.at)){base=S.sharedProducts;since=LIB.sync}else if(meta){base=await packRead(meta);read+=meta.parts;since=meta.sync}}
    const q=base?pcol().where("updated",">",Math.max(0,since-LIB_OVERLAP)):pcol();const snap=await q.get({source:"server"});read+=Math.max(1,snap.docs.length);if(S.uid!==u)return;
    const got=snap.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
    const m={};(base||[]).forEach(x=>m[x.id]=x);LIB.del.forEach(id=>delete m[id]);got.forEach(x=>m[x.id]=x);
    const list=Object.values(m).sort((a,b)=>a.id<b.id?-1:1);if(!list.length)throw new Error("讀不到任何商品，已保留原本的商品庫");
    LIB.sync=Math.max(since,libMax(got));libApply(list);const mid=LIB.mid;LIB.mid=[];mid.forEach(x=>libLocal(x[0],x[1]));if(mid.length)mergeProducts();await libSave();
    try{LIB.meta=await packWrite(list,LIB.sync,meta);LIB.at=LIB.meta.at;const more=mid.length||LIB.mid.length;LIB.need=more?"delta":"";if(!more)LIB.del=[];await libSave();toast(`商品庫已更新並發佈（${list.length} 項，讀取 ${read} 次）`)}
    catch(e){LIB.err="你的商品庫已更新，但發佈給其他帳號失敗："+(e.code||e.message)}
    migrateProducts();
  }catch(e){LIB.err="商品庫更新失敗："+(e.code||e.message)}finally{LIB.busy="";libBar();if(!M&&S.loaded)render()}}
function libBar(){let b=document.getElementById("libBar");const show=S.mode==="cloud"&&S.uid&&!LIB.later&&(S.isAdmin?(LIB.need||LIB.busy||LIB.err):LIB.err);
  if(!show){if(b)b.remove();return}if(!b){b=document.createElement("div");b.id="libBar";b.setAttribute("role","status");document.body.appendChild(b)}
  const later=`<button class="btn sm" data-act="libLater">${S.isAdmin&&LIB.need?"稍後":"關閉"}</button>`;
  if(LIB.busy)b.innerHTML=`<div>📚 商品庫${esc(LIB.busy)}</div>`;
  else if(!S.isAdmin)b.innerHTML=`<div>⚠ ${esc(LIB.err)}</div><div class="row"><button class="btn sm p" data-act="repair">🛠 報修</button>${later}</div>`;
  else b.innerHTML=`<div>${LIB.err?`<div>⚠ ${esc(LIB.err)}</div>`:""}${LIB.need?`<b>📚 商品庫有更新，是否同意讀取？</b><div class="sub">${LIB.need==="full"?"第一次需要完整讀取一次商品庫，之後只讀有更動的商品。":"只會讀取有更動的商品，完成後發佈給其他帳號。"}</div>`:""}</div><div class="row">${LIB.need?`<button class="btn sm p" data-act="libAgree">同意更新</button>`:""}${later}</div>`}
function vLib(){if(S.mode!=="cloud"||!S.isAdmin)return "";return `<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><div><b>📚 商品庫更新</b><div class="sub">${LIB.busy?esc(LIB.busy):LIB.need?"有更新等你同意":LIB.at?"上次發佈："+esc(new Date(LIB.at).toLocaleString("zh-TW",{hour12:false})):"尚未發佈"}</div></div><div class="row" style="gap:8px">${LIB.need?`<button class="btn sm p" data-act="libAgree">同意更新</button>`:`<button class="btn sm" data-act="libCheck">檢查更新</button>`}<button class="btn sm ghost" data-act="libFull">完整重新讀取</button></div></div></div>`}
/* 簡單的確認視窗（按鈕文字可自訂） */
function askBox(html,okText,onOk){const box=document.createElement("div");box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mb" style="padding-top:24px">${html}</div><div class="mf"><button class="btn" data-n>取消</button><button class="btn p" data-y>${esc(okText)}</button></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelector("[data-n]").onclick=()=>box.remove();box.querySelector("[data-y]").onclick=async e=>{e.target.disabled=true;if(await onOk(box)===false)e.target.disabled=false;else box.remove()}}
/* ========== 報修：其他帳號回報問題，管理員在帳號管理頁處理 ========== */
function repairBox(){askBox(`<b>🛠 報修</b><div class="sub" style="margin:6px 0 10px">請寫下遇到的問題，會直接送給管理員。請不要填客戶個資。</div><textarea class="inp" rows="5" maxlength="500" placeholder="例：某張保單的商品對不到、保障金額怪怪的"></textarea>`,"送出報修",async box=>{const t=box.querySelector("textarea").value.trim();if(!t){toast("請先寫下問題");return false}
  try{await FB.fs.collection("repairs").doc().set({uid:S.uid,email:S.email||"",name:String((S.profile&&S.profile.agent)||"").slice(0,50),text:t,page:String(S.view||"").slice(0,30),status:"open",createdAt:Date.now()});toast("報修已送出，管理員會處理")}catch(e){toast("報修送出失敗："+(e.code||e.message));return false}})}
let repUnsub=null;function watchRepairs(){if(repUnsub)repUnsub();repUnsub=FB.fs.collection("repairs").where("status","==","open").limit(50).onSnapshot(s=>{const n=(S.repairs||[]).length;S.repairs=s.docs.map(d=>Object.assign({},d.data(),{id:d.id})).sort((a,b)=>b.createdAt-a.createdAt);if(S.repairs.length>n)toast(`🛠 有 ${S.repairs.length} 件報修待處理`);if(!M&&S.loaded)render()},e=>console.warn("repairs",e.code))}
function vRepairs(){const l=S.repairs||[];return `<h2 style="margin:22px 0 8px">🛠 報修</h2><div class="card"><div class="pwrap"><table class="tbl"><thead><tr><th>帳號</th><th>問題</th><th>時間</th><th></th></tr></thead><tbody>${l.length?l.map(r=>`<tr><td><b>${esc(r.name||"")}</b><div class="sub">${esc(r.email||"")}</div></td><td style="white-space:pre-wrap">${esc(r.text||"")}</td><td class="sub">${esc(new Date(r.createdAt).toLocaleString("zh-TW",{hour12:false}))}</td><td><button class="btn sm" data-act="repDone" data-id="${esc(r.id)}">標記已處理</button></td></tr>`).join(""):`<tr><td colspan="4" class="empty">目前沒有報修</td></tr>`}</tbody></table></div></div>`}
async function libAction(a,el){
  if(a==="libAgree")return libUpdate(false);if(a==="libLater"){LIB.later=true;LIB.err="";return libBar()}if(a==="libCheck")return libCheck(true);if(a==="repair")return repairBox();
  if(a==="libFull")return askBox(`<b>同意完整重新讀取商品庫？</b><div class="sub" style="margin-top:6px">會把每一項商品都讀一次（目前 ${(S.sharedProducts||[]).length||"數千"} 項＝同樣次數的讀取）。平常不需要，資料看起來不對時再用。</div>`,"同意讀取",()=>{libUpdate(true)});
  if(a==="repDone"){try{await FB.fs.collection("repairs").doc(el.dataset.id).update({status:"done",doneAt:Date.now()});toast("已標記處理完成")}catch(e){toast("操作失敗："+(e.code||e.message))}}}
