/* 史塔克CRM｜常數、狀態、共用工具
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";
/* ========== 常數 ========== */
const VIEWS=[
  {id:"dashboard",ic:"▦",n:"總覽",s:"總覽"},
  {id:"clients",ic:"👥",n:"客戶",s:"客戶"},
  {id:"reminders",ic:"🔔",n:"保單提醒",s:"提醒"},
  {id:"claims",ic:"🧮",n:"怎麼賠",s:"理賠"},
  {id:"ecard",ic:"🪪",n:"名片",s:"名片"},
  {id:"marketing",ic:"📣",n:"行銷專區",s:"行銷"},
  {id:"invrep",ic:"💹",n:"投資型報表",s:"投資型"},
  {id:"proposals",ic:"📑",n:"常用建議書",s:"建議書"},
  {id:"products",ic:"📚",n:"商品庫",s:"商品庫"},
  {id:"setup",ic:"⚙",n:"設定",s:"設定"},
  {id:"admin",ic:"🛡",n:"帳號管理",s:"帳號"}
];
const COV=[
  {k:"life",n:"壽險身故",u:"萬",t:300},
  {k:"acc",n:"意外身故失能",u:"萬",t:300},
  {k:"med",n:"實支實付",u:"萬/次",t:20},
  {k:"hosp",n:"住院日額",u:"元/日",t:2000},
  {k:"ci",n:"重大傷病/重疾",u:"萬",t:100},
  {k:"cancer",n:"癌症一次金",u:"萬",t:50},
  {k:"dis",n:"失能扶助",u:"萬/月",t:3},
  {k:"ltc",n:"長照",u:"萬/月",t:3}
];
const PTYPES=["壽險","醫療","重疾/重大傷病","癌症","意外","失能","長照","儲蓄/年金","投資型","產險","其他"];
const FREQ={12:"年繳",6:"半年繳",3:"季繳",1:"月繳",0:"躉繳"};
const STAGES=["潛在","洽談中","已成交","轉介紹來源"];
const STAGE_TAG={"潛在":"y","洽談中":"o","已成交":"g","轉介紹來源":""};
const SVC_TYPES=["理賠申請","扣款變更","契約變更","保單借款","受益人變更","其他"];
const SVC_ST=["處理中","待補件","已送件","完成"];
const LOG_TYPES=["電話","LINE","面談","送件","活動","其他"];
const DEF_TPL={
  birthday:"{name}您好～我是{agent}，祝您生日快樂🎂！新的一歲身體健康、平安順心。有任何保單或理賠問題，隨時找我喔！",
  payment:"{name}您好，我是{agent}。提醒您「{product}」保費 {amount} 元將於 {date} 繳費／扣款，麻煩先確認帳戶或信用卡額度，有任何問題隨時跟我說🙏",
  paidup:"{name}您好，我是{agent}。恭喜您「{product}」即將於 {date} 繳費期滿🎉！之後保障持續，找時間幫您一起檢視整體保障是否需要調整。",
  follow:"{name}您好，我是{agent}，最近好嗎？上次聊到的保障規劃，想跟您約個時間再幫您整理一下，這週方便嗎？",
  agein:"{name}您好，我是{agent}。提醒您 {date} 起保險年齡會增加一歲，同樣的保障保費會跟著調整。最近如果有想補強的保障，可以在這之前一起看看，有空跟我說一聲😊",
  care:"{name}您好，我是{agent}。天氣變化大，提醒您注意身體😊 若有就醫記得保留收據與診斷書，理賠我都可以協助您處理！"
};
const DEF_PROFILE={type:"profile",agent:"",title:"",company:"",phone:"",line:"",email:"",slogan:"",area:"",targets:{},tpl:{}};
const writeQ={};

/* ========== 工具 ========== */
function clone(o){return JSON.parse(JSON.stringify(o))}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function uid(){return "c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function num(v){const n=parseFloat(v);return isFinite(n)?n:0}
function fmt(n){return Math.round(n).toLocaleString("zh-TW")}
function today(){const d=new Date();d.setHours(0,0,0,0);return d}
function pd(s){if(!s)return null;const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(!m)return null;return new Date(+m[1],+m[2]-1,+m[3])}
function ds(d){if(!d)return "";return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function md(d){return (d.getMonth()+1)+"/"+d.getDate()}
function addMonths(d,m){const r=new Date(d.getFullYear(),d.getMonth()+m,1);const last=new Date(r.getFullYear(),r.getMonth()+1,0).getDate();r.setDate(Math.min(d.getDate(),last));return r}
function daysBetween(a,b){return Math.round((b-a)/86400000)}
function age(b){const d=pd(b);if(!d)return "";const t=today();let a=t.getFullYear()-d.getFullYear();if(t<new Date(t.getFullYear(),d.getMonth(),d.getDate()))a--;return a}
function nextBday(b){const d=pd(b);if(!d)return null;const t=today();let n=new Date(t.getFullYear(),d.getMonth(),d.getDate());if(n<t)n=new Date(t.getFullYear()+1,d.getMonth(),d.getDate());return n}
function fq(p){return (p.freq===0||p.freq==="0")?0:(+p.freq||12)}
function usdRate(){return num((S.profile||{}).usdRate)||32}
function isUSD(p){const t=String(p.product||"")+" "+String(p.sumText||"");if(/美元|USD|美金/i.test(t))return true;if(p.currency!=="USD")return false;return !String(p.sumText||"").trim()||!/[萬元]/.test(String(p.sumText||""))}
function annualRaw(p){const f=fq(p);return f?num(p.premium)*(12/f):0}
function annual(p){return annualRaw(p)*(isUSD(p)?usdRate():1)}
function active(p){return !p.status||p.status==="有效"}
function paidUpDate(p){const s=pd(p.start);if(!s||num(p.payYears)<=1)return null;return addMonths(s,num(p.payYears)*12)}
function nextDue(p){
  const s=pd(p.start);if(!s||!active(p))return null;const f=fq(p);if(!f)return null;const t=today();const end=paidUpDate(p);
  let d=new Date(s);let i=0;while(d<t&&i<2000){d=addMonths(s,f*(++i))}
  if(end&&d>=end)return null;return d;
}
function cov(c){const r={};COV.forEach(x=>r[x.k]=0);(c.policies||[]).filter(active).forEach(p=>{const k=isUSD(p)?usdRate():1;COV.forEach(x=>{r[x.k]+=num((p.cov||{})[x.k])*k})});return r}
function target(k){const t=(S.profile.targets||{})[k];return t!=null&&t!==""?num(t):COV.find(x=>x.k===k).t}
function lifeTarget(c){const inc=num(c.income);return inc?Math.max(inc*10,target("life")):target("life")}
function annualSum(c){return (c.policies||[]).filter(active).reduce((a,p)=>a+annual(p),0)}
function tpl(k){return (S.profile.tpl||{})[k]||DEF_TPL[k]}
function fill(t,o){return t.replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m)}
function agentName(){return S.profile.agent||"您的保險顧問"}
function toast(m){const e=document.createElement("div");e.className="toast";e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),2200)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast("已複製，可直接貼到 LINE");return}catch(e){}
  try{const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();const ok=document.execCommand("copy");ta.remove();if(ok){toast("已複製，可直接貼到 LINE");return}}catch(e){}
  openText("請手動複製",t)}
function lineUrl(t){return "https://line.me/R/msg/text/?"+encodeURIComponent(t)}
function cById(id){return S.clients.find(c=>c.id===id)}
function idCheck(v){
  v=(v||"").toUpperCase().trim();if(!v)return "";
  if(/^[A-Z]{2}\d{8}$/.test(v))return true; // 舊式居留證
  if(!/^[A-Z][1289]\d{8}$/.test(v))return false;
  const L="ABCDEFGHJKLMNPQRSTUVXYWZIO",n=L.indexOf(v[0])+10;
  let sum=Math.floor(n/10)+(n%10)*9;for(let i=1;i<9;i++)sum+=+v[i]*(9-i);sum+=+v[9];return sum%10===0;
}
function maskId(v){return v&&v.length>=6?v.slice(0,3)+"****"+v.slice(-3):(v||"")}
const BANKS=["台灣銀行","土地銀行","合作金庫","第一銀行","華南銀行","彰化銀行","兆豐銀行","國泰世華","中國信託","台北富邦","玉山銀行","台新銀行","永豐銀行","元大銀行","凱基銀行","星展銀行","渣打銀行","聯邦銀行","遠東商銀","新光銀行","上海商銀","王道銀行","安泰銀行","將來銀行","LINE Bank","樂天銀行","中華郵政"];
const PAY_TYPES=["銀行轉帳","信用卡轉帳","其他"];
function parsePay(s){s=(s||"").trim();const m=/^(.*?)[（(](轉帳件?|卡扣件?)[）)]/.exec(s);
  if(m)return {type:/卡扣/.test(m[2])?"信用卡轉帳":"銀行轉帳",bank:m[1].trim(),other:""};
  if(/信用卡|卡扣/.test(s))return {type:"信用卡轉帳",bank:s.replace(/信用卡|卡扣件?|[（()）]/g,"").trim(),other:""};
  if(/轉帳/.test(s))return {type:"銀行轉帳",bank:s.replace(/銀行轉帳|轉帳件?|[（()）]/g,"").trim(),other:""};
  return {type:"其他",bank:"",other:s}}
function composePay(type,bank,other){bank=(bank||"").trim();if(type==="銀行轉帳")return (bank||"銀行")+"（轉帳件）";if(type==="信用卡轉帳")return (bank||"信用卡")+"（卡扣件）";return (other||"").trim()||"自繳件"}
function payFields(pm){const v=parsePay(pm);return `<label>扣款方式<select class="inp" name="payType">${PAY_TYPES.map(t=>`<option ${t===v.type?"selected":""}>${t}</option>`).join("")}</select></label>
  <label>銀行 / 發卡銀行<input class="inp" name="payBank" list="banklist" value="${esc(v.bank)}" placeholder="例：台新銀行"><datalist id="banklist">${BANKS.map(b=>`<option value="${b}">`).join("")}</datalist></label>
  <label>其他說明（選「其他」時）<input class="inp" name="payOther" value="${esc(v.other)}" placeholder="例：自繳件、業務收費"></label>`}
const REL_OPTS=["","戶長","配偶","子女","父母","兄弟姊妹","祖父母","孫子女","其他"];
const REL_ORDER={"戶長":0,"本人/戶長":0,"配偶":1,"子女":2,"父母":3,"祖父母":4,"兄弟姊妹":5,"孫子女":6,"其他":7};
function isHead(c){return c&&(c.relation==="戶長"||c.relation==="本人/戶長")}
function relName(c){return c.relation==="本人/戶長"?"戶長":(c.relation||"成員")}
function liveC(c){return M&&M.c&&c.id===M.c.id?M.c:c}
function famMembers(fam){if(!fam)return [];const arr=S.clients.filter(x=>x.family===fam).map(liveC);if(M&&M.c&&M.c.family===fam&&!arr.some(x=>x.id===M.c.id))arr.push(M.c);
  return arr.sort((a,b)=>((REL_ORDER[a.relation]??8)-(REL_ORDER[b.relation]??8))||((age(b.birthday)||0)-(age(a.birthday)||0)))}
function famHead(fam){return famMembers(fam).find(isHead)||null}
function avatar(c){const a=age(c.birthday);if(a!==""&&a<18)return "🧒";return c.gender==="女"?"👩":c.gender==="男"?"👨":"🙂"}
function rocDate(s){const d=pd(s);return d?(d.getFullYear()-1911)+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0"):""}
function rocBirth(s){const d=pd(s);return d?(d.getFullYear()-1911)+"."+(d.getMonth()+1)+"."+d.getDate():""}
const FREQ_SHORT={12:"年繳",6:"半年",3:"季繳",1:"月繳",0:"躉繳"};
function sumLabel(p){if(p.sumText)return p.sumText;const c=p.cov||{};const k=COV.find(x=>num(c[x.k])>0);return k?fmt(num(c[k.k]))+(k.u==="元/日"?"元":k.u.replace("/次","").replace("/月","")):""}
const CO_STYLE=[["國泰","#009a44"],["全球","#c8102e"],["新光","#e4002b"],["安聯","#003781"],["富邦","#0071bc"],["南山","#00857c"],["台灣","#ef7d00"],["台壽","#ef7d00"],["中國","#b5121b"],["中壽","#b5121b"],["三商","#e95513"],["遠雄","#1d4e9e"],["凱基","#00205b"],["元大","#1a3e8c"],["第一","#0091d5"],["友邦","#d31145"],["保誠","#ed1b2e"],["宏泰","#6d2077"],["法國巴黎","#00915a"],["安達","#000000"],["全美","#5c6670"],["新安東京","#d7000f"],["和泰","#d40000"],["明台","#0067b1"]];
function coShort(n){n=String(n||"").trim();const m=CO_STYLE.find(x=>n.startsWith(x[0]));if(m)return m[0].slice(0,2);return n.replace(/(人壽|產險|產物|保險|國際).*$/,"").slice(0,2)||"？"}
function coColor(n){n=String(n||"").trim();const m=CO_STYLE.find(x=>n.startsWith(x[0]));if(m)return m[1];let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%360;return n?`hsl(${h},45%,40%)`:"#9aa3ad"}
// 保險公司 LOGO（自用）：先比對開頭字，載入失敗或匯出 PDF 時自動退回色塊縮寫
const CO_LOGO=[["國泰",""],["新光","https://www.skl.com.tw/promotion/sklogo/logo04.svg"],["南山",""],["全球","https://www.transglobe.com.tw/img/logo-nav.png"],["三商","https://www.esunlife.com.tw/sites/Satellite?blobcol=urldata&blobkey=id&blobtable=MungoBlobs&blobwhere=1555089131093&ssbinary=true"],["玉山人壽","https://www.esunlife.com.tw/sites/Satellite?blobcol=urldata&blobkey=id&blobtable=MungoBlobs&blobwhere=1555089131093&ssbinary=true"],["富邦","https://www.fubon.com/life/_nuxt/logo-new.CLj3jegi.svg"],["保誠","https://www.pcalife.com.tw/content/dam/prudential-aem-lbu/pcalt/zh_TW/site/logo-taiwan.png"],["台灣","https://www.taiwanlife.com/assets/images/logo.png"],["台壽","https://www.taiwanlife.com/assets/images/logo.png"],["遠雄","https://www.fglife.com.tw/images/header/logo.svg"],["安聯","https://www.allianz.com.tw/content/dam/onemarketing/aztw/allianzcomtw/zh_tw/home/allianz-logo-zh-tw.svg"],["凱基","https://www.kgilife.com.tw/zh-tw/-/media/images/kgil/logo/kgi_logo_web_0914.svg"],["宏泰","https://www.hontai.com.tw/18pages/styles/images/logo.png"],["友邦","https://www.aia.com.tw/content/dam/tw-wise/zh-tw/common/icons/aia-logo-red.svg"]];
function coLogo(n){n=String(n||"").trim();const m=CO_LOGO.find(x=>n.startsWith(x[0]));return m?m[1]:""}
function coBadgeTxt(n,sz){sz=sz||22;return `<span class="cob" style="background:${coColor(n)};width:${sz}px;height:${sz}px;font-size:${Math.round(sz*0.42)}px" title="${esc(n||"")}">${esc(coShort(n))}</span>`}
function coBadge(n,sz){sz=sz||22;const u=coLogo(n);if(!u)return coBadgeTxt(n,sz);const h=Math.max(14,Math.round(sz*1.05));
  return `<span class="col${/^https?:/.test(u)?" rmt":""}" title="${esc(n||"")}"><img src="${esc(u)}" alt="${esc(n||"")}" style="height:${h}px;max-width:${h*5}px" referrerpolicy="no-referrer" loading="lazy" onerror="this.parentNode.classList.add('err')">${coBadgeTxt(n,sz)}</span>`}
function coName(n){return `<span class="con">${coBadge(n)}<span class="cnm">${esc(n||"未填公司")}</span></span>`}
function polCo(p){const c=String(p.company||"").trim(),n=String(p.product||"").trim();const m=n.match(/^(.{2,6}?)(人壽|產物|產險)/);if(m){const nm=m[1]+m[2];if(!c||!c.startsWith(m[1].slice(0,2)))return nm}return c||"未填公司"}
function byCompany(ps){const m={},order=[];ps.forEach(p=>{const k=polCo(p);if(!m[k]){m[k]=[];order.push(k)}m[k].push(p)});return order.map(k=>({co:k,items:m[k]}))}
function looksRider(n){n=String(n||"");return /附約|附加條款|豁免/.test(n)||/_\)\s*$/.test(n)}
function polCode(n){const m=String(n||"").match(/\(([A-Za-z0-9][A-Za-z0-9\-_]*)\)\s*$/);return m?m[1].toUpperCase():""}
function polKey(p){return (polCode(p.product)||stripCode(p.product||"").replace(/\s+/g,""))+"|"+(p.start||"")}
function mainsOf(g){return g.items.filter(x=>!x.rider)}
function policyGroups(ps){const g=[],map={};ps.forEach(p=>{const k=(p.policyNo||"").trim()||("_"+p.id);if(!map[k]){map[k]={no:(p.policyNo||"").trim(),items:[]};g.push(map[k])}map[k].items.push(p)});
  g.forEach(x=>x.items.sort((a,b)=>(!!a.rider-!!b.rider)||(a.start||"").localeCompare(b.start||"")));return g}
function sheetHtml(c,ps,opts){opts=opts||{};
  if(!ps.length)return "";
  return policyGroups(ps).map(g=>{const f=g.items.find(x=>!x.rider)||g.items[0];
   return `<div class="psheet"><div class="phead"><span class="no"><small>保單號碼</small>${esc(g.no||"（未填）")}</span><span class="hd"><small>要保人</small><b>${esc(f.holder||c.name||"")}</b></span>${opts.check||opts.report?"":`<span class="pco pmedit" data-act="editCo" data-pid="${f.id}" title="點一下修改保險公司">${coBadge(polCo(f),20)}<span>${esc(polCo(f))}</span><span style="color:#0f7c8a">✎</span></span>`}${opts.check||opts.report?`<span class="pm">${esc(f.payMethod||"")}</span>`:`<span class="pm pmedit" data-act="editPay" data-pid="${f.id}" title="點一下修改扣款方式">${esc(f.payMethod||"未填扣款方式")} <span style="color:#0f7c8a">✎</span></span>`}</div>
   ${mainsOf(g).length>1&&g.no?`<div class="pwarn">⚠ 這張保單有 ${mainsOf(g).length} 個主約（${mainsOf(g).map(x=>esc(polCode(x.product)||stripCode(x.product))).join("、")}），一張保單只能有一個主約。請點該列修改保單號碼，或改成附約；也可以用原始 PDF 重新匯入並勾選「以檔案為準」。</div>`:""}
   <div class="pwrap"><table class="ptbl"><colgroup>${opts.check?'<col style="width:34px">':""}<col style="width:30%"><col style="width:8%"><col style="width:7%"><col style="width:10%"><col style="width:8%"><col style="width:10%"><col style="width:7%"><col></colgroup><thead><tr>${opts.check?"<th></th>":""}<th style="text-align:left">商品</th><th>繳費年期</th><th>對象</th><th>投保日期</th><th>保額</th><th>下期保費</th><th>繳別</th><th>受益人</th></tr></thead><tbody>
   ${g.items.map(p=>`<tr class="${p.rider?"":"main"} ${opts.check?"":"click"} ${active(p)?"":"off"}" ${opts.check?"":`data-act="editPol" data-pid="${p.id}"`}>
     ${opts.check?`<td><input type="checkbox" class="scanchk" data-i="${p._i}" checked></td>`:""}
     <td class="nm"><span class="rd">${p.rider?"○":"●"}</span>${esc(p.product||"(未命名)")}${!opts.check&&(()=>{const pr=matchProduct(p);return pr&&pr.status==="已核對"})()?` <span title="已套用商品庫給付規則" style="font-size:11px">📚</span>`:""}${opts.check?`<div><select class="inp scantype" data-i="${p._i}" style="padding:2px 6px;font-size:12px;width:auto;margin-top:4px">${PTYPES.map(t=>`<option ${t===p.type?"selected":""}>${t}</option>`).join("")}</select></div>`:(active(p)?"":` <span class="tag r">${esc(p.status)}</span>`)}</td>
     <td class="g">${num(p.payYears)?(p.payTo==="歲"?"至"+num(p.payYears)+"歲":String(num(p.payYears)).padStart(2,"0")+"年"):(fq(p)===0?"--":"")}</td><td class="g">${esc(p.target||"本人")}</td><td class="g">${esc(rocDate(p.start))}</td>
     <td class="g">${esc(sumLabel(p))}</td><td class="g">${p.premium!==""&&p.premium!=null?fmt(num(p.premium))+(isUSD(p)?"美元":"元"):""}</td><td class="g">${esc(FREQ_SHORT[fq(p)]||"")}</td><td class="bf">${esc(p.beneficiary||"")}</td></tr>`).join("")}
   </tbody></table></div></div>`}).join("");
}
function lastContactDays(c){const d=pd(c.lastContact);return d?daysBetween(d,today()):9999}
