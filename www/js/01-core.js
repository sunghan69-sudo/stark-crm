/* 史塔克CRM｜常數、狀態、共用工具
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";
/* ========== 常數 ========== */
const VIEWS=[
  {id:"dashboard",ic:"▦",n:"總覽",s:"總覽"},
  {id:"circulars",ic:"📄",n:"公文專區",s:"公文"},
  {id:"clients",ic:"👥",n:"客戶保單資訊",s:"客戶保單"},
  {id:"cars",ic:"🚗",n:"車險管理專區",s:"車險"},
  {id:"reminders",ic:"🔔",n:"保單提醒",s:"提醒",more:1},
  {id:"claims",ic:"🧮",n:"怎麼賠",s:"理賠",more:1},
  {id:"fincalc",ic:"🧾",n:"財務試算",s:"試算",more:1},
  {id:"ecard",ic:"🪪",n:"名片",s:"名片",more:1},
  {id:"marketing",ic:"📣",n:"熱賣商品投資型標的",s:"熱賣標的"},
  {id:"compare",ic:"⚖",n:"熱門商品比較專區",s:"商品比較"},
  {id:"invrep",ic:"💹",n:"投資型績效報表",s:"績效報表"},
  {id:"products",ic:"📚",n:"商品庫",s:"商品庫",more:1},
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
const CO_LOGO=[["國泰","logos/cathay.png"],["新光","https://www.skl.com.tw/promotion/sklogo/logo04.svg"],["南山","logos/nanshan.png"],["全球","https://www.transglobe.com.tw/img/logo-nav.png"],["三商","logos/esun.png"],["玉山人壽","logos/esun.png"],["富邦","https://www.fubon.com/life/_nuxt/logo-new.CLj3jegi.svg"],["保誠","https://www.pcalife.com.tw/content/dam/prudential-aem-lbu/pcalt/zh_TW/site/logo-taiwan.png"],["台灣","https://www.taiwanlife.com/assets/images/logo.png"],["台壽","https://www.taiwanlife.com/assets/images/logo.png"],["遠雄","https://www.fglife.com.tw/images/header/logo.svg"],["安聯","https://www.allianz.com.tw/content/dam/onemarketing/aztw/allianzcomtw/zh_tw/home/allianz-logo-zh-tw.svg"],["凱基","https://www.kgilife.com.tw/zh-tw/-/media/images/kgil/logo/kgi_logo_web_0914.svg"],["宏泰","https://www.hontai.com.tw/18pages/styles/images/logo.png"],["元大","logos/yuanta.png"],["友邦","https://www.aia.com.tw/content/dam/tw-wise/zh-tw/common/icons/aia-logo-red.svg"]];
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

/* ========== 線條圖示（選單、總覽數字卡用；和產物保險業務管理系統同一套） ========== */
const SVGI={scale:'<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
  car:'<path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M5 12h14"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11v6M8 15h2M12 15h2"/>',
  card:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16c.6-1.6 1.9-2.5 3.5-2.5s2.9.9 3.5 2.5M14.5 10h4M14.5 13.5h3"/>',
  mega:'<path d="M3 10v4h3l6 4V6L6 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  trend:'<path d="M3 20h18"/><path d="m4 15 5-5 4 3 7-7"/><path d="M15 6h5v5"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  gear:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  shield:'<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  policy:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="m9.5 14 2 2 3.5-3.5"/>',
  logout:'<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/>',
  cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>'
};
const NAVIC={dashboard:"home",circulars:"doc",clients:"users",cars:"car",reminders:"bell",claims:"calc",fincalc:"cash",ecard:"card",marketing:"mega",compare:"scale",invrep:"trend",products:"book",setup:"gear",admin:"shield"};
function svgIc(n){return SVGI[n]?`<svg class="svi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVGI[n]}</svg>`:""}
