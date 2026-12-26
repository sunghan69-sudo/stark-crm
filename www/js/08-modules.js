/* 史塔克CRM｜常用建議書、行銷專區、投資型報表、操作影片、小彈窗、匯出
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";

/* ========== 常用建議書（各保險公司試算表／建議書，資料檔 proposals/proposals.json） ========== */
const PROP_BASE="https://sunghan69-sudo.github.io/stark-crm/proposals/";
async function loadProps(force){if(!force&&Date.now()-propsAt<10*60*1000)return;propsAt=Date.now();
  try{const r=await fetch(PROP_BASE+"proposals.json?t="+Math.floor(Date.now()/600000),{cache:"no-store"});if(!r.ok)return;const j=await r.json();PROPS=j;try{localStorage.setItem("stark-props",JSON.stringify(j))}catch(e){}if(S.view==="proposals"&&!M)render()}catch(e){}}
function propFileName(x){const ext=(x.file.match(/\.\w+$/)||[".xls"])[0];return `${x.co}_${x.title}${x.code&&!/・/.test(x.code)?"("+x.code+")":""}_${x.kind||"建議書"}_${(x.date||"").replace(/-/g,"")}${ext}`.replace(/[\\/:*?"<>|（）]/g,m=>m==="（"?"(":m==="）"?")":"")}
function vProps(){loadProps();const items=(PROPS&&PROPS.items)||[];
  const head=`<div class="top"><div><h1>常用建議書</h1><div class="sub">各保險公司常用試算表／建議書，依公司分類，點「下載」即可用 Excel 開啟${PROPS&&PROPS.updated?"｜更新 "+esc(PROPS.updated):""}</div></div></div>`;
  if(!items.length)return head+`<div class="card empty"><b>${PROPS?"目前還沒有建議書":"載入中…"}</b>${PROPS?"把試算表或建議書檔案傳給管理者即可上架":"正在讀取建議書清單"}</div>`;
  const cos=[...new Set(items.map(x=>x.co))].sort((a,b)=>a.localeCompare(b,"zh-Hant-TW-u-co-stroke"));
  if(propCo&&!cos.includes(propCo))propCo="";
  const chips=`<div class="row" style="flex-wrap:wrap;gap:6px"><button class="chip ${!propCo?"on":""}" data-act="propCo" data-v="">全部（${items.length}）</button>${cos.map(c=>`<button class="chip ${propCo===c?"on":""}" data-act="propCo" data-v="${esc(c)}">${coBadge(c,16)} ${esc(c)}（${items.filter(x=>x.co===c).length}）</button>`).join("")}</div>`;
  const card=x=>`<div class="card prop" data-s="${esc([x.co,x.title,x.code,x.cat,x.ver,x.desc,(x.tags||[]).join(" ")].join(" ").toLowerCase())}" style="margin:0">
    <div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"><div style="font-weight:700;font-size:16px">${esc(x.title)}</div>
    <div class="sub" style="margin-top:2px">${x.code?`<span class="mono">${esc(x.code)}</span>｜`:""}${esc(x.kind||"建議書")}${x.cur?"｜"+esc(x.cur):""}${x.cat?"｜"+esc(x.cat):""}</div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${x.calc?`<button class="btn p sm" data-act="propCalc" data-id="${esc(x.id)}">🧮 線上試算</button>`:""}<a class="btn sm" href="${PROP_BASE+x.file}" download="${esc(propFileName(x))}" target="_blank" rel="noopener">⬇ 下載 Excel</a></div></div>
    ${x.desc?`<div style="margin-top:8px;font-size:14px;line-height:1.6">${esc(x.desc)}</div>`:""}
    <div class="row" style="margin-top:8px;flex-wrap:wrap;gap:4px">${(x.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>
    <div class="sub" style="margin-top:8px">版本日 ${esc(x.date||"—")}${x.ver?"｜"+esc(x.ver):""}${x.size?"｜"+esc(x.size):""}${x.note?`｜<span style="color:#b5651d">⚠ ${esc(x.note)}</span>`:""}</div></div>`;
  const groups=cos.filter(c=>!propCo||c===propCo).map(c=>{const list=items.filter(x=>x.co===c).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    return `<section class="propgrp" style="margin-top:18px"><h3 class="row" style="gap:8px;margin:0 0 10px">${coBadge(c,26)} ${esc(c)} <span class="sub" style="font-weight:400">${list.length} 份</span></h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px">${list.map(card).join("")}</div></section>`}).join("");
  return head+`<div class="card"><input class="inp search" id="propQ" placeholder="搜尋商品名稱、代碼、險種…">${chips}</div>${groups}<div class="card empty" id="propNone" style="display:none;margin-top:14px">找不到符合的建議書</div>
  <div class="sub" style="margin-top:16px">※ 試算結果僅供參考，實際內容以各公司最新版本、條款及核保結果為準。檔案若顯示唯讀或需啟用巨集，請在 Excel 選「啟用內容」。</div>`}
function filterProps(){const el=document.getElementById("propQ");if(!el)return;const q=el.value.trim().toLowerCase();let n=0;
  document.querySelectorAll(".card.prop").forEach(c=>{const ok=!q||q.split(/\s+/).every(w=>c.dataset.s.includes(w));c.style.display=ok?"":"none";if(ok)n++});
  document.querySelectorAll(".propgrp").forEach(g=>{g.style.display=[...g.querySelectorAll(".card.prop")].some(c=>c.style.display!=="none")?"":"none"});
  const none=document.getElementById("propNone");if(none)none.style.display=n?"none":""}

/* ========== 行銷專區（投資型連結標的週報，資料檔 mkt/marketing.json 每週更新） ========== */
const MKTG_URL="https://sunghan69-sudo.github.io/stark-crm/mkt/marketing.json";
async function loadMktg(force){if(!force&&Date.now()-mktgAt<10*60*1000)return;mktgAt=Date.now();
  try{const r=await fetch(MKTG_URL+"?t="+Math.floor(Date.now()/600000),{cache:"no-store"});if(!r.ok)return;const j=await r.json();MKTG=j;try{localStorage.setItem("stark-mktg",JSON.stringify(j))}catch(e){}if(S.view==="marketing"&&!M)render()}catch(e){}}
function mktgTable(rep,list,usd){const amt=mktgAmt;const has=k=>list.some(x=>x[k]!=null&&x[k]!=="");
  const pc=v=>v==null||v===""?"—":`<span class="${v>0?"mup":v<0?"mdn":""}">${v>0?"+":""}${(+v).toFixed(2)}%</span>`;
  const covOf=x=>(x.y1!=null&&x.y1!==""&&x.rate)?x.y1/(x.rate*12):null;
  const covCell=x=>{const c=covOf(x);if(c==null)return `<span class="sub" title="近一年報酬資料不足，無法計算">—</span>`;const cls=c>=1?"covg":c>=0?"covy":"covr";const lab=c>=1?"配息大致由報酬支應":c>=0?"配息部分來自本金":"淨值下跌、配息多為本金";return `<span class="covb ${cls}" title="近一年總報酬 ${x.y1>0?"+":""}${(+x.y1).toFixed(2)}% ÷ 年化配息率 ${(x.rate*12).toFixed(1)}%（月配×12）｜${lab}">${c.toFixed(1)}×</span>`};
  const navL=(list[0]&&list[0].navLabel)||"最新淨值";
  return `<div style="overflow-x:auto"><table class="tbl mktg"><thead><tr><th>#</th><th>連結標的</th><th>代碼</th>${has("rr")?"<th>RR</th>":""}<th class="r">${esc(navL)}</th>${has("navDate")?'<th class="hide-m">淨值日期</th>':""}<th class="hide-m">配息基準日</th>${has("div")?'<th class="r hide-m">每單位配息</th>':""}<th class="r">月配息率</th><th class="r" title="近一年總報酬 ÷ 年化配息率（月配息率×12）。≥1×＝配息大致由報酬支應；0〜1×＝部分來自本金；<0×＝淨值下跌、配息多為本金">配息覆蓋率</th>${has("ytd")?'<th class="r hide-m">今年以來</th>':""}${has("m3")?'<th class="r hide-m">近三月</th>':""}<th class="r">預估單位數</th><th class="r">預估每月配息</th></tr></thead><tbody>${list.map((x,i)=>{const units=usd?amt/rep.usd/x.nav:amt/x.nav;const pay=amt*x.rate/100;
  return `<tr><td>${i+1}</td><td><b>${esc(x.name)}</b>${x.type?`<span class="tag" style="margin-left:6px">${esc(x.type)}</span>`:""}${x.flag?`<div class="sub" style="color:#b5651d">† ${esc(x.flag)}</div>`:""}</td><td class="mono">${esc(x.code)}</td>${has("rr")?`<td>${x.rr?`<span class="tag ${/RR[45]/.test(x.rr)?"o":"g"}">${esc(x.rr)}</span>`:"—"}</td>`:""}<td class="r">${x.nav}</td>${has("navDate")?`<td class="hide-m">${esc(x.navDate||"")}</td>`:""}<td class="hide-m">${esc(x.divDate)}</td>${has("div")?`<td class="r hide-m">${x.div??"—"}</td>`:""}<td class="r"><b style="color:#0f7c8a">${x.rate.toFixed(2)}%${x.flag?"†":""}</b></td><td class="r">${covCell(x)}</td>${has("ytd")?`<td class="r hide-m">${pc(x.ytd)}</td>`:""}${has("m3")?`<td class="r hide-m">${pc(x.m3)}</td>`:""}<td class="r">${fmt(Math.round(units))}</td><td class="r"><b>${fmt(Math.round(pay))}</b> 元</td></tr>`}).join("")}</tbody></table></div>`}
function vMkt(){loadMktg();const reps=(MKTG&&MKTG.reports)||[];
  if(!reps.length)return `<div class="top"><h1>熱賣商品投資型標的</h1></div><div class="card empty"><b>載入中…</b>正在讀取最新的標的報告</div>`;
  const rep=reps.find(r=>r.id===mktgRep)||reps[0];const amtW=Math.round(mktgAmt/10000);
  return `<div class="top"><div><h1>熱賣商品投資型標的</h1><div class="sub">投資型商品連結標的週報｜資料每週更新，本報告日期 ${esc(rep.date)}</div></div></div>
  ${reps.length>1?`<div class="tabs">${reps.map(r=>`<button class="tab ${r.id===rep.id?"on":""}" data-act="mktgRep" data-id="${r.id}">${esc(r.company)} ${esc(r.product)}</button>`).join("")}</div>`:""}
  <div class="banner" style="background:#fff7ec;border-color:#f3d6ad;color:#8a5a14">🔒 內部研究資料・僅供內部參考，請勿外傳、轉載或直接提供給客戶。配息可能含本金，預估數字未扣保單費用。</div>
  <div class="card"><div class="row" style="align-items:flex-start;gap:16px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><div class="sub">${esc(rep.company)}</div><h2 style="margin:2px 0">${esc(rep.product)}（${esc(rep.code)}）</h2><div>${esc(rep.title)}</div>
    <div class="sub" style="margin-top:6px">報告日期 ${esc(rep.date)}｜資料日期 ${esc(rep.dataDate)}｜美元匯率 ${rep.usd}（臺銀即期賣出）</div></div>
    <label style="min-width:200px"><span class="sub">試算投資金額（萬元新臺幣）</span><input class="inp" id="mktgAmt" type="number" min="1" step="1" value="${amtW}"></label></div>
    <div class="hint" style="margin-top:8px">篩選規則：${esc(rep.rule)}</div>
    <div class="hint" style="margin-top:6px">配息覆蓋率＝近一年總報酬 ÷ 年化配息率（月配息率×12），用來觀察配息是「賺來的」還是「配本金」：<span class="covb covg">≥1×</span> 配息大致由報酬支應　<span class="covb covy">0〜1×</span> 部分來自本金　<span class="covb covr">&lt;0×</span> 淨值下跌、配息多為本金（數字僅供觀察，不影響現行排名）。</div></div>
  <div class="card"><h2>🇹🇼 台幣計價標的・月配息率前 ${rep.twd.length}</h2>${mktgTable(rep,rep.twd,false)}</div>
  <div class="card"><h2>🇺🇸 美金計價標的・月配息率前 ${rep.usdList.length}</h2>${mktgTable(rep,rep.usdList,true)}</div>
  <div class="card"><h2>重點摘要</h2><ul style="margin:0;padding-left:20px;line-height:1.9">${(rep.summary||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
    <div class="hint" style="margin-top:10px">${rep.rateNote?esc(rep.rateNote)+"。":""}預估單位數：台幣＝金額÷淨值；美金＝(金額÷匯率)÷淨值。預估每月配息＝金額×月配息率（未扣任何保單費用）。${rep.note?esc(String(rep.note).replace(/。$/,""))+"。":""}資料來源：${esc(rep.source)}。本資料不構成投資建議，實際依申購日淨值與匯率為準。</div></div>`}

/* ========== 熱門商品比較專區（資料檔 mkt/compare.json，圖卡放 mkt/compare/；新增一組比較只要加資料，不用改程式） ========== */
async function loadCmp(){if(Date.now()-cmpAt<10*60*1000)return;cmpAt=Date.now();
  try{const r=await fetch(POS_URL+"compare.json?t="+Math.floor(Date.now()/600000),{cache:"no-store"});if(!r.ok)throw 0;const j=await r.json();const ch=JSON.stringify(j)!==JSON.stringify(CMP);CMP=j;try{localStorage.setItem("stark-cmp",JSON.stringify(j))}catch(e){}if(ch&&S.view==="compare"&&!M)render()}
  catch(e){cmpAt=0;const b=document.getElementById("cmpWait");if(b)b.innerHTML="<b>讀取失敗</b>請確認網路後重新整理"}}
function cmpShown(x){const h=cmpHide[x.id]||[];return x.cols.map((c,i)=>i).filter(i=>!h.includes(i))}
function cmpToggle(id,i){const x=((CMP&&CMP.items)||[]).find(v=>v.id===id);if(!x)return;const h=cmpHide[id]||[];
  if(h.includes(i))cmpHide[id]=h.filter(v=>v!==i);else{if(cmpShown(x).length<=2){toast("至少留兩個商品才能比較");return}cmpHide[id]=h.concat(i)}
  const w=document.querySelector(".cmpw"),l=w?w.scrollLeft:0;render();const w2=document.querySelector(".cmpw");if(w2)w2.scrollLeft=l}
function cmpRow(r,on){const ns=on.map(i=>r.cells[i].n).filter(n=>n!=null);const mx=r.best&&ns.length?Math.max(...ns):null;const all=ns.length===on.length&&ns.every(n=>n===mx);
  return `<tr class="${r.key?"key":""}"><th scope="row">${esc(r.k)}${r.u?` <small>${esc(r.u)}</small>`:""}</th>${on.map(i=>{const c=r.cells[i];return `<td class="${c.warn?"warn":""}"><span class="${mx!=null&&!all&&c.n===mx?"best":""}">${esc(c.t)}</span>${c.s?`<small>${esc(c.s)}</small>`:""}</td>`}).join("")}</tr>`}
function vCompare(){loadCmp();const items=(CMP&&CMP.items)||[];
  const top=`<div class="top"><div><h1>熱門商品比較專區</h1>${CMP?`<div class="sub">最近更新 ${esc(CMP.updated||"")}・共 ${items.length} 組</div>`:""}</div></div>`;
  if(!items.length)return top+`<div class="card empty" id="cmpWait"><b>載入中…</b>正在讀取比較資料</div>`;
  const x=items.find(v=>v.id===cmpId)||items[0],on=cmpShown(x);
  const img=g=>{const u=POS_URL+"compare/"+g.f;return `<figure class="cmpi"><a href="${esc(u)}" target="_blank" rel="noopener" data-act="posView" data-src="${esc(u)}"><img src="${esc(u)}" alt="${esc(x.name+" "+g.n)}" loading="lazy" width="1080" height="1350"></a><figcaption><span>${esc(g.n)}${g.inner?`<span class="tag o" style="margin-left:6px">內部／一對一</span>`:""}</span><a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener" download="${esc(x.name+"_"+g.n.replace(/\//g,"-"))}.png">⬇ 下載</a></figcaption></figure>`};
  return top+`<div class="chips cmpt">${items.map(v=>`<button class="chip ${v.id===x.id?"on":""}" data-act="cmpTab" data-id="${esc(v.id)}">${esc(v.name)}</button>`).join("")}</div>
  ${x.inner?`<div class="banner">🔒 這張對照表供一對一說明與內部教育使用，請勿公開張貼。</div>`:""}
  <div class="card"><h2 style="margin:0">${esc(x.title)}</h2><div class="sub" style="margin-top:4px">${esc(x.basis)}｜資料來源 ${esc(x.source)}｜整理日期 ${esc(x.date)}</div>
    ${x.faq?`<div class="cmpq">${x.faq.map((f,i)=>`<div><h3><i>${i+1}</i>${esc(f.q)}</h3><b>${esc(f.a)}</b><p>${esc(f.d)}</p></div>`).join("")}</div>`:`<div class="chips" aria-label="選擇要比較的商品">${x.cols.map((c,i)=>`<button class="chip ${on.includes(i)?"on":""}" aria-pressed="${on.includes(i)}" data-act="cmpCol" data-id="${esc(x.id)}" data-i="${i}">${on.includes(i)?"✓ ":""}${esc(c.co.replace(/人壽$|產物$/,""))} ${esc(c.n)}</button>`).join("")}</div>
    <div class="cmpw"><table class="cmp"><thead><tr><th></th>${on.map(i=>{const c=x.cols[i];return `<th scope="col"><small>${esc(c.co)}</small><b>${esc(c.n)}</b>${c.p?`<small>${esc(c.p)}</small>`:""}</th>`}).join("")}</tr></thead><tbody>${x.rows.map(r=>cmpRow(r,on)).join("")}</tbody></table></div>`}
    ${x.rows.some(r=>r.best)?`<div class="hint" style="margin-top:8px"><span class="cmpk"></span>綠底＝目前勾選的商品中該項最高</div>`:""}
    ${x.point?`<div class="cmpp">${esc(x.point)}</div>`:""}
    <ul class="hint cmpn">${(x.notes||[]).map(t=>`<li>${esc(t)}</li>`).join("")}<li>僅供參考，非商品招攬，實際以各公司保單條款及核保規定為準。</li></ul></div>
  <div class="card" style="margin-top:14px"><h2 style="margin:0 0 12px">圖卡</h2><div class="cmpg">${(x.images||[]).map(img).join("")}</div></div>`}

/* ========== 投資型客戶報表（僅管理員可見；客戶資料存在自己帳號 users/{uid}/items/invReport，不放進公開的程式碼） ========== */
function canInv(){return S.mode!=="cloud"||!!S.isAdmin}
let invQ="",invClearArm=0;
function invN(n,usd){if(n==null||n===""||isNaN(+n))return"—";return (+n).toLocaleString("en-US",{minimumFractionDigits:usd?2:0,maximumFractionDigits:usd?2:0})}
function invU(n){return n==null||isNaN(+n)?"—":(+n).toLocaleString("en-US",{minimumFractionDigits:4,maximumFractionDigits:4})}
function invP(v){if(v==null||isNaN(+v))return"—";const x=+v*100;return `<span class="${x>0?"mup":x<0?"mdn":""}">${x>0?"+":""}${x.toFixed(2)}%</span>`}
/* 報表的姓名、ID 是遮罩過的（例：王*明／A123****45），用身分證前 4 碼＋後 2 碼比對 CRM 客戶，比不到再用姓名頭尾字 */
function invMatch(cu){const m=String(cu.id||"").toUpperCase().match(/^([A-Z]\d{1,3})\*+(\d{2,4})$/);
  let hit=m?S.clients.filter(c=>{const id=String(c.idNo||"").toUpperCase().replace(/\s/g,"");return id.length===10&&id.startsWith(m[1])&&id.endsWith(m[2])}):[];
  if(!hit.length){const nm=String(cu.name||"");if(nm.length>=2){const byNm=S.clients.filter(c=>{const n=String(c.name||"").trim();return n.length===nm.length&&n[0]===nm[0]&&n[n.length-1]===nm[nm.length-1]});if(byNm.length===1)hit=byNm}}
  const ex=S.invExclude||[];return hit.filter(c=>!ex.includes(String(cu.id)+"|"+c.id))}
/* 多家公司（安聯＋凱基…）：每張保單帶 co；舊資料沒有 co 的用報表的 company */
function invCo(p,R){return String(p.co||(R&&R.company)||"")}
/* 報表依公司分區：區塊上方放公司 LOGO（用 01-core 的 CO_LOGO 對照表，圖載不到時退回文字） */
function invCoHead(co,R,n){const lg=coLogo(co);const v=(R&&R.cos&&R.cos[co])||{};
  return `<div class="invco"><div class="lg">${lg?`<img src="${esc(lg)}" alt="${esc(co)}" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc(co)}'}))">`:`<b>${esc(co||"其他")}</b>`}</div><div class="tx"><b>${esc(co||"其他")}</b><span>${v.date?"資料日期 "+esc(v.date)+"・":""}${n} 位客戶${v.source?"・來源 "+esc(v.source):""}</span></div></div>`}
function invCoTag(p,R){const c=invCo(p,R);return c?`<span class="tag" style="background:#eef3fb;color:#16324F">${esc(c.replace(/人壽$/,""))}</span>`:""}
/* 匯入時依公司合併：新檔只取代同一家公司的資料，其他公司的保單保留 */
function invMerge(old,j){const co=String(j.company||"");(j.customers||[]).forEach(cu=>(cu.policies||[]).forEach(p=>{p.co=p.co||co}));
  if(!old||!Array.isArray(old.customers)||!co)return Object.assign(j,{cos:{[co]:{date:j.date||"",source:j.source||"",n:(j.customers||[]).length}}});
  const oco=String(old.company||"");const cos=Object.assign({},old.cos||(oco&&!String(oco).includes("、")?{[oco]:{date:old.date||"",source:old.source||"",n:(old.customers||[]).length}}:{}));
  const keep=[];(old.customers||[]).forEach(cu=>{const ps=(cu.policies||[]).map(p=>Object.assign({},p,{co:p.co||oco})).filter(p=>p.co!==co);if(ps.length)keep.push(Object.assign({},cu,{policies:ps}))});
  (j.customers||[]).forEach(cu=>{const ex=keep.find(k=>String(k.id)===String(cu.id)&&String(k.name)===String(cu.name));if(ex)ex.policies=ex.policies.concat(cu.policies||[]);else keep.push(cu)});
  cos[co]={date:j.date||"",source:j.source||"",n:(j.customers||[]).length};const names=Object.keys(cos);
  const dates=names.map(k=>cos[k].date).filter(Boolean).sort();
  return Object.assign({},old,j,{customers:keep,cos,company:names.join("、"),source:names.map(k=>cos[k].source).filter(Boolean).join("、"),date:dates[dates.length-1]||j.date||"",
    names:Object.assign({},old.names||{},j.names||{}),months:[...new Set([...(old.months||[]),...(j.months||[])])].sort()})}
function invPolicy(p,R){const usd=p.ccy==="美金";const nm=c=>(R.names&&R.names[c])||c;const months=R.months||[];
  const prem=p.prem||[],funds=p.funds||[],dist=p.dist||[];
  const invTot=prem.reduce((s,x)=>s+(+x.amt||0),0);const valTot=funds.reduce((s,x)=>s+(+x.val||0),0),costTot=funds.reduce((s,x)=>s+(+x.cost||0),0);
  const codes=[...funds.map(f=>f.code)];dist.forEach(d=>{if(d.date&&!codes.includes(d.code))codes.push(d.code)});const early=dist.filter(d=>!d.date&&d.st==="已完成").reduce((s,d)=>s+(+d.amtP||0),0);
  const cellAmt=(c,m)=>dist.filter(d=>d.code===c&&String(d.date).slice(0,6)===m&&d.st==="已完成").reduce((s,d)=>s+(+d.amtP||0),0);
  const pend=dist.filter(d=>d.st==="處理中");const real=dist.filter(d=>d.st!=="不處理");
  const mTot=months.map(m=>codes.reduce((s,c)=>s+cellAmt(c,m),0));const allTot=mTot.reduce((a,b)=>a+b,0),distAll=allTot+early;
  return `<div class="card" style="margin:10px 0;box-shadow:none;border:1px solid var(--line)">
  <div class="row" style="flex-wrap:wrap;gap:8px;align-items:baseline">${coLogo(invCo(p,R))?`<img src="${esc(coLogo(invCo(p,R)))}" alt="" style="height:18px;max-width:80px;object-fit:contain" onerror="this.remove()">`:""}<b class="mono">${esc(p.no)}</b>${invCoTag(p,R)}<span>${esc(p.product)}</span><span class="tag">${esc(p.ccy)}</span><span class="sub">被保險人 ${esc(p.insured)}｜生效日 ${esc(p.eff)}</span></div>
  <div class="row" style="flex-wrap:wrap;gap:18px;margin:10px 0 4px">
    <div><div class="sub">投入金額</div><b style="font-size:18px">${invN(invTot,usd)}</b></div>
    <div><div class="sub">持有成本</div><b style="font-size:18px">${funds.length?invN(costTot,usd):"—"}</b></div>
    <div><div class="sub">目前價值</div><b style="font-size:18px">${funds.length?invN(valTot,usd):"—"}</b></div>
    <div><div class="sub">報酬率</div><b style="font-size:18px">${funds.length&&costTot?invP(valTot/costTot-1):"—"}</b></div>
    <div><div class="sub">累計已領配息</div><b style="font-size:18px;color:#0f7c8a">${invN(distAll,usd)}</b></div>${+p.wd?`<div><div class="sub">累計部分提領</div><b style="font-size:18px">${invN(p.wd,usd)}</b></div>`:""}</div>
  <h3 style="margin:14px 0 6px;font-size:14px">① 投入金額</h3>
  <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>投入日</th><th>類別</th><th>狀態</th><th>投入標的</th><th class="r">金額（${esc(p.ccy)}）</th></tr></thead><tbody>
  ${prem.map(x=>`<tr><td>${esc(x.date||"—")}</td><td>${esc(x.typ)}</td><td>${esc(x.st)}</td><td class="sub">${esc(nm(x.code))}</td><td class="r">${invN(x.amt,usd)}</td></tr>`).join("")||`<tr><td colspan="5" class="sub">無</td></tr>`}
  <tr><td colspan="4" class="r"><b>投入合計</b></td><td class="r"><b>${invN(invTot,usd)}</b></td></tr></tbody></table></div>
  <h3 style="margin:14px 0 6px;font-size:14px">② 目前標的、投資比例與單位數</h3>
  ${funds.length?`<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>投資標的</th><th>幣別</th><th class="r">持有成本</th><th class="r">目前價值</th><th class="r">投資比例</th><th class="r">原本單位數</th><th class="r">目前單位數</th><th class="r hide-m">配息增加</th><th class="r">報酬率</th></tr></thead><tbody>
  ${funds.map(f=>`<tr><td><b>${esc(nm(f.code))}</b><div class="sub mono">${esc(f.code)}</div></td><td>${esc(f.ccy)}</td><td class="r">${invN(f.cost,usd)}</td><td class="r">${invN(f.val,usd)}</td><td class="r"><b>${valTot?((f.val/valTot)*100).toFixed(2)+"%":"—"}</b></td><td class="r">${invU(f.buyU)}</td><td class="r">${invU(f.units)}</td><td class="r hide-m">${invU((+f.units||0)-(+f.buyU||0))}</td><td class="r">${invP(f.ret)}</td></tr>`).join("")}
  </tbody></table></div>`:`<div class="hint">尚無投資標的資料（保單剛成立、保費尚未投入）</div>`}
  <h3 style="margin:14px 0 6px;font-size:14px">③ 各標的每月領息／資產撥回（${esc(p.ccy)}，未領月份為 0）</h3>
  <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>投資標的</th>${months.map(m=>`<th class="r">${esc(m)}</th>`).join("")}<th class="r">合計</th></tr></thead><tbody>
  ${(codes.length?codes:["—"]).map(c=>{const v=months.map(m=>c==="—"?0:cellAmt(c,m));return `<tr><td>${c==="—"?'<span class="sub">尚無標的</span>':esc(nm(c))}</td>${v.map(x=>`<td class="r">${invN(x,usd)}</td>`).join("")}<td class="r"><b>${invN(v.reduce((a,b)=>a+b,0),usd)}</b></td></tr>`}).join("")}
  <tr><td><b>每月合計</b></td>${mTot.map(x=>`<td class="r"><b>${invN(x,usd)}</b></td>`).join("")}<td class="r"><b>${invN(allTot,usd)}</b></td></tr></tbody></table></div>
  ${early?`<div class="hint">註：保險公司只提供近三期配息明細，較早期累計配息 ${invN(early,usd)} 未列入上表月份，但已計入累計已領配息。</div>`:""}${pend.map(d=>`<div class="hint">註：${esc(nm(d.code))} ${esc(d.date)} 配息 ${invN(d.amtF,true)}（標的幣別）處理中，${esc(p.ccy)}金額尚未入帳，暫列 0。</div>`).join("")}
  ${real.length?`<h3 style="margin:14px 0 6px;font-size:14px">④ 配息明細（現金給付／再投入）</h3><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>配息基準日</th><th>投資標的</th><th class="r">金額（標的幣別）</th><th class="r">金額（${esc(p.ccy)}）</th><th class="r">現金給付</th><th class="r">再投入</th><th>狀態</th></tr></thead><tbody>
  ${real.map(d=>`<tr><td>${esc(d.date)}</td><td>${esc(nm(d.code))}</td><td class="r">${invN(d.amtF,true)}</td><td class="r">${invN(d.amtP,usd)}</td><td class="r">${invN(d.cash,usd)}</td><td class="r">${invN(d.rein,usd)}</td><td>${esc(d.st)}</td></tr>`).join("")}</tbody></table></div>`:""}
  </div>`}
/* 投資帳戶報告的呈現（與分享給客戶的查看頁 card/r 版面一致；改版時兩邊一起改） */
const IVR_PAL=["#16324F","#3E78B2","#6FA8DC","#2F8A64","#C98A12","#8E5EA2","#D06C5B","#7F8C99","#4BA3A0","#B5873A"];
function ivrPf(v){if(v==null||isNaN(v))return "—";const x=v*100;return (x>0?"+":"")+x.toFixed(2)+"%"}
function ivrDonut(fs){const R=70,r=44,C=90;let a=-Math.PI/2,out="";fs.forEach((f,i)=>{const ang=f.pct*2*Math.PI;if(ang<=0)return;const a2=a+ang;const large=ang>Math.PI?1:0;
  const p=(rad,t)=>[C+rad*Math.cos(t),C+rad*Math.sin(t)];const [x1,y1]=p(R,a),[x2,y2]=p(R,a2),[x3,y3]=p(r,a2),[x4,y4]=p(r,a);
  out+=(fs.length===1||f.pct>=0.9999)?`<circle cx="${C}" cy="${C}" r="${(R+r)/2}" fill="none" stroke="${IVR_PAL[i%IVR_PAL.length]}" stroke-width="${R-r}"/>`:`<path d="M${x1},${y1}A${R},${R} 0 ${large} 1 ${x2},${y2}L${x3},${y3}A${r},${r} 0 ${large} 0 ${x4},${y4}Z" fill="${IVR_PAL[i%IVR_PAL.length]}"/>`;a=a2});
  return `<svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="標的配置比例">${out}<text x="90" y="86" text-anchor="middle" font-size="12" fill="#5E6B78">${fs.length} 檔標的</text><text x="90" y="104" text-anchor="middle" font-size="12" fill="#5E6B78">配置比例</text></svg>`}
function invReportHtml(groups,date){const mm=m=>{const p=String(m).split("/");return p.length>1?"民國 "+p[0]+" 年 "+(+p[1])+" 月":m};
  groups=groups||[];if(!groups.length)return `<div class="sub">尚無投入資料</div>`;
  return `<div class="ivr">${groups.map(g=>{const u=g.usd;const unit=u?"美元":"元";
    let h=`<h3>${g.title?esc(g.title)+(g.sub?`<small>${esc(g.sub)}</small>`:""):esc(g.ccy)+"帳戶"}</h3><div class="sheet"><div class="tiles">
      <div class="tile"><span>① 總投入</span><b>${invN(g.inv,u)}</b><span>${unit}</span></div>
      <div class="tile"><span>② 目前現值</span><b>${invN(g.val,u)}</b><span>${unit}</span></div>
      <div class="tile"><span>③ 累計已領配息</span><b>${invN(g.dist,u)}</b><span>${unit}</span></div>
      ${g.wd>0?`<div class="tile"><span>累計部分提領</span><b>${invN(g.wd,u)}</b><span>${unit}・已從帳戶領回</span></div>`:""}<div class="tile"><span>④ 投報率（含已領配息${g.wd>0?"、提領":""}）</span><b class="${g.roi>0?"up":g.roi<0?"dn":""}">${ivrPf(g.roi)}</b><span>（現值＋已領配息${g.wd>0?"＋累計提領":""}－總投入）÷ 總投入</span></div></div>`;
    if(g.funds&&g.funds.length)h+=`<div class="ccyh">⑤ 標的現況<small>依目前現值的配置比例</small></div><div class="donut">${ivrDonut(g.funds)}</div><div class="fl">${g.funds.map((f,i)=>`<div class="f"><span class="sw" style="background:${IVR_PAL[i%IVR_PAL.length]}"></span><span>${esc(f.name)}</span><span class="pc">${(f.pct*100).toFixed(1)}%</span><span class="rt ${f.ret>0?"up":f.ret<0?"dn":""}">${ivrPf(f.ret)}</span></div>`).join("")}</div><div class="ft">右側百分比為各標的帳面報酬率（不含已領配息），紅色為正、綠色為負。</div>`;
    if(g.recent&&g.recent.length)h+=`<div class="ccyh">⑥ 近三期配息<small>已入帳的配息，含現金給付與再投入</small></div><div class="dv">${g.recent.map(r=>`<div class="pm"><span>${esc(mm(r.m))}</span><b>${invN(r.total,u)} ${unit}</b></div>${(r.items||[]).map(d=>`<div class="it"><span>${esc(d.name)}</span><span class="n">${invN(d.amt,u)}</span><small>配息基準日 ${esc(d.date)}${d.cash>0&&d.rein>0?"・現金 "+invN(d.cash,u)+"、再投入 "+invN(d.rein,u):d.rein>0?"・再投入":d.cash>0?"・現金給付":""}</small></div>`).join("")}`).join("")}</div>`;
    return h+`</div>`}).join("")}<div class="ft">依保險公司提供的 ${esc(date||"")} 資料整理；客戶收到的分享頁內容與此相同。</div></div>`}
function vInv(){if(!canInv())return vDash();const R=S.invReport;
  const imp=`<label class="btn a" style="cursor:pointer">📥 匯入報表資料<input type="file" id="invFile" accept=".json,application/json" style="display:none"></label>`;
  const head=`<div class="top"><div><h1>投資型績效報表</h1><div class="sub">${R?(R.cos&&Object.keys(R.cos).length>1?Object.entries(R.cos).map(([k,v])=>`${esc(k)} ${esc(v.date||"")}（${v.n||0} 位）`).join("・")+`・共 ${(R.customers||[]).length} 位客戶`:`${esc(R.company||"")}・資料來源 ${esc(R.source||"")}・資料日期 ${esc(R.date||"")}・${(R.customers||[]).length} 位客戶`):"客戶投資標的、投入金額與每月配息"}</div></div><div class="row" style="gap:8px">${imp}${R?`<button class="btn ghost" data-act="invClear">${invClearArm>Date.now()?"再按一次確認清除":"清除資料"}</button>`:""}</div></div>
  <div class="banner" style="background:#fff7ec;border-color:#f3d6ad;color:#8a5a14">🔒 僅管理員帳號可見。客戶資料只存在你自己的雲端帳號，不會出現在其他使用者的系統或公開的程式碼裡。</div>`;
  if(!R)return head+`<div class="card empty"><b>還沒有報表資料</b>按右上角「匯入報表資料」，選擇 Claude 產生的「投資型客戶報表資料_日期.json」。</div>`;
  const q=invQ.trim();const list=(R.customers||[]).filter(cu=>!q||(cu.name||"").includes(q)||(cu.id||"").includes(q.toUpperCase())||(cu.policies||[]).some(p=>(p.no||"").includes(q.toUpperCase())));
  const sumRow=cu=>{const ps=cu.policies||[];const calc=p=>({inv:(p.prem||[]).reduce((s,x)=>s+(+x.amt||0),0),val:(p.funds||[]).reduce((s,x)=>s+(+x.val||0),0),dist:(p.dist||[]).filter(d=>d.st==="已完成").reduce((s,d)=>s+(+d.amtP||0),0)+(+p.wd||0)});
    const by={};ps.forEach(p=>{const k=p.ccy,c=calc(p);by[k]=by[k]||{inv:0,val:0,dist:0};by[k].inv+=c.inv;by[k].val+=c.val;by[k].dist+=c.dist});
    const rows=Object.entries(by);if(!rows.length)return `<div class="sub">尚無投入資料</div>`;
    const tr=(lab,k,v,b)=>{const u=k==="美金";const pl=v.val+v.dist-v.inv;const cls=pl>0?"mup":pl<0?"mdn":"";const w=b?"font-weight:700":"";return `<tr style="${w}"><td>${lab}</td><td class="r">${invN(v.inv,u)}</td><td class="r">${invN(v.val,u)}</td><td class="r dist">${invN(v.dist,u)}</td><td class="r ${cls}">${pl>0?"+":""}${invN(pl,u)}</td></tr>`};
    const multi=ps.length>1;
    const body=multi?ps.map(p=>tr(`<div style="font-size:13px;line-height:1.3">${invCoTag(p,R)} ${esc(p.product||"")}</div><div class="sub mono" style="font-size:12px">${esc(p.no||"")} <span class="tag">${esc(p.ccy)}</span></div>`,p.ccy,calc(p),false)).join("")+rows.map(([k,v])=>tr(`合計 <span class="tag">${esc(k)}</span>`,k,v,true)).join("")
      :rows.map(([k,v])=>tr(`<span class="tag">${esc(k)}</span>`,k,v,false)).join("");
    return `<table class="invsum"><thead><tr><th>${multi?"保單":"幣別"}</th><th class="r">投入</th><th class="r">目前價值</th><th class="r">已領配息/提領</th><th class="r">損益(含息)</th></tr></thead><tbody>${body}</tbody></table>`};
  const invCustCard=(cu)=>{const mt=invMatch(cu);return `<details class="card" style="padding:0"><summary style="cursor:pointer;padding:14px 16px;list-style:none"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px"><b style="font-size:18px">${esc(cu.name)}</b> <span class="sub mono" style="font-size:13px">${esc(cu.id)}</span> <span class="tag">${(cu.policies||[]).length} 張保單</span>${[...new Set((cu.policies||[]).map(p=>invCo(p,R)).filter(Boolean))].map(c=>`<span class="tag" style="background:#eef3fb;color:#16324F">${esc(c)}</span>`).join("")}${mt.length?mt.map(c=>`<span class="tag g" style="display:inline-flex;align-items:center;gap:5px">CRM：${esc(c.name)}<span data-act="invExcl" data-cu="${esc(cu.id)}" data-cid="${esc(c.id)}" title="移除這個對應" style="cursor:pointer;font-weight:bold;opacity:.55;padding:0 2px">✕</span></span>`).join(""):`<span class="tag">CRM 未對應</span>`}</div><span class="sub" style="font-size:12px;white-space:nowrap">明細 ▾</span></div><div style="margin-top:10px;overflow-x:auto">${sumRow(cu)}</div></summary>
  <div style="padding:0 16px 14px">${mt.length?`<div class="row" style="gap:8px;margin-bottom:6px;align-items:center">${mt.map(c=>`<button class="btn sm ghost" data-act="openClient" data-id="${c.id}" data-tab="pol">開啟 ${esc(c.name)} 客戶資料 ›</button>`).join("")}${(S.invExclude||[]).some(k=>k.startsWith(String(cu.id)+"|"))?`<button class="btn sm ghost" data-act="invIncl" data-cu="${esc(cu.id)}" style="color:#0f7c8a">↩ 還原已移除的對應</button>`:""}</div>`:`${(S.invExclude||[]).some(k=>k.startsWith(String(cu.id)+"|"))?`<div class="row" style="margin-bottom:6px"><button class="btn sm ghost" data-act="invIncl" data-cu="${esc(cu.id)}" style="color:#0f7c8a">↩ 還原已移除的對應</button></div>`:""}`}
  <div class="row" style="margin:4px 0 8px"><button class="btn sm" data-act="invShare" data-cu="${esc(cu.id)}">📤 分享投資帳戶報告給客戶</button></div>${invReportHtml(invSnapCustomer(cu,R),R.date)}<details class="ivfull"><summary>完整保單明細（內部參考，不會分享給客戶）▾</summary>${(cu.policies||[]).map(p=>invPolicy(p,R)).join("")}</details></div></details>`};
  return head+`<div class="card"><input class="inp" id="invQ" placeholder="搜尋客戶姓名、ID 或保單號碼" value="${esc(invQ)}"></div>
  ${(()=>{const coOf=cu=>invCo((cu.policies||[])[0]||{},R);const order=[...new Set([...Object.keys(R.cos||{}),...list.map(coOf)])];
    return order.map(co=>{const L=list.filter(cu=>coOf(cu)===co);return L.length?invCoHead(co,R,L.length)+L.map(cu=>invCustCard(cu,R)).join(""):""}).join("")})()||`<div class="card empty"><b>找不到符合的客戶</b></div>`}

  <div class="hint">投入金額＝新契約投入＋續期保費實際進入投資帳戶的淨額（已扣保費費用）。原本單位數＝安聯「申購單位數餘額」（凱基：目前持有單位數扣除配息累積單位）；目前單位數含配息再投入。每月配息依配息基準日月份歸屬，含現金給付與再投入。CRM 對應用身分證前 4 碼＋後 2 碼比對。國泰人壽：投入＝總繳保險費（未扣保費費用），投報率＝（帳戶價值＋累計配息＋累計提領）÷ 總繳保費－1，與國泰「參考總保費報酬率」相同；國泰報表沒有身分證，用要保人姓名對應。</div>`}
async function invImport(file){try{const j=JSON.parse(await file.text());if(!j||j.kind!=="stark-invreport"||!Array.isArray(j.customers))throw new Error("不是投資型客戶報表資料檔");
  const keepCos=S.invReport?Object.keys(S.invReport.cos||{[S.invReport.company||""]:1}).filter(k=>k&&k!==j.company):[];
  const M=invMerge(S.invReport?clone(S.invReport):null,j);M.type="invreport";M.kind="stark-invreport";M.importedAt=new Date().toISOString();S.invReport=M;await writeDoc("invReport",clone(M));
  let tagged=0;const seen=new Set();for(const cu of j.customers){for(const c of invMatch(cu)){if(seen.has(c.id))continue;seen.add(c.id);if(!(c.tags||[]).includes("投資型客戶")){c.tags=[...(c.tags||[]),"投資型客戶"];await saveClient(clone(c));tagged++;}}}
  toast(`已匯入 ${j.company||""} ${j.customers.length} 位客戶（資料日期 ${j.date||""}）${keepCos.length?"；保留 "+keepCos.join("、")+" 資料":""}；標記投資型客戶 ${tagged} 位`);render()}catch(err){toast("匯入失敗："+(err.message||err))}}
async function polImport(file){try{
  const j=JSON.parse(await file.text());
  if(!j||j.kind!=="stark-policyimport"||!Array.isArray(j.policies))throw new Error("不是永旭保單匯入檔");
  const norm=s=>String(s||"").toUpperCase().replace(/\s/g,"");
  const findClient=p=>{const id=norm(p.insuredId);if(id){const h=S.clients.filter(c=>norm(c.idNo)===id);if(h.length)return h[0];}const nm=String(p.insured||"").trim();if(nm){const h=S.clients.filter(c=>String(c.name||"").trim()===nm&&!norm(c.idNo));if(h.length===1)return h[0];const h2=S.clients.filter(c=>String(c.name||"").trim()===nm);if(h2.length===1)return h2[0];}return null;};
  let added=0,dup=0,newC=0;const touched={},dupList=[],newList=[];
  for(const p of j.policies){
    let c=findClient(p);
    if(!c){c={id:uid(),type:"client",name:p.insured||"",idNo:p.insuredId||"",stage:"已成交",source:"永旭匯入",tags:[],policies:[],logs:[],services:[]};S.clients.push(c);newC++;newList.push(p.insured);}
    c.policies=c.policies||[];
    if(!(c.tags||[]).includes("永旭客戶")){c.tags=[...(c.tags||[]),"永旭客戶"];}
    touched[c.id]=c;
    if(c.policies.some(x=>String(x.policyNo||"").trim()===String(p.policyNo).trim())){dup++;dupList.push(p.company+" "+p.policyNo+"（"+p.insured+"）");continue;}
    const FQMAP={"躉":0,"月":1,"季":3,"半年":6,"年":12},lbl=String(p.freqLabel||"").replace(/繳$/,"").trim();
    const freqV=(lbl in FQMAP)?FQMAP[lbl]:(+p.freq||0);
    c.policies.push({id:uid(),company:p.company,product:"",type:"壽險",policyNo:p.policyNo,holder:p.holder||p.insured,status:"有效",start:p.start||"",payYears:"",freq:freqV,premium:+p.premium||0,payMethod:"",currency:p.currency||"TWD",sumText:"",beneficiary:"",cov:{},covd:{},rider:false,note:"永旭匯入"+(j.date?" "+j.date:"")+"（商品名稱待補）"});
    added++;touched[c.id]=c;
  }
  for(const id in touched){await saveClient(clone(touched[id]));}
  lsSave();render();
  const msg=`永旭保單匯入完成：新增 ${added} 張、跳過重複 ${dup} 張、新建客戶 ${newC} 位；相關客戶已標記「永旭客戶」標籤`;
  toast(msg);
  try{console.log("[永旭匯入]",msg);if(dupList.length)console.log("跳過重複：\n"+dupList.join("\n"));if(newList.length)console.log("新建客戶："+newList.join("、"));}catch(e){}
  alert(msg+(dup?"\n\n跳過重複保單：\n"+dupList.join("\n"):"")+(newC?"\n\n新建客戶："+newList.join("、"):""));
}catch(err){toast("匯入失敗："+(err.message||err));alert("匯入失敗："+(err.message||err))}}
function openTour(auto){if(document.getElementById("tourBox"))return;const box=document.createElement("div");box.id="tourBox";document.getElementById("modalRoot").appendChild(box);
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:960px"><div class="mh"><b>🎬 史塔克客戶管理系統｜操作說明</b><button class="btn ghost x" data-x>✕</button></div>
    <div class="mb" style="padding:0;background:#000"><video id="tourVid" src="${TOUR_SRC}" controls playsinline preload="auto" style="width:100%;display:block;max-height:72vh;background:#000"></video></div>
    <div class="mf">${auto?`<span class="sub" style="margin-right:auto">歡迎加入！之後可在「總覽」右上角再次觀看。</span>`:""}<button class="btn p" data-x>${auto?"開始使用":"關閉"}</button></div></div></div>`;
  const v=box.querySelector("#tourVid");const close=()=>{try{v.pause()}catch(e){}box.remove()};box.querySelectorAll("[data-x]").forEach(b=>b.onclick=close);v.onended=()=>{if(auto)setTimeout(close,800)};
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(()=>{})})}
function maybeAutoTour(u){try{if(!u||S.mode!=="cloud")return;const created=Date.parse((u.metadata&&u.metadata.creationTime)||"");if(!created||created<TOUR_SINCE)return;
  const k="stark-tour-"+u.uid;if(localStorage.getItem(k)||S.profile.tourSeen)return;localStorage.setItem(k,"1");setTimeout(()=>openTour(true),600);S.profile.tourSeen=Date.now();try{saveProfile()}catch(e){}}catch(e){}}
/* ========== 小彈窗 ========== */
function openText(title,text,editable,onOk){
  const r=document.getElementById("modalRoot");const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mh"><b>${esc(title)}</b><button class="btn ghost x" data-x>✕</button></div><div class="mb"><textarea class="inp" rows="10" ${editable?"":"readonly"}>${esc(text)}</textarea></div><div class="mf">${onOk?`<button class="btn p" data-ok>確定</button>`:`<button class="btn a" data-cp>複製</button>`}</div></div></div>`;
  r.appendChild(box);const ta=box.querySelector("textarea");
  box.querySelector("[data-x]").onclick=()=>box.remove();
  const cp=box.querySelector("[data-cp]");if(cp)cp.onclick=()=>{copy(ta.value)};
  const ok=box.querySelector("[data-ok]");if(ok)ok.onclick=()=>{onOk(ta.value);box.remove()};
}
function confirmBox(msg,onYes){
  const r=document.getElementById("modalRoot");const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mb" style="padding-top:24px;white-space:pre-line">${esc(msg)}</div><div class="mf"><button class="btn" data-n>取消</button><button class="btn p" style="background:var(--bad);border-color:var(--bad)" data-y>確定刪除</button></div></div></div>`;
  r.appendChild(box);box.querySelector("[data-n]").onclick=()=>box.remove();box.querySelector("[data-y]").onclick=()=>{box.remove();onYes()};
}

function auditWan(t){t=String(t||"").replace(/,/g,"");if(!t)return 0;const mw=t.match(/([\d.]+)\s*萬/);if(mw)return parseFloat(mw[1]);const my=t.match(/([\d.]+)\s*元/);if(my)return parseFloat(my[1])/10000;return 0}
function runPolicyAudit(){
  const issues=[];const byNo={};
  S.clients.forEach(c=>(c.policies||[]).forEach(p=>{const no=String(p.policyNo||"").trim();if(!no)return;const g=byNo[no]=byNo[no]||{clients:new Set(),cos:new Set(),items:[]};g.clients.add(c.id);if(String(p.company||"").trim())g.cos.add(String(p.company).trim());g.items.push({c,p})}));
  const add=(c,p,msg,sev,fix)=>issues.push({cid:c.id,pid:p.id,cname:c.name||"(無名)",no:p.policyNo||"",product:p.product||"(無商品名)",msg,sev:sev||2,fix:fix||""});
  const tdy=ds(today());
  S.clients.forEach(c=>(c.policies||[]).filter(active).forEach(p=>{
    const prod=String(p.product||"").trim();
    if(!prod)add(c,p,"商品名稱空白（待補）",2,"prod");
    if(!String(p.sumText||"").trim()&&!Object.values(p.cov||{}).some(v=>num(v)>0)&&!/豁免/.test(prod))add(c,p,"保額空白",3);
    if(!p.start)add(c,p,"投保日期空白",3);else if(p.start>tdy)add(c,p,"投保日期在未來："+p.start,2);
    const w=auditWan(p.sumText);
    if(p.type==="醫療"&&w>=300)add(c,p,"醫療保額異常大："+p.sumText+"（醫療保額少見逾 300 萬，疑數字誤植）",2);
    if(p.type==="意外"&&/醫療|限額/.test(prod)&&w>=20)add(c,p,"傷害醫療保額偏高："+p.sumText+"（通常≤10萬，疑匯入錯誤）",1);
  }));
  const famOf={};S.clients.forEach(c=>{famOf[c.id]=String(c.family||"").trim()});
  Object.entries(byNo).forEach(([no,g])=>{
    if(g.cos.size>1){const it=g.items[0];add(it.c,it.p,"同一保單號出現多家保險公司："+[...g.cos].join("、"),1)}
    if(g.clients.size>1){const fams=new Set([...g.clients].map(id=>famOf[id]||("__"+id)));if(fams.size>1){const it=g.items[0];add(it.c,it.p,"保單號重複，跨 "+g.clients.size+" 位不同家庭客戶（疑匯入重號，家庭共用件不列入）",2)}}
  });
  const seen=new Set();const uniq=issues.filter(x=>{const k=x.cid+"|"+x.no+"|"+x.msg;if(seen.has(k))return false;seen.add(k);return true});
  uniq.sort((a,b)=>a.sev-b.sev);
  const sevTag={1:'<span class="tag" style="background:#fdecea;color:#c0392b">重要</span>',2:'<span class="tag" style="background:#fff5e0;color:#9a6a00">建議</span>',3:'<span class="tag">提醒</span>'};
  const pnames=[...new Set(S.products.map(x=>x&&x.name).filter(Boolean).concat(S.clients.flatMap(c=>(c.policies||[]).map(p=>String(p.product||"").trim())).filter(Boolean)))].sort((a,b)=>a.localeCompare(b,"zh-Hant"));
  const blankN=uniq.filter(x=>x.fix==="prod").length;
  const rowCtrl=x=>x.fix==="prod"
    ?`<div class="row" style="gap:6px;white-space:nowrap"><input class="inp" list="auditProd" placeholder="輸入商品名稱" style="width:170px;padding:5px 8px;font-size:13px"><button class="btn sm p" data-fixprod="${esc(x.cid)}|${esc(x.pid)}">儲存</button></div>`
    :`<button class="btn sm" data-open="${esc(x.cid)}" style="white-space:nowrap">開啟 ›</button>`;
  const r=document.getElementById("modalRoot");const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:880px;width:94%"><div class="mh"><b>🩺 保單資料健檢（${uniq.length} 項）</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" style="max-height:72vh;overflow:auto"><datalist id="auditProd">${pnames.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>${uniq.length?`<div class="hint" style="margin-bottom:10px">掃描全系統 ${S.clients.length} 位客戶的有效保單，列出疑似匯入或資料錯誤。${blankN?"其中 <b>"+blankN+"</b> 筆商品名稱空白，可在右側直接輸入補上（有自動提示）；其餘點「開啟」修正。":"點「開啟」可直接修正。"}</div>`+uniq.map(x=>`<div class="row" style="justify-content:space-between;gap:10px;padding:8px 2px;border-bottom:1px solid var(--line)"><div style="min-width:0"><div>${sevTag[x.sev]||""} <b>${esc(x.cname)}</b> <span class="sub mono">${esc(x.no)}</span></div><div class="sub">${esc(x.product)} — ${esc(x.msg)}</div></div>${rowCtrl(x)}</div>`).join(""):`<div class="empty"><b>太好了，沒有發現明顯問題 🎉</b>已掃描 ${S.clients.length} 位客戶。</div>`}</div></div></div>`;
  r.appendChild(box);box.querySelector("[data-x]").onclick=()=>box.remove();
  box.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{box.remove();openClient(b.dataset.open,"pol")});
  box.querySelectorAll("[data-fixprod]").forEach(b=>b.onclick=async()=>{
    const wrap=b.closest(".row");const inp=wrap.querySelector("input");const val=(inp.value||"").trim();if(!val){inp.focus();return}
    const [cid,pid]=b.dataset.fixprod.split("|");const c=S.clients.find(x=>x.id===cid);if(!c)return;const p=(c.policies||[]).find(x=>x.id===pid);if(!p)return;
    p.product=val;if(typeof typeOf==="function"){const t=typeOf(val);if(t&&t!=="其他"&&(!p.type||p.type==="壽險"))p.type=t}
    b.disabled=true;inp.disabled=true;b.textContent="已補 ✓";b.classList.remove("p");const issueRow=wrap.parentElement;if(issueRow)issueRow.style.opacity=".55";
    try{await saveClient(c);toast("已補上："+val)}catch(e){b.disabled=false;inp.disabled=false;b.textContent="儲存";toast("儲存失敗，請重試")}
  });
}
/* ========== 匯出 ========== */
function csv(rows){return rows.map(r=>r.map(v=>{v=String(v==null?"":v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(",")).join("\n")}
function exportCsv(){copy(csv([["姓名","身分證字號","性別","生日","年齡","手機","LINE","Email","通訊地址","戶籍地址","職業","年收入(萬)","家庭","身分","階段","來源","標籤","上次聯絡","下次追蹤","有效保單數","年化保費","備註"]].concat(S.clients.map(c=>[c.name,c.idNo,c.gender,c.birthday,age(c.birthday),c.phone,c.line,c.email,c.address,c.address2,c.job,c.income,c.family,c.relation,c.stage,c.source,(c.tags||[]).join("、"),c.lastContact,c.nextFollow,(c.policies||[]).filter(active).length,Math.round(annualSum(c)),c.notes]))))}
function exportPol(){const h=["客戶","保險公司","商品","險種","保單號","要保人","狀態","生效日","繳費年期","繳別","每期保費","年化保費","繳費方式"].concat(COV.map(x=>x.n+"("+x.u+")"));copy(csv([h].concat(S.clients.flatMap(c=>(c.policies||[]).map(p=>[c.name,p.company,p.product,p.type,p.policyNo,p.holder,p.status,p.start,p.payYears,FREQ[fq(p)],p.premium,Math.round(annual(p)),p.payMethod].concat(COV.map(x=>(p.cov||{})[x.k]||"")))))))}
function exportJson(){openText("完整備份（請複製後存成文字檔）",JSON.stringify({v:1,exported:new Date().toISOString(),profile:S.profile,clients:S.clients,products:S.products}))}
function importJson(){openText("貼上 JSON 備份內容（同 ID 客戶會被覆蓋）","",true,async t=>{
  try{const j=JSON.parse(t);const cs=j.clients||[];for(const c of cs){if(!c.id)c.id=uid();await saveClient(c)}for(const x of (j.products||[])){if(!x.id)x.id=uid();await saveProduct(x)}if(j.profile){S.profile=Object.assign(clone(DEF_PROFILE),j.profile);await saveProfile()}toast("已匯入 "+cs.length+" 位客戶"+((j.products||[]).length?"、"+j.products.length+" 個商品":""))}catch(e){toast("格式錯誤，無法匯入")}
})}
async function demo(){
  const y=today().getFullYear();const m=today().getMonth();const d2=(mm,dd)=>ds(new Date(y,mm,dd));const L=n=>ds(new Date(Date.now()-n*86400000));
  const pid=()=>"p"+Math.random().toString(36).slice(2,8);
  const cs=[
    {id:uid(),name:"示範-王大明",gender:"男",birthday:ds(new Date(y-42,m,today().getDate()+5)),phone:"0912-000-111",job:"科技業主管",income:180,family:"示範王家",relation:"本人/戶長",stage:"已成交",source:"轉介紹",tags:["VIP","高資產"],lastContact:L(20),nextFollow:L(-3),followNote:"送家庭保障建議書",
      policies:[{id:pid(),company:"示範人壽",product:"終身壽險",type:"壽險",start:d2(m,today().getDate()+10).replace(/^\d{4}/,y-8),payYears:20,freq:12,premium:52000,payMethod:"信用卡",status:"有效",cov:{life:300}},{id:pid(),company:"示範人壽",product:"實支實付醫療",type:"醫療",start:(y-3)+"-01-15",payYears:0,freq:12,premium:9800,status:"有效",cov:{med:15,hosp:2000}}],logs:[{id:pid(),date:L(20),type:"面談",content:"討論孩子教育金規劃"}],services:[]},
    {id:uid(),name:"示範-林小美",gender:"女",birthday:ds(new Date(y-39,m,today().getDate()+12)),phone:"0922-000-222",job:"老師",family:"示範王家",relation:"配偶",stage:"已成交",tags:["新手爸媽"],lastContact:L(20),
      policies:[{id:pid(),company:"示範人壽",product:"重大傷病險",type:"重疾/重大傷病",start:(y-2)+"-"+String(m+1).padStart(2,"0")+"-25",payYears:20,freq:1,premium:1650,payMethod:"銀行轉帳",status:"有效",cov:{ci:50,cancer:30}}],logs:[],services:[{id:pid(),date:L(5),type:"理賠申請",status:"待補件",note:"住院收據已收，待補診斷書"}]},
    {id:uid(),name:"示範-陳志豪",gender:"男",birthday:(y-31)+"-03-08",phone:"0933-000-333",job:"業務",income:70,stage:"洽談中",source:"社群",tags:["IG粉絲"],lastContact:L(120),nextFollow:L(-10),followNote:"報價意外險",policies:[],logs:[],services:[]}
  ];
  for(const c of cs)await saveClient(c);toast("已載入 3 位示範客戶（名字有「示範-」，可隨時刪除）");
}

/* ========== 健檢分享（透過電子名片傳給客戶）==========
   流程：健檢報表旁按「📤 分享健檢」→ 勾家人、選期限 → 產生 6 位數查看碼 →
   快照用查看碼加密（PBKDF2＋AES-GCM）存到 shares/{id}（雲端只有密文）→
   「用電子名片傳送」開業務自己的 LINE 電子名片（LIFF）跳出分享卡片；查看碼另外傳。
   連結帶一把隨機金鑰（#k=，不會傳到伺服器），客戶要有連結＋查看碼才解得開；到期或撤銷就失效；客戶開啟會回寫 viewCount/lastView。 */
const SHARE_VIEW="https://sunghan69-sudo.github.io/card/r/";
const ECARDS={
  "sunghan69@gmail.com":{name:"蔡松翰",title:"資深副總",org:"永旭保經",badge:"MDRT",phone:"0987734588",line:"https://line.me/ti/p/mkIp6Tcj-s",liff:"2012764589-B07h9e5m",color:"#16324F"},
  "maples0212@gmail.com":{name:"游淑雯",title:"資深協理",org:"永旭保經 曜盛事業部",badge:"MDRT COT",phone:"0912683157",line:"https://line.me/ti/p/uAJ7HF0f-n",liff:"2012890544-2yfdGjoz",color:"#0E5C8F"},
  "maples0212@yahoo.com.tw":{name:"游淑雯",title:"資深協理",org:"永旭保經 曜盛事業部",badge:"MDRT COT",phone:"0912683157",line:"https://line.me/ti/p/uAJ7HF0f-n",liff:"2012890544-2yfdGjoz",color:"#0E5C8F"}
};
function shareCard(){const e=String(S.email||"").toLowerCase();const P=S.profile||{};return ECARDS[e]||{name:P.agent||"",title:P.title||"",org:P.company||"",badge:"",phone:P.phone||"",line:P.line||"",liff:"",color:"#16324F"}}
const SHARE_CATS=["長期照顧","重大疾病／重大傷病","失能","住院","手術","實支實付","意外","壽險／其他"];
const SHARE_TAG=["長照","重疾","失能","住院","手術","實支","意外","其他"];
function shareCat(p){const n=String(p.product||""),t=String(p.type||"");
  if(/傷害|意外|骨力|平安|骨折/.test(n)&&!/重大傷病/.test(n))return 6;
  const x=matchProduct(p);const ks=((x&&x.rules)||[]).filter(r=>r.mode).map(r=>String(r.key||""));const has=re=>ks.some(k=>re.test(k));
  if(has(/^l_/)||/長期照顧|長照/.test(n))return 0;
  if(has(/^(c_|k_)/)||/重大|重疾|癌/.test(n+t))return 1;
  if(/失能/.test(n+t))return 2;
  if(has(/^r_(misc|room)/)||/實支|自負額|費用|限額/.test(n))return 5;
  if(ks.length&&ks.every(k=>/^o_/.test(k))||(!ks.length&&/手術/.test(n)))return 4;
  if(has(/^i_/)||/住院|醫療|日額/.test(n)||/醫療/.test(t))return 3;
  if(/意外/.test(t))return 6;
  return 7}
const SHARE_VCATS=[[0,"長期照顧"],[1,"重大疾病／重大傷病"],[2,"失能"],[3,"住院"],[4,"手術"],[5,"實支實付"]];
const SHARE_V={ok:"尚可",up:"可再提高",bad:"嚴重不足"};
function shareCounts(c){const n=SHARE_CATS.map(()=>0);(c.policies||[]).filter(active).forEach(p=>{n[shareCat(p)]++});return n}
function shareSnapMember(c,withPrem,verd){const Y0=today().getFullYear();const act=(c.policies||[]).filter(active);const gs=policyGroups(act);
  const premNow=Math.round(gs.reduce((a,g)=>a+premGroupY(c,g.items,Y0,true),0));
  let prem=[];if(withPrem){const a0=age(c.birthday);const n=a0===""?40:Math.max(10,Math.min(80-a0,75));for(let i=0;i<=n;i++){const Y=Y0+i;prem.push([a0===""?i:a0+i,Math.round(gs.reduce((a,g)=>a+premGroupY(c,g.items,Y,true),0))])}while(prem.length>1&&!prem[prem.length-1][1])prem.pop()}
  const yr=p=>Math.round(annual(p));const it=p=>({n:stripCode(String(p.product||"").replace(/^[（(][^)）]*[)）]/,"")),amt:sumLabel(p)||"",start:p.start||"",py:num(p.payYears)||"",prem:yr(p),co:coShort?coShort(polCo(p)):polCo(p)});
  const pols=SHARE_CATS.map(()=>[]);gs.forEach(g=>{const main=g.items.find(x=>!x.rider)||g.items[0];const cat=shareCat(main);pols[cat].push({main:it(main),riders:g.items.filter(x=>x!==main).map(r=>Object.assign(it(r),{tag:SHARE_TAG[shareCat(r)]}))})});
  const cnt=shareCounts(c);const verdict=SHARE_VCATS.map(([i,cat])=>({cat,v:(verd&&verd[i])||(cnt[i]?"ok":"bad"),n:cnt[i]}));
  return {name:c.name||"",age:age(c.birthday),gender:c.gender||"",nMain:gs.length,nItem:act.length,premNow,verdict,prem,pols:pols.map((l,i)=>({cat:SHARE_CATS[i],list:l}))}}
function b64e(u8){let s="";for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
async function shareEncrypt(obj,code,hk){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const iter=210000;
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(code+":"+hk),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt"]);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj))));
  return {ct:b64e(ct),iv:b64e(iv),salt:b64e(salt),iter}}
function shareRandId(){const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";const r=crypto.getRandomValues(new Uint8Array(22));return [...r].map(x=>a[x%a.length]).join("")}
function shareHashKey(){return b64e(crypto.getRandomValues(new Uint8Array(18))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function shareCode(){const r=crypto.getRandomValues(new Uint32Array(1))[0]%1000000;return String(r).padStart(6,"0")}
function shareViewUrl(id,hk){return SHARE_VIEW+"?id="+id+"#k="+hk}
function shareSendUrl(id,hk){const k=shareCard();if(k.liff)return "https://liff.line.me/"+k.liff+"?rpt="+encodeURIComponent(id)+"&k="+encodeURIComponent(hk);return lineUrl("您的保障健檢（請用查看碼開啟）："+shareViewUrl(id,hk))}
function shareCodeMsg(code,exp){return `您好，這是保障健檢的查看碼：${code}\n（${exp} 前有效，請勿轉傳）`}
async function openShareDialog(c){if(S.mode!=="cloud"){toast("分享功能需要雲端模式");return}
  const fam=c.family?S.clients.filter(x=>x.family===c.family):[];const all=[c].concat(fam.filter(x=>x.id!==c.id));
  const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mh"><b>📤 分享健檢給客戶</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" id="shBody">
    <div class="hint" style="margin-bottom:10px">客戶會收到你的電子名片卡片，輸入 6 位數查看碼才能看到。身分證字號、保單號碼不會出現。</div>
    ${all.length>1?`<div style="margin-bottom:10px"><b>要放哪幾位家人</b>${all.map(x=>`<label style="display:block;margin:4px 0"><input type="checkbox" value="${x.id}" ${x.id===c.id?"checked":""}> ${esc(x.name)}${x.relation?`（${esc(relName?relName(x):x.relation)}）`:""}</label>`).join("")}</div>`:""}
    <div style="margin-bottom:12px"><b>保障結論</b><span class="sub">（客戶看到的是這裡選的結論，不顯示計算金額；預設依有沒有相關保單帶入，請依你的判斷調整）</span><div id="shVerd"></div></div>
    <label style="display:block;margin-bottom:8px">有效期限 <select class="inp" id="shDays" style="width:auto;display:inline-block"><option value="7">7 天</option><option value="30" selected>30 天</option><option value="90">90 天</option></select></label>
    <label style="display:block;margin-bottom:12px"><input type="checkbox" id="shPrem" checked> 附上未來每年保費走勢</label>
    <button class="btn p" id="shGo" style="width:100%">產生分享連結與查看碼</button>
    <div id="shList" style="margin-top:16px"></div></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelector("[data-x]").onclick=()=>box.remove();
  const VERD={};all.forEach(m=>{const cnt=shareCounts(m);VERD[m.id]=SHARE_VCATS.map(([i])=>cnt[i]?"ok":"bad")});
  const selMem=()=>{const cbs=[...box.querySelectorAll('#shBody input[type=checkbox][value]')];return all.length>1?all.filter(x=>cbs.some(b=>b.checked&&b.value===x.id)):[c]};
  const drawVerd=()=>{const el=box.querySelector("#shVerd");if(!el)return;el.innerHTML=selMem().map(m=>`<div style="margin-top:8px">${all.length>1?`<div style="font-weight:700;font-size:13px;margin-bottom:2px">${esc(m.name)}</div>`:""}<div style="display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center">${SHARE_VCATS.map(([i,cat],k)=>`<span style="font-size:13.5px">${esc(cat)}</span><select class="inp" data-vm="${m.id}" data-vk="${k}" style="width:auto;padding:4px 8px">${Object.entries(SHARE_V).map(([v,t])=>`<option value="${v}" ${VERD[m.id][k]===v?"selected":""}>${t}</option>`).join("")}</select>`).join("")}</div></div>`).join("")};
  box.addEventListener("change",ev=>{const t=ev.target;if(t.dataset&&t.dataset.vm){VERD[t.dataset.vm][+t.dataset.vk]=t.value;return}if(t.matches&&t.matches('#shBody input[type=checkbox][value]'))drawVerd()});
  drawVerd();
  let listEl=box.querySelector("#shList");
  const loadList=async()=>{try{const snap=await FB.fs.collection("users").doc(S.uid).collection("shares").where("clientId","==",c.id).get();const rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>(b.created||0)-(a.created||0));if(!rows.length){listEl.innerHTML="";return}
      const pub={};await Promise.all(rows.map(async r=>{try{const d=await FB.fs.collection("shares").doc(r.id).get();if(d.exists)pub[r.id]=d.data()}catch(e){}}));
      listEl.innerHTML=`<b>已分享紀錄</b>`+rows.map(r=>{const p=pub[r.id]||{};const exp=new Date(r.expires||0);const dead=p.revoked||exp<new Date();const lv=p.lastView&&p.lastView.toDate?p.lastView.toDate():null;
        return `<div style="border-top:1px solid var(--line);padding:8px 0;font-size:13px"><div>${esc(ds(new Date(r.created||0)))}・${esc((r.members||[]).join("、"))}　<b>${dead?"已失效":"有效至 "+esc(ds(exp))}</b></div><div class="sub">查看碼 ${esc(r.code||"")}・開啟 ${p.viewCount||0} 次${lv?"・最後 "+esc(ds(lv))+" "+String(lv.getHours()).padStart(2,"0")+":"+String(lv.getMinutes()).padStart(2,"0"):""}</div>${dead?"":`<div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap">${r.hk?`<button class="btn sm" data-shsend="${r.id}" data-hk="${esc(r.hk)}">用電子名片傳送</button>`:""}<button class="btn sm" data-shcode="${esc(r.code||"")}" data-exp="${esc(ds(exp))}">複製查看碼訊息</button><button class="btn sm ghost" data-shrev="${r.id}">撤銷</button></div>`}</div>`}).join("");
    }catch(e){listEl.innerHTML=`<div class="sub">讀不到分享紀錄：${esc(e.message||e)}</div>`}};
  box.addEventListener("click",async ev=>{const b=ev.target.closest("#shList button");if(!b)return;
    if(b.dataset.shsend){window.open(shareSendUrl(b.dataset.shsend,b.dataset.hk),"_blank");return}
    if(b.dataset.shcode){copy(shareCodeMsg(b.dataset.shcode,b.dataset.exp));return}
    if(b.dataset.shrev){try{await FB.fs.collection("shares").doc(b.dataset.shrev).update({revoked:true});toast("已撤銷，客戶的連結立即失效");loadList()}catch(e){toast("撤銷失敗："+(e.message||e))}}});
  loadList();
  box.querySelector("#shGo").onclick=async()=>{const mem=selMem();if(!mem.length){toast("請至少勾選一位家人");return}
    const days=+box.querySelector("#shDays").value||30,withPrem=box.querySelector("#shPrem").checked;const go=box.querySelector("#shGo");go.disabled=true;go.textContent="整理資料、加密中…";
    try{const card=shareCard();const created=Date.now(),expires=created+days*864e5;const label=mem.length>1?(mem[0].name+" 等 "+mem.length+" 位家人"):mem[0].name;
      const snap={v:1,created,expires,label,agent:card,members:mem.map(m=>shareSnapMember(m,withPrem,Object.fromEntries(SHARE_VCATS.map(([i],k)=>[i,VERD[m.id][k]]))))};
      const code=shareCode(),id=shareRandId(),hk=shareHashKey();const enc=await shareEncrypt(snap,code,hk);
      await FB.fs.collection("shares").doc(id).set(Object.assign({owner:S.uid,created:firebase.firestore.FieldValue.serverTimestamp(),expires:firebase.firestore.Timestamp.fromMillis(expires),revoked:false,viewCount:0},enc));
      await FB.fs.collection("users").doc(S.uid).collection("shares").doc(id).set({clientId:c.id,label,members:mem.map(m=>m.name),code,hk,created,expires});
      const expS=ds(new Date(expires));
      box.querySelector("#shBody").innerHTML=`<div style="text-align:center;padding:6px 0 4px"><div class="sub">查看碼（請另外傳給客戶）</div><div class="num" style="font-size:40px;font-weight:800;letter-spacing:6px;color:var(--pri)">${code}</div><div class="sub">${esc(label)}・${esc(expS)} 前有效</div></div>
        <div style="display:grid;gap:8px;margin-top:12px"><button class="btn p" id="shSend">① 用電子名片傳送卡片</button><button class="btn" id="shCopy">② 複製查看碼訊息</button><button class="btn ghost" id="shLink">複製連結（備用）</button></div>
        <div class="hint" style="margin-top:10px">${card.liff?"按①會打開你的 LINE 電子名片，選好客戶就送出健檢卡片；再按②把查看碼另外傳給他。":"你的帳號還沒設定電子名片，①會改用 LINE 文字分享連結。"}</div><div id="shList" style="margin-top:16px"></div>`;
      box.querySelector("#shSend").onclick=()=>window.open(shareSendUrl(id,hk),"_blank");
      box.querySelector("#shCopy").onclick=()=>copy(shareCodeMsg(code,expS));
      box.querySelector("#shLink").onclick=()=>copy(shareViewUrl(id,hk));
      listEl=box.querySelector("#shList");loadList();
    }catch(e){console.warn("share",e);go.disabled=false;go.textContent="產生分享連結與查看碼";toast("分享失敗："+(e.message||e))}};
}

/* ========== 投資型報告分享（同健檢分享的加密＋電子名片流程；僅管理員的投資型客戶報表）==========
   內容只有：總投入、目前現值、累計已領配息、投報率（含息）、標的配置圖表，以及近三期配息明細。 */
function invPolTag(p){const no=String(p.no||"");return no?"保單 ****"+no.slice(-4):"保單"}
function invSnapGroups(pols,R){const nm=c=>(R.names&&R.names[c])||c;const by={};
  (pols||[]).forEach(p=>{const k=p.ccy||"新臺幣";const b=by[k]=by[k]||{ccy:k,usd:k==="美金",inv:0,val:0,cost:0,dist:0,wd:0,funds:{},dl:[]};b.wd+=(+p.wd||0);
    (p.dist||[]).filter(d=>d.st==="已完成").forEach(d=>b.dl.push({date:String(d.date||""),name:nm(d.code),amt:+d.amtP||0,cash:+d.cash||0,rein:+d.rein||0}));
    b.inv+=(p.prem||[]).reduce((s,x)=>s+(+x.amt||0),0);
    b.dist+=(p.dist||[]).filter(d=>d.st==="已完成").reduce((s,d)=>s+(+d.amtP||0),0);
    (p.funds||[]).forEach(f=>{b.val+=(+f.val||0);b.cost+=(+f.cost||0);const g=b.funds[f.code]=b.funds[f.code]||{name:nm(f.code),val:0,cost:0};g.val+=(+f.val||0);g.cost+=(+f.cost||0)})});
  return Object.values(by).map(b=>({ccy:b.ccy,usd:b.usd,inv:b.inv,val:b.val,dist:b.dist,wd:b.wd,roi:b.inv>0?(b.val+b.dist+b.wd-b.inv)/b.inv:null,
    recent:(()=>{const ms=[...new Set(b.dl.map(d=>d.date.slice(0,6)).filter(Boolean))].sort().slice(-3).reverse();return ms.map(m=>{const it=b.dl.filter(d=>d.date.slice(0,6)===m).sort((x,y)=>x.date.localeCompare(y.date));return {m,total:it.reduce((a,d)=>a+d.amt,0),items:it}})})(),
    funds:Object.values(b.funds).filter(f=>f.val>0).sort((a,c)=>c.val-a.val).map(f=>({name:f.name,val:f.val,pct:b.val?f.val/b.val:0,ret:f.cost>0?f.val/f.cost-1:null}))})).filter(x=>x.inv||x.val)}
/* 一張保單：依幣別合併（舊版）；兩張以上：先列各幣別「全部保單合計」（只有四格數字），再逐張保單分別列出完整內容 */
function invSnapCustomer(cu,R){const ps=cu.policies||[];if(ps.length<2)return invSnapGroups(ps,R);
  const live=ps.map(p=>({p,g:invSnapGroups([p],R)})).filter(x=>x.g.length);if(live.length<2)return invSnapGroups(ps,R);
  const tot=invSnapGroups(ps,R).map(g=>{const n=live.filter(x=>(x.p.ccy||"新臺幣")===g.ccy).length;return Object.assign({},g,{total:true,title:"全部保單合計（"+g.ccy+"）",sub:n+" 張保單加總",funds:[],recent:[]})});
  const per=[];live.forEach(x=>x.g.forEach(g=>per.push(Object.assign(g,{title:String(x.p.product||"投資型保單"),sub:(invCo(x.p,R)?invCo(x.p,R)+"・":"")+invPolTag(x.p)+"・"+g.ccy+(x.p.eff?"・生效日 "+x.p.eff:"")}))));
  return tot.concat(per)}
async function openInvShareDialog(cu){if(S.mode!=="cloud"){toast("分享功能需要雲端模式");return}const R=S.invReport;if(!R)return;
  const mt=invMatch(cu);const dispName=mt.length===1?mt[0].name:String(cu.name||"");
  const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mh"><b>📤 分享投資帳戶報告</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" id="ivBody">
    <div class="hint" style="margin-bottom:10px">客戶看到的只有：總投入、目前現值、累計已領配息、投報率（含息）、標的配置圖表，以及近三期配息明細。資料日期 ${esc(R.date||"")}。</div>
    <label style="display:block;margin-bottom:8px">客戶稱呼 <input class="inp" id="ivName" value="${esc(dispName)}" style="width:auto;display:inline-block"></label>
    <label style="display:block;margin-bottom:12px">有效期限 <select class="inp" id="ivDays" style="width:auto;display:inline-block"><option value="7">7 天</option><option value="30" selected>30 天</option><option value="90">90 天</option></select></label>
    <button class="btn p" id="ivGo" style="width:100%">產生分享連結與查看碼</button></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelector("[data-x]").onclick=()=>box.remove();
  box.querySelector("#ivGo").onclick=async()=>{const go=box.querySelector("#ivGo");const name=box.querySelector("#ivName").value.trim()||dispName;const days=+box.querySelector("#ivDays").value||30;go.disabled=true;go.textContent="整理資料、加密中…";
    try{const card=shareCard();const created=Date.now(),expires=created+days*864e5;
      const snap={v:1,kind:"inv",created,expires,label:name,agent:card,inv:{name,date:R.date||"",company:R.company||"",groups:invSnapCustomer(cu,R)}};
      if(!snap.inv.groups.length)throw new Error("這位客戶還沒有投入資料");
      const code=shareCode(),id=shareRandId(),hk=shareHashKey();const enc=await shareEncrypt(snap,code,hk);
      await FB.fs.collection("shares").doc(id).set(Object.assign({owner:S.uid,created:firebase.firestore.FieldValue.serverTimestamp(),expires:firebase.firestore.Timestamp.fromMillis(expires),revoked:false,viewCount:0},enc));
      await FB.fs.collection("users").doc(S.uid).collection("shares").doc(id).set({clientId:"inv:"+cu.id,kind:"inv",label:name,members:[name],code,hk,created,expires});
      const expS=ds(new Date(expires));
      box.querySelector("#ivBody").innerHTML=`<div style="text-align:center;padding:6px 0 4px"><div class="sub">查看碼（請另外傳給客戶）</div><div class="num" style="font-size:40px;font-weight:800;letter-spacing:6px;color:var(--pri)">${code}</div><div class="sub">${esc(name)}・${esc(expS)} 前有效</div></div>
        <div style="display:grid;gap:8px;margin-top:12px"><button class="btn p" id="ivSend">① 用電子名片傳送卡片</button><button class="btn" id="ivCopy">② 複製查看碼訊息</button><button class="btn ghost" id="ivLink">複製連結（備用）</button><button class="btn ghost" id="ivRev">撤銷這個分享</button></div>`;
      box.querySelector("#ivSend").onclick=()=>window.open(shareSendUrl(id,hk)+(card.liff?"&t=inv":""),"_blank");
      box.querySelector("#ivCopy").onclick=()=>copy(shareCodeMsg(code,expS).replace("保障健檢","投資帳戶報告"));
      box.querySelector("#ivLink").onclick=()=>copy(shareViewUrl(id,hk));
      box.querySelector("#ivRev").onclick=async()=>{try{await FB.fs.collection("shares").doc(id).update({revoked:true});toast("已撤銷，客戶的連結立即失效");box.remove()}catch(e){toast("撤銷失敗："+(e.message||e))}};
    }catch(e){console.warn("invshare",e);go.disabled=false;go.textContent="產生分享連結與查看碼";toast("分享失敗："+(e.message||e))}};
}

/* ========== 車險專區：每個帳號自己的產險續保名冊（依續保月份排序，可編輯；遮罩的 * 原樣保留待補） ========== */
const CAR_FIELDS=[["name","姓名／名稱"],["idNo","身分證／統編"],["birth","生日（民國）"],["phone","行動電話"],["addr","通訊地址"],["kind","險別"],["company","投保公司"],["plate","車牌"],["brand","廠牌型式"],["carType","車種"],["cc","排氣量"],["mfg","製造年月"],["issueDate","原始發照"],["engineNo","引擎／車身號碼"],["cPolicy","強制險保單號"],["vPolicy","任意險／其他保單號"],["start","保險期間起"],["end","保險期間迄"],["total","總保費"]];
let CARM=0,CARQ="",CARV="home"; /* CARV：車險專區顯示「總覽」(home) 或「名冊」(list) */
let CHM=null,CHM_AT=0,CHM_BUSY=false,CHM_ERR=""; /* 總覽資料：直接讀產物保險業務管理系統（車險管理助手）的同一份名冊 */
// 產險公司 LOGO（官網圖檔；兆豐、新光等官網禁止外站引用的只顯示文字；載不到時也退回文字）
const CAR_CO_LOGO=[["國泰","https://www.cathay-ins.com.tw/cathayins/-/media/2f7d98209798464c893ea504e340fc36.svg"],["泰安","https://www.taian.com.tw/assets/images/logo.png"],["明台","https://www.msig-mingtai.com.tw/wp-content/themes/timber/assets/img/svg/logo.svg"],["富邦","https://www.fubon.com/insurance/images/logo.png"],["和泰","https://www.hotains.com.tw/_nuxt/img/logo.dcc63c7.png"]];
function carCoLogo(n){n=String(n||"").trim();const m=n&&CAR_CO_LOGO.find(x=>n.includes(x[0]));return m?m[1]:""}
function carCoBadge(n){n=String(n||"").trim();if(!n)return "";const u=carCoLogo(n);
  return `<span class="carco" title="${esc(n)}" style="display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #e3e7ee;border-radius:8px;padding:3px 8px;height:30px;box-sizing:border-box">${u?`<img src="${esc(u)}" alt="${esc(n)}" loading="lazy" referrerpolicy="no-referrer" style="height:20px;max-width:96px;object-fit:contain" onerror="this.remove()">`:""}<span style="font-size:12px;color:#14365c;white-space:nowrap">${esc(n)}</span></span>`}
function carMasked(c){return ["idNo","birth","phone","addr"].some(k=>String(c[k]||"").includes("*"))}
function carRocToNum(s){const m=String(s||"").match(/(\d{2,3})\/(\d{1,2})\/(\d{1,2})/);return m?(+m[1]+1911)*10000+(+m[2])*100+(+m[3]):99999999}
function carMonthOf(c){const m=+c.month;if(m>=1&&m<=12)return m;const x=String(c.end||c.start||"").match(/\/(\d{1,2})\//);return x?+x[1]:0}
function carList(){const q=CARQ.trim().toLowerCase();return (S.cars||[]).filter(c=>(!CARM||carMonthOf(c)===CARM)&&(!q||[c.name,c.plate,c.phone,c.idNo,c.cPolicy,c.vPolicy,c.note].join(" ").toLowerCase().includes(q)))
  .sort((a,b)=>carMonthOf(a)-carMonthOf(b)||carRocToNum(a.end)%10000-carRocToNum(b.end)%10000||String(a.name).localeCompare(String(b.name),"zh-Hant"))}
function vCars(){if(CARV==="home")return vCarHome();const all=S.cars||[];const L=carList();const cnt={};all.forEach(c=>{const m=carMonthOf(c);cnt[m]=(cnt[m]||0)+1});
  const sum=L.reduce((s,c)=>s+(+c.total||0),0),mk=L.filter(carMasked).length;
  const chips=`<div class="chips"><button class="chip ${!CARM?"on":""}" data-act="carM" data-v="0">全部 ${all.length}</button>${Array.from({length:12},(_,i)=>i+1).map(m=>`<button class="chip ${CARM===m?"on":""}" data-act="carM" data-v="${m}">${m}月 ${cnt[m]||0}</button>`).join("")}</div>`;
  let cur=-1,html="";
  L.forEach(c=>{const m=carMonthOf(c);if(m!==cur){cur=m;html+=`<h3 style="margin:18px 0 8px">${m?m+" 月續保":"未分月"}</h3>`}
    const k=c.kind||"車險";html+=`<div class="card" style="padding:12px 14px;margin-bottom:8px;cursor:pointer" data-act="carEdit" data-id="${esc(c.id)}">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b style="font-size:16px">${esc(c.name||"（未填姓名）")}</b>　${c.plate?`<span class="tag">${esc(c.plate)}</span>`:""}<span class="tag ${k==="車險"?"":"o"}">${esc(k)}</span>${carMasked(c)?`<span class="tag y" title="有被遮罩（*）的欄位待補">含＊待補</span>`:""}${c.note&&/請確認/.test(c.note)?`<span class="tag r">請確認</span>`:""}</div>
      <div style="display:flex;align-items:center;gap:10px">${carCoBadge(c.company)}<div><b>${(+c.total||0).toLocaleString()}</b> 元</div></div></div>
      <div class="sub" style="margin-top:4px">${esc([c.brand,c.carType].filter(Boolean).join("・"))}${c.start||c.end?`　期間 ${esc(c.start||"")}～${esc(c.end||"")}`:""}</div>
      <div class="sub">${esc([c.phone,c.idNo,c.birth].filter(Boolean).join("　"))}</div></div>`});
  return `<div class="top"><div><h1>車險管理專區</h1><div class="sub">產險續保名冊，依續保月份排列；圖上被遮住的資料以「＊」保留，點卡片即可修正。</div>${carTabs()}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="carPull" title="把 LINE 車險管理助手的車險名冊和客戶資料帶進來">🔄 從車險管理助手更新</button><button class="btn p" data-act="carNew">＋ 新增</button></div></div>
    ${chips}<input class="inp" id="carQ" placeholder="搜尋姓名、車牌、電話、保單號…" value="${esc(CARQ)}" style="max-width:420px">
    <div class="sub" style="margin:10px 0">共 ${L.length} 筆，保費合計 ${sum.toLocaleString()} 元${mk?`，其中 ${mk} 筆含＊待補`:""}</div>
    ${L.length?html:`<div class="empty"><b>目前沒有資料</b>${all.length?"換個月份或搜尋條件看看":"按「＋ 新增」建立第一筆"}</div>`}`}
function carItemsText(c){return (c.items||[]).map(i=>`${i.n}=${i.p}`).join("\n")}
function openCar(id){const c0=(S.cars||[]).find(x=>x.id===id);const c=c0?clone(c0):{id:"car_"+uid(),type:"carpolicy",kind:"車險",company:"",month:CARM||new Date().getMonth()+1,items:[]};
  const box=document.createElement("div");
  const fld=([k,l])=>`<label style="display:block"><span class="sub">${l}</span><input class="inp" data-f="${k}" value="${esc(c[k]==null?"":c[k])}" ${String(c[k]||"").includes("*")?'style="border-color:#e0a43a;background:#fffaf0"':""}></label>`;
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:760px"><div class="mh"><b>${c0?"編輯":"新增"}續保資料</b><button class="btn ghost x" data-x>✕</button></div>
   <div class="mb" style="max-height:72vh;overflow:auto"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px">
   <label style="display:block"><span class="sub">續保月份</span><select class="inp" data-f="month">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${+c.month===i+1?"selected":""}>${i+1} 月</option>`).join("")}</select></label>
   ${CAR_FIELDS.map(fld).join("")}</div>
   <label style="display:block;margin-top:10px"><span class="sub">險種與保費（一行一項：險種=保費）</span><textarea class="inp" rows="6" data-f="items">${esc(carItemsText(c))}</textarea></label>
   <label style="display:block;margin-top:10px"><span class="sub">備註</span><textarea class="inp" rows="3" data-f="note">${esc(c.note||"")}</textarea></label>
   ${c.src?`<div class="hint" style="margin-top:8px">資料來源：${esc(c.src)}</div>`:""}<div class="hint">橘色框表示原圖有遮罩（*），確認後直接改成正確資料即可。</div></div>
   <div class="mf">${c0?`<button class="btn ghost" data-del style="margin-right:auto;color:#a8342b">刪除</button>`:""}<button class="btn" data-x>取消</button><button class="btn p" data-ok>儲存</button></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);
  box.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>box.remove());
  const del=box.querySelector("[data-del]");if(del)del.onclick=async()=>{if(del.dataset.arm!=="1"){del.dataset.arm="1";del.textContent="再按一次確認刪除";setTimeout(()=>{del.dataset.arm="";del.textContent="刪除"},3000);return}S.cars=(S.cars||[]).filter(x=>x.id!==c.id);box.remove();render();await writeDoc(c.id,null);
    if(c0&&c0.asstCarId){const ig=(S.profile.carAsstIgnore||[]).filter(x=>x!==c0.asstCarId);ig.push(c0.asstCarId);S.profile.carAsstIgnore=ig.slice(-2000);saveProfile()} // 刪掉的車，之後從車險管理助手更新不再加回來
    toast("已刪除")};
  box.querySelector("[data-ok]").onclick=async()=>{box.querySelectorAll("[data-f]").forEach(el=>{const k=el.dataset.f;let v=el.value.trim();
      if(k==="items"){c.items=v.split(/\n+/).map(s=>s.trim()).filter(Boolean).map(s=>{const i=s.lastIndexOf("=");return i>0?{n:s.slice(0,i).trim(),p:Math.round(+s.slice(i+1).replace(/[^\d.]/g,""))||0}:{n:s,p:0}});return}
      if(k==="month"||k==="total"){c[k]=+String(v).replace(/[^\d]/g,"")||0;return}c[k]=v});
    if(!c.total&&c.items.length)c.total=c.items.reduce((s,i)=>s+i.p,0);
    c.type="carpolicy";c.updated=Date.now();const i=(S.cars||[]).findIndex(x=>x.id===c.id);S.cars=S.cars||[];if(i>=0)S.cars[i]=c;else S.cars.push(c);
    box.remove();render();await writeDoc(c.id,clone(c));toast("已儲存")}}

/* ========== 車險專區「總覽」：和產物保險業務管理系統首頁同一份資料、同樣的算法（車險＋住火／商火／其他險） ========== */
function carTabs(){return `<div class="cotabs"><button class="${CARV==="home"?"on":""}" data-act="carV" data-v="home">總覽</button><button class="${CARV==="list"?"on":""}" data-act="carV" data-v="list">名冊</button></div>`}
function covToday(){return new Date(Date.now()+8*3600e3).toISOString().slice(0,10)}
function covDays(due){return Math.round((Date.parse(due)-Date.parse(covToday()))/864e5)}
// 續保天數：和產物保險業務管理系統 renewLeft 相同（保單常存續保後的新到期日，用今年這個月日算）
function covRenewLeft(due){const act=covDays(due);if(act<0)return act;const t=covToday(),y=+t.slice(0,4),md=String(due).slice(5).replace("02-29","02-28");
  let d=`${y}-${md}`;if(md.slice(0,2)!==t.slice(5,7)&&d<t)d=`${y+1}-${md}`;return Math.min(act,covDays(d))}
function covCat(x){return x.cat==="住火"||x.cat==="商火"?x.cat:"其他"}
function covItems(){if(!CHM)return [];
  const cars=(CHM.cars||[]).map(c=>({id:c.id,kind:"cars",k:"車險",name:c.name,sub:[c.plate,c.type].filter(Boolean).join("・"),due:c.due,done:!!c.done,premium:c.premium}));
  const pols=(CHM.pols||[]).map(c=>({id:c.id,kind:"policies",k:covCat(c),name:c.name,sub:[c.kind,c.target].filter(Boolean).join("・")||({住火:"住火",商火:"商火"}[covCat(c)]||"其他險"),due:c.due,done:!!c.done,premium:c.premium}));
  return [...cars,...pols].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.due||"")).map(x=>Object.assign(x,{left:covDays(x.due),rl:covRenewLeft(x.due)}))}
async function covLoad(force){if(CHM_BUSY)return;if(!force&&CHM_AT&&Date.now()-CHM_AT<(CHM?120000:30000))return; // 成功快取 2 分鐘；失敗 30 秒後才自動重試，避免一直重抓
  CHM_AT=Date.now();
  if(S.mode!=="cloud"||typeof FB==="undefined"||!FB||!FB.auth.currentUser){if(CHM_ERR!=="請先登入雲端帳號"){CHM_ERR="請先登入雲端帳號";if(S.view==="cars"&&CARV==="home"&&!M)render()}return}
  CHM_BUSY=true;
  try{const tk=await FB.auth.currentUser.getIdToken();
    const r=await fetch(ASST_API,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tk,"X-Stark-Crm":"1"},body:"{}"});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||("連線失敗 "+r.status));
    CHM={cars:j.cars||[],pols:j.pols||[],todos:j.todos||[],clients:j.clients||[]};CHM_ERR=""}
  catch(e){CHM_ERR=String(e&&e.message||e)}
  finally{CHM_BUSY=false;if(S.view==="cars"&&CARV==="home"&&!M)render()}}
async function covDone(btn,kind,id,name){if(!confirm(`確定「${name}」已完成續保？`))return;btn.disabled=true;
  try{const tk=await FB.auth.currentUser.getIdToken();
    const r=await fetch(ASST_API,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tk,"X-Stark-Crm":"1"},body:JSON.stringify({op:"done",kind,id,done:true})});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||("連線失敗 "+r.status));
    toast("已標記完成（產物保險業務管理系統同步更新）");await covLoad(true)}
  catch(e){btn.disabled=false;toast("標記失敗："+(e.message||e))}}
function covTag(rl){return rl<0?`<span class="tag r">過期 ${-rl} 天</span>`:rl===0?`<span class="tag r">今天到期</span>`:rl<=7?`<span class="tag y">剩 ${rl} 天</span>`:`<span class="tag">剩 ${rl} 天</span>`}
function vCarHome(){covLoad();
  const head=`<div class="top"><div><h1>車險管理專區</h1><div class="sub">總覽：和產物保險業務管理系統同一份資料，兩邊數字一致</div>${carTabs()}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="covRefresh">↻ 重新整理</button><a class="btn" href="https://stark-assistant-112f6.web.app/?app=1" target="_blank" rel="noopener">開啟產物保險業務管理系統</a></div></div>`;
  if(!CHM)return head+(CHM_ERR?`<div class="empty"><b>讀不到總覽資料</b>${esc(CHM_ERR)}</div>`:`<div class="empty"><b>讀取中…</b></div>`);
  const items=covItems(),today=covToday(),ym=today.slice(0,7),fmt=n=>Math.round(n).toLocaleString("zh-TW");
  const nextY=(+ym.slice(0,4)+1)+ym.slice(4),ymUse=items.some(x=>x.due.startsWith(ym))?ym:nextY;
  const thisM=items.filter(x=>x.due.startsWith(ymUse));
  const soon=items.filter(x=>!x.done&&x.rl>=0&&x.rl<=7).length,over=items.filter(x=>!x.done&&x.rl<0).length;
  const amt=thisM.filter(x=>x.done).reduce((s,x)=>s+(Number(x.premium)||0),0);
  const wd="日一二三四五六"[new Date(Date.now()+8*3600e3).getUTCDay()];
  const cm=+ym.slice(5,7);
  const by=Array.from({length:12},(_,i)=>{const m=((cm-1+i)%12)+1,mm=String(m).padStart(2,"0");const a=items.filter(x=>x.due.slice(5,7)===mm);
    const done=a.filter(x=>x.done).length,ov=a.filter(x=>!x.done&&x.rl<0).length;return {m,n:a.length,done,over:ov,wait:a.length-done-ov}});
  const max=Math.max(1,...by.map(b=>b.n)),pct=(v,n)=>n?Math.round(v/n*100):0;
  const bars=by.map((b,i)=>`<button class="cobar${i===0?" now":""}" data-act="covMonth" data-v="${b.m}" title="${b.m} 月續保 ${b.n} 件：已續保 ${b.done}、到期未續保 ${b.over}、未到期 ${b.wait}"><span class="v">${b.n||""}</span><span class="col" style="height:${Math.max(3,Math.round(b.n/max*100))}%">${b.done?`<i class="sd" style="height:${pct(b.done,b.n)}%"></i>`:""}${b.over?`<i class="so" style="height:${pct(b.over,b.n)}%"></i>`:""}${b.wait?`<i class="sw" style="height:${pct(b.wait,b.n)}%"></i>`:""}</span><span class="m">${b.m}月</span></button>`).join("");
  const up=items.filter(x=>!x.done&&x.rl<=30).sort((a,b)=>a.rl-b.rl).slice(0,8);
  const upHtml=up.length?up.map(x=>`<div class="coitem"><span class="cok k-${x.k}">${x.k==="其他"?"其他":x.k}</span><div style="flex:1;min-width:0"><b>${esc(x.name)}</b><div class="sub">${esc(x.sub)}・${esc(x.due.replace(/-/g,"/"))}</div></div>${covTag(x.rl)}<button class="btn" style="padding:5px 10px" data-act="covDone" data-kind="${x.kind}" data-id="${esc(x.id)}" data-n="${esc(x.name)}" title="標記已完成續保">✓</button></div>`).join(""):`<div class="sub" style="padding:14px 0">30 天內沒有要續保的保單</div>`;
  const todos=(CHM.todos||[]).filter(t=>!t.done).sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")||(a.time||"").localeCompare(b.time||"")).slice(0,5);
  const todoHtml=todos.length?todos.map(t=>`<div class="comini">☑︎ <div>${esc(t.content)}<div class="sub">${esc(t.due?t.due.replace(/-/g,"/"):"未定日期")} ${esc(t.time||"")}</div></div></div>`).join(""):`<div class="sub">沒有待辦</div>`;
  const bdl=b=>{if(!b.month||!b.day)return 1e9;const t=today,y=+t.slice(0,4),md=`${String(b.month).padStart(2,"0")}-${String(b.day).padStart(2,"0")}`;let d=`${y}-${md}`;if(d<t)d=`${y+1}-${md}`;return covDays(d)};
  const bd=(CHM.clients||[]).map(b=>Object.assign({},b,{l:bdl(b)})).filter(b=>b.l<=30).sort((a,b)=>a.l-b.l).slice(0,5);
  const bdHtml=bd.length?bd.map(b=>`<div class="comini">🎂 <div>${esc(b.name)}<div class="sub">${b.month}/${b.day}${b.l===0?"・今天":"・"+b.l+" 天後"}</div></div></div>`).join(""):`<div class="sub">30 天內沒有客戶生日</div>`;
  const cnt=k=>k==="車險"?(CHM.cars||[]).length:(CHM.pols||[]).filter(x=>covCat(x)===k).length;
  const kpi=(cls,n,l,act,v)=>`<button class="cokpi ${cls}" data-act="${act}"${v!=null?` data-v="${v}"`:""}><div class="v">${n}</div><div class="l">${l}</div></button>`;
  return head+`<div class="sub" style="margin:-4px 0 12px">${today.replace(/-/g,"/")}（${wd}）${CHM_BUSY?"・更新中…":""}${CHM_ERR?`・<span style="color:var(--bad)">${esc(CHM_ERR)}</span>`:""}</div>
    <div class="cokpis">${kpi("",thisM.length,`本月到期・已完成 ${thisM.filter(x=>x.done).length}`,"covMonth",+ymUse.slice(5,7))}${kpi(soon?"warn":"",soon,"7 天內到期","covList")}${kpi(over?"bad":"",over,"已過期未完成","covList")}${kpi("",fmt(amt),"本月已續保（元）","covMonth",+ymUse.slice(5,7))}</div>
    <div class="cogrid"><div>
      <div class="card"><div class="coct"><b>每月續保件數</b><span class="sub">點月份看名冊</span></div><div class="cobars">${bars}</div><div class="colegend"><span class="lw">未到期</span><span class="ld">已續保</span><span class="lo">到期未續保</span></div></div>
      <div class="card"><div class="coct"><b>30 天內待續保</b><button class="btn" style="padding:5px 10px" data-act="covList">看全部 →</button></div>${upHtml}</div>
    </div><div>
      <div class="card"><div class="coct"><b>名冊</b></div><div class="coquick">${["車險","住火","商火","其他"].map(k=>`<div class="coqa"><span class="cok k-${k}">${k==="其他"?"其他險":k}</span><b>${cnt(k)}</b> 筆</div>`).join("")}</div></div>
      <div class="card"><div class="coct"><b>快速操作</b></div><div class="coquick">
        <button class="coqa" data-act="carNew">＋ 新增車險</button><button class="coqa" data-act="carPull">🔄 從車險管理助手更新</button>
        <button class="coqa" data-act="covList">📋 車險名冊</button><a class="coqa" href="https://stark-assistant-112f6.web.app/?app=1" target="_blank" rel="noopener">↗ 產物保險業務管理系統</a></div></div>
      <div class="card"><div class="coct"><b>待辦</b></div>${todoHtml}</div>
      <div class="card"><div class="coct"><b>30 天內客戶生日</b></div>${bdHtml}</div>
    </div></div>`}

/* ========== 車險專區：從 LINE 車險管理助手更新（以 CRM 登入身分讀取綁定這個帳號的車險名冊與客戶） ========== */
const ASST_API="https://asia-east1-stark-crm-112f6.cloudfunctions.net/assistantApi";
function carPlateKey(s){return String(s||"").toUpperCase().replace(/[^0-9A-Z]/g,"")}
function carYmdToRoc(s,addY){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));if(!m)return "";return `${+m[1]+(addY||0)-1911}/${m[2]}/${m[3]}`}
function carBlank(v){v=String(v==null?"":v).trim();return !v||v.includes("*")}
// 把車險管理助手的資料併進車險專區：同一台車（原本互相帶過的、或車牌相同）只補空白或含＊的欄位，CRM 已有的資料不蓋掉；沒有的車新增
function carMergeAsst(cars,clients,mine){
  const out=[],now=Date.now();let added=0,updated=0,skipped=0;
  const byId=new Map(mine.map(c=>[c.id,c])),byAsst=new Map(),byPlate=new Map();
  mine.forEach(c=>{if(c.asstCarId)byAsst.set(c.asstCarId,c);const k=carPlateKey(c.plate);if(k&&!String(c.plate).includes("*")&&!byPlate.has(k))byPlate.set(k,c)});
  const cliBy=new Map();clients.forEach(b=>{const n=String(b.name||"").trim();if(!n)return;cliBy.set(n,cliBy.has(n)?null:b)}); // 同名兩位以上就不猜
  const groups=new Map(); // 同一車牌的強制、任意分開記的，併成一台（到期日取最晚）
  cars.forEach(a=>{const k=carPlateKey(a.plate);if(!k||!/^\d{4}-\d{2}-\d{2}$/.test(a.due||"")){skipped++;return}const g=groups.get(k);if(!g)groups.set(k,{a,ids:[a.id],types:[a.type],crm:a.crmCarId,co:a.company||""});else{g.ids.push(a.id);g.types.push(a.type);if(a.due>g.a.due){g.a=a;if(a.company)g.co=a.company}if(!g.co&&a.company)g.co=a.company;if(!g.crm&&a.crmCarId)g.crm=a.crmCarId}});
  const touched=new Set(),ign=new Set((S.profile&&S.profile.carAsstIgnore)||[]);
  groups.forEach((g,k)=>{const a=g.a;
    let c=(g.crm&&byId.get(g.crm))||g.ids.map(i=>byAsst.get(i)).find(Boolean)||byPlate.get(k);
    if(!c&&(g.crm||g.ids.some(i=>ign.has(i)))){skipped++;return} // 這台原本是 CRM 帶過去的、CRM 這邊已經刪掉：不再加回來
    const cli=cliBy.get(String(a.name||"").trim());
    const phone=cli&&cli.phone?cli.phone:"",birth=cli&&cli.year&&cli.month&&cli.day?`${cli.year-1911}/${String(cli.month).padStart(2,"0")}/${String(cli.day).padStart(2,"0")}`:"";
    const kinds=[...new Set(g.types.filter(Boolean))].join("、");
    if(c){if(touched.has(c.id))return;touched.add(c.id);const n=clone(c);let ch=false;
      const fill=(f,v)=>{if(v&&carBlank(n[f])&&n[f]!==v){n[f]=v;ch=true}};
      fill("name",a.name);fill("plate",a.plate);fill("company",g.co);if(carBlank(n.end)){fill("end",carYmdToRoc(a.due));if(carBlank(n.start))fill("start",carYmdToRoc(a.due,-1))}fill("phone",phone);fill("birth",birth);
      if(n.asstCarId!==a.id){n.asstCarId=a.id;ch=true}
      if(ch){n.updated=now;out.push(n);updated++}}
    else{const m=+a.due.slice(5,7);
      out.push({id:"car_"+uid(),type:"carpolicy",kind:"車險",name:a.name||"",plate:a.plate||"",company:g.co,month:m,start:carYmdToRoc(a.due,-1),end:carYmdToRoc(a.due),phone,birth,items:[],total:0,
        note:`從車險管理助手帶入${kinds?"；險種："+kinds:""}${a.done?"；車險管理助手已標記完成"+(a.premium?"，續保金額 "+a.premium+" 元":""):""}`,src:"LINE 車險管理助手",asstCarId:a.id,updated:now});added++}});
  return {out,added,updated,skipped,total:cars.length};
}
async function carPullAsst(btn){
  if(S.mode!=="cloud"||!FB||!FB.auth.currentUser){toast("請先登入雲端帳號");return}
  if(btn){btn.disabled=true;btn.textContent="更新中…"}
  try{const tk=await FB.auth.currentUser.getIdToken();
    const r=await fetch(ASST_API,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tk,"X-Stark-Crm":"1"},body:"{}"});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||("連線失敗 "+r.status));
    const res=carMergeAsst(j.cars||[],j.clients||[],S.cars||[]);
    S.cars=S.cars||[];res.out.forEach(c=>{const i=S.cars.findIndex(x=>x.id===c.id);if(i>=0)S.cars[i]=c;else S.cars.push(c)});
    render();await Promise.all(res.out.map(c=>writeDoc(c.id,clone(c))));
    toast(res.added||res.updated?`已更新：新增 ${res.added} 台、補齊 ${res.updated} 台`:"已是最新，沒有要更新的資料");
  }catch(e){toast("更新失敗："+(e.message||e))}
  finally{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent="🔄 從車險管理助手更新"}}
}

/* ========== 公文專區：保險公司公文（存在 Firestore circulars／circularPages，只有已開通帳號讀得到，管理員才能新增） ========== */
const CIRC_CO_ORDER=["國泰人壽","台灣人壽","全球人壽","安聯人壽","新光人壽","保誠人壽","元大人壽","友邦人壽","臺銀人壽","第一金人壽","凱基人壽","富邦人壽","南山人壽","遠雄人壽","三商美邦人壽","中國人壽","宏泰人壽","法國巴黎人壽"];
function circCoRank(c){const i=CIRC_CO_ORDER.indexOf(c);return i<0?99:i}
function circFs(){return (typeof FB!=="undefined"&&FB&&FB.fs&&S.mode==="cloud")?FB.fs:null}
async function loadCircs(force){const fs=circFs();if(!fs||CIRC_BUSY)return;if(!force&&Date.now()-CIRC_AT<5*60000)return;CIRC_AT=Date.now();CIRC_BUSY=true;
  try{const q=await fs.collection("circulars").get();const arr=q.docs.map(d=>Object.assign({id:d.id},d.data())).filter(x=>!x.hidden);
    arr.sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||circCoRank(a.co)-circCoRank(b.co));
    const ch=JSON.stringify(arr)!==JSON.stringify(CIRCS);CIRCS=arr;CIRC_ERR="";if(ch&&(S.view==="clients"||S.view==="circulars")&&!M)render()}
  catch(e){CIRC_ERR=String(e&&e.code||e&&e.message||e);if(S.view==="circulars"&&!M)render()}finally{CIRC_BUSY=false}}
function circMd(d){d=String(d||"");return d.length>=10?(+d.slice(5,7))+"/"+(+d.slice(8,10)):d}
function circRoc(d){d=String(d||"");return d.length>=10?(+d.slice(0,4)-1911)+"/"+d.slice(5,7)+"/"+d.slice(8,10):d}
/* 跑馬燈只放「還沒過期限」或 45 天內發的公文；依保險公司分組 */
function circLive(){const today=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000).toISOString().slice(0,10);const old=new Date(Date.now()-45*864e5).toISOString().slice(0,10);
  return (CIRCS||[]).filter(x=>(x.deadline&&x.deadline>=today)||String(x.date||"")>=old)}
function vCircMarquee(){loadCircs();const live=circLive();if(!live.length)return "";
  const by={};live.forEach(x=>{(by[x.co]=by[x.co]||[]).push(x)});const cos=Object.keys(by).sort((a,b)=>circCoRank(a)-circCoRank(b)||a.localeCompare(b));
  const seg=cos.map(co=>`<b class="cmq-co">【${esc(co)}】</b>`+by[co].map(x=>esc(x.marquee||x.title||"")).join("；")).join("　　");
  const plain=cos.map(co=>co+by[co].map(x=>x.marquee||x.title||"").join("")).join("");const dur=Math.max(30,Math.round(plain.length*0.38));
  return `<a class="dmq dmq-cc" href="#circulars" title="點一下到公文專區"><span class="dmq-l">📄 公文快訊</span><span class="dmq-w"><span class="dmq-t" style="animation-duration:${dur}s"><span>${seg}</span><span aria-hidden="true">${seg}</span></span></span></a>`}
function vCirculars(){loadCircs();const all=CIRCS||[];
  const cos=[...new Set(all.map(x=>x.co))].sort((a,b)=>circCoRank(a)-circCoRank(b)||a.localeCompare(b));
  const list=all.filter(x=>(!CIRC_CO||x.co===CIRC_CO)&&(!CIRC_Q||[x.co,x.title,x.summary,x.no,(x.points||[]).join(" ")].join(" ").toLowerCase().includes(CIRC_Q.toLowerCase())));
  const today=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000).toISOString().slice(0,10);
  const card=x=>`<div class="card circ"><div class="circ-h"><span class="circ-co" style="color:${coColor(x.co)}">${coBadge(x.co,26)}<b>${esc(x.co||"")}</b></span><span class="sub circ-d">${esc(circRoc(x.date))}${x.no?"・"+esc(x.no):""}</span>${x.deadline&&x.deadline>=today?`<span class="tag r">⏰ ${esc(circRoc(x.deadline))} 前</span>`:""}</div>
    <div class="circ-t">${esc(x.title||"")}</div>${x.summary?`<div class="sub" style="margin:4px 0">${esc(x.summary)}</div>`:""}
    ${(x.points||[]).length?`<ul class="circ-p">${x.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`:""}
    <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-act="circView" data-id="${esc(x.id)}">👁 看公文（${+x.pages||1} 頁）</button><button class="btn sm" data-act="circDl" data-id="${esc(x.id)}">⬇ 下載</button>${S.isAdmin?`<button class="btn sm ghost" data-act="circDel" data-id="${esc(x.id)}">🗑 刪除</button>`:""}</div></div>`;
  return `<div class="top ptop"><div><h1>公文專區</h1><div class="sub">保險公司公文 ${all.length} 份${list.length!==all.length?`・符合 ${list.length} 份`:""}</div></div>
    <div class="row pact">${S.isAdmin?`<label class="btn pri">＋ 新增公文<input type="file" id="circFile" accept="image/*,application/pdf" multiple style="display:none"></label>`:""}</div></div>
    ${S.mode!=="cloud"?`<div class="empty">公文專區要登入雲端帳號才看得到</div>`:CIRC_ERR&&!all.length?`<div class="empty"><b>公文暫時讀不到</b><div class="sub">${esc(CIRC_ERR)}</div></div>`:`
    <div class="sbar"><span class="sbi">🔍</span><input class="inp search" id="circQ" placeholder="搜尋公司、主旨、文號…" value="${esc(CIRC_Q)}" autocomplete="off"></div>
    <div class="chips hs"><button class="chip ${!CIRC_CO?"on":""}" data-act="circCo" data-v="">全部</button>${cos.map(c=>`<button class="chip ${CIRC_CO===c?"on":""}" data-act="circCo" data-v="${esc(c)}"><span class="circ-chip">${coBadge(c,16)}${esc(c)}</span></button>`).join("")}</div>
    ${list.length?`<div class="circs">${list.map(card).join("")}</div>`:`<div class="empty">${CIRCS?"沒有符合的公文":"讀取中…"}</div>`}`}`}
async function circPages(id){if(CIRC_IMG[id])return CIRC_IMG[id];const fs=circFs();const x=(CIRCS||[]).find(c=>c.id===id);const n=Math.max(1,+(x&&x.pages)||1);
  const docs=await Promise.all(Array.from({length:n},(_,i)=>fs.collection("circularPages").doc(id+"_p"+(i+1)).get()));
  const imgs=docs.filter(d=>d.exists).map(d=>d.data().img).filter(circImgOk);CIRC_IMG[id]=imgs;return imgs}
function circImgOk(s){return typeof s==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)}
function circName(x,i,n){return `${x.date||""}_${x.co||""}_${String(x.title||"公文").replace(/[\\/:*?"<>|\s]+/g,"").slice(0,24)}${n>1?"_p"+(i+1):""}.jpg`}
async function openCirc(id){const x=(CIRCS||[]).find(c=>c.id===id);if(!x)return;const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:860px"><div class="mh"><b>📄 ${esc(x.co||"")}｜${esc(x.title||"")}</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" style="max-height:78vh;overflow:auto" data-body><div class="sub">讀取中…</div></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelector("[data-x]").onclick=()=>box.remove();box.querySelector(".mask").onclick=ev=>{if(ev.target===ev.currentTarget)box.remove()};
  try{const imgs=await circPages(id);box.querySelector("[data-body]").innerHTML=imgs.length?imgs.map((s,i)=>`<img src="${s}" alt="第 ${i+1} 頁" style="width:100%;display:block;margin:0 0 10px;border:1px solid var(--line);border-radius:6px">`).join("")+`<div class="row" style="justify-content:center"><button class="btn" data-act="circDl" data-id="${esc(id)}">⬇ 下載</button></div>`:`<div class="empty">這份公文沒有圖檔</div>`}
  catch(e){box.querySelector("[data-body]").innerHTML=`<div class="empty">讀不到公文：${esc(String(e&&e.message||e))}</div>`}}
async function dlCirc(id){const x=(CIRCS||[]).find(c=>c.id===id);if(!x)return;try{toast("準備下載…");const imgs=await circPages(id);
  imgs.forEach((s,i)=>setTimeout(()=>{const a=document.createElement("a");a.href=s;a.download=circName(x,i,imgs.length);document.body.appendChild(a);a.click();a.remove()},i*400))}catch(e){toast("下載失敗："+(e&&e.message||e))}}
function delCirc(id){const x=(CIRCS||[]).find(c=>c.id===id);const fs=circFs();if(!x||!S.isAdmin||!fs)return;
  confirmBox(`確定刪除「${x.co}｜${x.title}」這份公文？`,async()=>{try{const n=Math.max(1,+x.pages||1);const bt=fs.batch();bt.delete(fs.collection("circulars").doc(id));for(let i=1;i<=n;i++)bt.delete(fs.collection("circularPages").doc(id+"_p"+i));await bt.commit();delete CIRC_IMG[id];toast("已刪除");loadCircs(true)}catch(e){toast("刪除失敗："+(e&&e.code||e&&e.message||e))}})}
/* 圖片縮成寬 1100px 的 JPEG，單頁控制在 700KB 內（Firestore 單筆上限 1MB） */
async function circShrink(file){const url=URL.createObjectURL(file);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
  let w=Math.min(1100,im.naturalWidth),q=0.82,out="";for(let t=0;t<6;t++){const h=Math.round(im.naturalHeight*w/im.naturalWidth);const cv=document.createElement("canvas");cv.width=w;cv.height=h;const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);out=cv.toDataURL("image/jpeg",q);if(out.length<700000)break;q-=0.1;w=Math.round(w*0.85)}if(out.length>900000)throw new Error("單頁圖檔過大，請裁切後再上傳");return out}finally{URL.revokeObjectURL(url)}}
const CIRC_PROMPT=`你是台灣保險經紀公司的行政助理。附件是同一份保險公司公文（可能多頁）。請讀出重點，只回傳一個 JSON 物件，不要其他文字：
{"co":"發文的保險公司簡稱，例如 台灣人壽、全球人壽、保誠人壽","date":"發文日期 YYYY-MM-DD（民國年加1911）","no":"發文字號，沒有就空字串","title":"主旨濃縮成一句（30字內）","summary":"給業務員看的一句話重點（50字內）","marquee":"跑馬燈用的一句話（25字內，含最重要的日期）","deadline":"業務員最需要注意的截止或生效日 YYYY-MM-DD，沒有就空字串","points":["須注意的事項，每點一句，最多6點"]}
規則：日期一律轉西元；看不清楚的欄位填空字串，不要猜。`;
async function circAdd(files){if(!S.isAdmin||!files.length)return;const fs=circFs();if(!fs){toast("要登入雲端帳號");return}
  const imgs=[];const blobs=[];toast("讀取圖檔…");
  try{for(const f of files){if(imgs.length>=10)break;if(f.type==="application/pdf"){for(const b of await pdfToImages(f)){if(imgs.length>=10)break;blobs.push(b);imgs.push(await circShrink(b))}}else{blobs.push(f);imgs.push(await circShrink(f))}}}
  catch(e){toast(String(e&&e.message||e));return}
  if(!imgs.length)return;if(files.length>10||imgs.length>=10)toast("單份公文最多 10 頁，只取前 10 頁");
  let d={};try{toast("Gemini 讀公文重點中…");d=await aiExtract(blobs.slice(0,4),CIRC_PROMPT)||{}}catch(e){toast("Gemini 沒讀到，請手動填");d={}}
  const box=document.createElement("div");const F=(k,l,v)=>`<label class="fld"><span>${l}</span><input class="inp" data-k="${k}" value="${esc(v||"")}"></label>`;
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:640px"><div class="mh"><b>＋ 新增公文（${imgs.length} 頁）</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" style="max-height:70vh;overflow:auto">
    ${F("co","保險公司",d.co)}${F("date","發文日期（YYYY-MM-DD）",d.date)}${F("no","發文字號",d.no)}${F("title","主旨",d.title)}${F("summary","一句話重點",d.summary)}${F("marquee","跑馬燈文字",d.marquee)}${F("deadline","須注意日期（YYYY-MM-DD，可空白）",d.deadline)}
    <label class="fld"><span>須注意事項（一行一點）</span><textarea class="inp" data-k="points" rows="6">${esc((d.points||[]).join("\n"))}</textarea></label>
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" data-save>儲存</button></div></div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelector("[data-x]").onclick=()=>box.remove();
  box.querySelector("[data-save]").onclick=async ev=>{const v={};box.querySelectorAll("[data-k]").forEach(i=>v[i.dataset.k]=i.value.trim());
    if(!v.co||!/^\d{4}-\d{2}-\d{2}$/.test(v.date)||!v.title){toast("保險公司、發文日期、主旨要填");return}if(v.deadline&&!/^\d{4}-\d{2}-\d{2}$/.test(v.deadline)){toast("須注意日期格式不對");return}
    ev.target.disabled=true;try{const ref=fs.collection("circulars").doc();const id=ref.id;
      const bt=fs.batch();for(let i=0;i<imgs.length;i++)bt.set(fs.collection("circularPages").doc(id+"_p"+(i+1)),{cid:id,n:i+1,img:imgs[i]});
      bt.set(ref,{co:v.co,date:v.date,no:v.no,title:v.title,summary:v.summary,marquee:v.marquee||v.title,deadline:v.deadline,points:v.points.split("\n").map(s=>s.trim()).filter(Boolean),pages:imgs.length,createdAt:new Date().toISOString()});await bt.commit();
      box.remove();toast("已新增公文");loadCircs(true)}catch(e){ev.target.disabled=false;toast("儲存失敗："+(e&&e.code||e&&e.message||e))}}}

/* ========== 財務試算：儲蓄險 IRR、房貸、退休缺口（純計算，不存任何客戶資料） ========== */
let FIN={tab:"irr",
  irr:{prem:100000,pay:6,yr:10,amt:650000,cash:0,from:7},
  loan:{amt:1000,rate:2.2,yr:30,grace:0},
  ret:{now:45,ret:65,end:85,exp:40000,inf:2,have:200,pen:20000,r1:4,r2:2}};
const FINF={
  irr:[["prem","每年保費（元）",1],["pay","繳費年期（年）",1],["yr","第幾年底領回",1],["amt","該年底領回金額（元）",1],["cash","每年生存金（元，沒有填 0）",1],["from","生存金從第幾年底開始領",1]],
  loan:[["amt","貸款金額（萬元）",1],["rate","年利率（%）",.01],["yr","貸款年限（年）",1],["grace","寬限期（年）",1]],
  ret:[["now","目前年齡",1],["ret","預計退休年齡",1],["end","規劃到幾歲",1],["exp","退休後每月生活費（元，以現在物價）",1],["inf","通貨膨脹率（%）",.1],["have","目前已準備（萬元）",1],["pen","退休後每月可領年金（元，勞保勞退等）",1],["r1","退休前投資報酬率（%）",.1],["r2","退休後投資報酬率（%）",.1]]};
function finNpv(fl,r){return fl.reduce((a,f)=>a+f[1]/Math.pow(1+r,f[0]),0)}
/* 內部報酬率：保費年初繳、領回年底給；二分法求解，算不出來回傳 null */
function finIrr(d){
  const pay=Math.round(num(d.pay)),yr=Math.round(num(d.yr)),from=Math.max(1,Math.round(num(d.from)));
  if(!(num(d.prem)>0)||num(d.amt)<0||num(d.cash)<0||pay<1||yr<pay||yr>120)return null;
  const fl=[];for(let t=0;t<pay;t++)fl.push([t,-num(d.prem)]);
  for(let t=from;t<=yr;t++)if(num(d.cash))fl.push([t,num(d.cash)]);
  fl.push([yr,num(d.amt)]);
  const got=fl.filter(f=>f[1]>0).reduce((a,f)=>a+f[1],0),paid=num(d.prem)*pay;
  let lo=-.95,hi=1;if(!(got>0)||finNpv(fl,lo)<0||finNpv(fl,hi)>0)return {irr:null,paid,got};
  for(let i=0;i<200;i++){const m=(lo+hi)/2;if(finNpv(fl,m)>0)lo=m;else hi=m}
  return {irr:(lo+hi)/2,paid,got};
}
/* 房貸：寬限期只繳息，之後本息平均或本金平均攤還 */
function finLoan(d){
  const P=num(d.amt)*1e4,i=num(d.rate)/1200,N=Math.round(num(d.yr)*12),g=Math.round(num(d.grace)*12),n=N-g;
  if(!(P>0)||i<0||n<1||g<0||N>600)return null;
  const pm=i?P*i/(1-Math.pow(1+i,-n)):P/n,gi=P*i;
  return {g,gi,pm,int1:gi*g+pm*n-P,first:P/n+P*i,last:P/n*(1+i),int2:gi*g+P*i*(n+1)/2};
}
/* 退休缺口：生活費逐年隨通膨增加，年金以固定金額計（保守） */
function finRet(d){
  const n=num(d.ret)-num(d.now),y=Math.round(num(d.end)-num(d.ret));
  if(n<0||y<1||y>80||n>90)return null;
  const g=num(d.inf)/100,r1=num(d.r1)/100,r2=num(d.r2)/100;if(g<=-1||r1<=-1||r2<=-1)return null;
  const exp=num(d.exp)*Math.pow(1+g,n);let need=0;
  for(let k=0;k<y;k++)need+=Math.max(0,exp*Math.pow(1+g,k)-num(d.pen))*12/Math.pow(1+r2,k);
  const have=num(d.have)*1e4*Math.pow(1+r1,n),gap=Math.max(0,need-have),m=Math.round(n*12),im=Math.pow(1+r1,1/12)-1;
  return {n,y,exp,need,have,gap,save:!gap?0:m<1?null:Math.abs(im)<1e-12?gap/m:gap*im/(Math.pow(1+im,m)-1)};
}
function finOut(){
  const d=FIN[FIN.tab],Y=v=>fmt(Math.round(v))+" 元",W=v=>fmt(Math.round(v/1e4))+" 萬";
  const box=(big,lab,rows,note)=>`<div class="finbig"><span>${lab}</span><b>${big}</b></div><table class="tbl fint"><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="r">${r[1]}</td></tr>`).join("")}</tbody></table>${note?`<div class="hint">${note}</div>`:""}`;
  const bad=t=>`<div class="empty"><b>這組數字算不出來</b>${t}</div>`;
  if(FIN.tab==="irr"){const r=finIrr(d);if(!r)return bad("請確認保費大於 0、領回金額不是負數，而且領回年度不早於繳費期滿");
    return box(r.irr==null?"無法計算":(r.irr*100).toFixed(2)+"%","內部報酬率（IRR，年複利）",[["總繳保費",Y(r.paid)],["總領回",Y(r.got)],["領回減總繳",Y(r.got-r.paid)]],"保費以每年年初繳、領回以年底給付計算。領回金額請用建議書上的保證金額；宣告利率或分紅不是保證，要另外說明。")}
  if(FIN.tab==="loan"){const r=finLoan(d);if(!r)return bad("請確認貸款金額，以及寬限期短於貸款年限");
    return box(Y(r.pm),r.g?"寬限期後每月應繳（本息平均）":"每月應繳（本息平均）",[...(r.g?[["寬限期每月利息",Y(r.gi)]]:[]),["本息平均：總利息",W(r.int1)],["本金平均：第一期",Y(r.first)],["本金平均：最後一期",Y(r.last)],["本金平均：總利息",W(r.int2)]],"以固定利率估算，實際以銀行核貸條件為準。")}
  const r=finRet(d);if(!r)return bad("請確認年齡順序：目前 ≤ 退休 ＜ 規劃終點");
  return box(r.gap?(r.save==null?W(r.gap):Y(r.save)):"已足夠",r.gap?(r.save==null?"退休金缺口（退休時價值）":"從現在起每月要準備"):"退休準備",[["距離退休",r.n+" 年"],["退休第一年每月生活費（含通膨）",Y(r.exp)],[`退休時需要準備（領 ${r.y} 年，已扣年金）`,W(r.need)],["目前準備金到退休時",W(r.have)],["缺口（退休時價值）",W(r.gap)]],"報酬率是假設值，不代表保證收益。年金以固定金額估算，沒有計入調升。");
}
function vFin(){
  const d=FIN[FIN.tab];
  return `<div class="top ptop"><div><h1>財務試算</h1><div class="sub">面談時快速試算，數字不會儲存</div></div></div>
  <div class="seg fseg">${[["irr","儲蓄險 IRR"],["loan","房屋貸款"],["ret","退休缺口"]].map(([k,n])=>`<button class="btn ${FIN.tab===k?"on":""}" data-act="finTab" data-v="${k}">${n}</button>`).join("")}</div>
  <div class="fgrid"><div class="card"><div class="form finf">${FINF[FIN.tab].map(([k,n,st])=>`<label>${n}<input class="inp" type="number" min="0" step="${st===1?"any":st}" inputmode="decimal" data-fin="${k}" value="${esc(d[k])}"></label>`).join("")}</div></div>
  <div class="card" id="finOut" aria-live="polite">${finOut()}</div></div>
  <div class="hint" style="margin-top:10px">試算結果僅供溝通參考，不是報價，也不是投資建議。</div>`;
}
