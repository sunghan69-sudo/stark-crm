/* 史塔克CRM｜畫面渲染：市場、總覽、跑馬燈、客戶列表、提醒、怎麼賠、名片、設定
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";

/* ========== 渲染 ========== */
function render(){
  const nav=document.getElementById("nav");
  const pendN=S.isAdmin?(S.apps||[]).filter(a=>a.status==="pending"&&!(S.members||{})[a.uid]).length+(S.resets||[]).filter(a=>a.status==="pending").length+(S.repairs||[]).length:0;
  const navA=v=>`<a href="#${v.id}" class="${S.view===v.id?"on":""}"><span class="ic">${svgIc(NAVIC[v.id])||v.ic}</span><span class="nlbl"><span class="nf">${v.n}</span><span class="ns">${v.s||v.n}</span></span>${v.id==="admin"&&pendN?`<span class="nbadge">${pendN}</span>`:""}</a>`;
  const navV=VIEWS.filter(v=>(v.id!=="admin"||S.isAdmin)&&(v.id!=="products"||canProd())&&(v.id!=="invrep"||canInv()));
  const navM=navV.filter(v=>v.more),navCur=navM.find(v=>v.id===S.view);
  const navDD=navM.length?`<div class="navmore${navMoreOpen?" open":""}${navCur?" act":""}"><button type="button" class="navmb" data-navmore="1" aria-expanded="${navMoreOpen?"true":"false"}"><span class="ic">${svgIc("menu")}</span><span class="nlbl"><span class="nf">其他連結${navCur?"：<b>"+navCur.n+"</b>":""}</span><span class="ns">其他</span></span><span class="navcaret">▾</span></button><div class="navsub">${navM.map(navA).join("")}</div></div>`:"";
  const navI=navV.findIndex(v=>v.id==="setup");
  nav.innerHTML=navV.filter(v=>!v.more).map((v,i,a)=>(v.id==="setup"?navDD:"")+navA(v)).join("")+(navI<0?navDD:"")+(S.mode==="cloud"&&S.uid&&!S.isAdmin?`<button type="button" class="navout" data-act="repair"><span class="ic">🛠</span><span class="nlbl"><span class="nf">報修</span><span class="ns">報修</span></span></button>`:"")+(S.mode==="cloud"&&S.uid?`<button type="button" class="navout" data-act="logout" title="${esc(S.email||"")}"><span class="ic">${svgIc("logout")}</span><span class="nlbl"><span class="nf">登出</span><span class="ns">登出</span></span></button>`:"");
  if(navMoreOpen)navMorePos();
  /* 手機底部圖示選單：常用 4 個＋「選單」打開完整側欄 */
  const tb=document.getElementById("tabbar");
  if(tb){const tv=["dashboard","clients","cars","circulars"].map(id=>navV.find(v=>v.id===id)).filter(Boolean);
    tb.innerHTML=tv.map(v=>`<a href="#${v.id}" class="${S.view===v.id?"on":""}">${svgIc(NAVIC[v.id])}<span>${v.s||v.n}</span></a>`).join("")+`<button type="button" data-navtoggle="1" class="${tv.some(v=>v.id===S.view)?"":"on"}">${svgIc("menu")}<span>選單</span></button>`}
  document.getElementById("brandSub").textContent=S.profile.agent?"Stark Insurance CRM｜"+S.profile.agent:"Stark Insurance CRM";
  const m=document.getElementById("main");
  document.body.classList.toggle("gate",S.mode==="setup"||S.mode==="login"||S.mode==="gate");
  if(S.mode==="gate"){m.innerHTML=vGate();return}
  if(S.mode==="setup"){m.innerHTML=vSetupCloud();return}
  if(S.mode==="login"){m.innerHTML=S.authMode==="reset"?vReset():vLogin();return}
  if(S.mode==="loading"||(S.mode==="cloud"&&!S.loaded)){m.innerHTML=`<div class="empty"><b>載入中…</b>正在讀取你的客戶資料</div>`;return}
  const banner=S.mode==="local"?`<div class="banner">💾 目前為<b>本機模式</b>：資料只存在這台裝置。到「設定」可以改用雲端同步，或匯出備份。</div>`:"";
  if(S.view==="products"&&!canProd())S.view="dashboard";if(S.view==="invrep"&&!canInv())S.view="dashboard";
  const fn={dashboard:vDash,clients:vClients,reminders:vRem,claims:vClaims,fincalc:vFin,services:vSvc,ecard:vCard,marketing:vMkt,compare:vCompare,invrep:vInv,cars:vCars,circulars:vCirculars,setup:vSetup,products:vProducts,admin:vAdmin}[S.view]||vDash;
  const pendN2=S.isAdmin&&S.view!=="admin"?(S.apps||[]).filter(a=>a.status==="pending"&&!(S.members||{})[a.uid]).length+(S.resets||[]).filter(a=>a.status==="pending").length+(S.repairs||[]).length:0;
  m.innerHTML=banner+(pendN2?`<a href="#admin" class="banner" style="display:block;background:#fff4e5;border-color:#f7d9a8;color:#8a4b00;text-decoration:none">🔔 有 ${pendN2} 件申請（加入／重設密碼）等待你覆核，點這裡處理 ›</a>`:"")+fn();
}
/* 選單「其他連結」下拉：桌機頂部選單會水平捲動，所以下拉用 fixed 定位對齊按鈕 */
function navMorePos(){const w=document.querySelector(".navmore"),sub=w&&w.querySelector(".navsub"),b=w&&w.querySelector(".navmb");if(!sub)return;
  if(window.matchMedia("(min-width:901px)").matches){const r=b.getBoundingClientRect();sub.style.top=Math.round(r.bottom+6)+"px";sub.style.left=Math.round(Math.min(r.left,window.innerWidth-sub.offsetWidth-12))+"px"}else{sub.style.top="";sub.style.left=""}}
function navMoreSet(open){navMoreOpen=!!open;const w=document.querySelector(".navmore");if(!w)return;w.classList.toggle("open",navMoreOpen);const b=w.querySelector(".navmb");if(b)b.setAttribute("aria-expanded",navMoreOpen?"true":"false");if(navMoreOpen)navMorePos()}
/* ========== 市場快訊（資料由 GitHub Actions 每日更新到 data 分支） ========== */
const MKT_URL="https://raw.githubusercontent.com/sunghan69-sudo/stark-crm/data/market.json";
let MKT=null,mktAt=0;
async function loadMarket(force){if(!force&&Date.now()-mktAt<20*60*1000)return;mktAt=Date.now();
  try{const r=await fetch(MKT_URL+"?t="+Math.floor(Date.now()/600000),{cache:"no-store"});if(!r.ok)return;const j=await r.json();MKT=j;try{localStorage.setItem("stark-mkt",JSON.stringify(j))}catch(e){}
    if(S.view==="dashboard"&&!M&&(S.mode==="cloud"||S.mode==="local"))render()}catch(e){}}
function mktChg(q){if(!q||q.chg==null)return"";const up=q.chg>0,dn=q.chg<0;const cls=up?"mup":dn?"mdn":"mfl";
  return `<span class="${cls}">${up?"▲":dn?"▼":"－"}${mktPrice(Math.abs(q.chg))}${q.pct!=null?`（${up?"+":dn?"-":""}${Math.abs(q.pct).toFixed(2)}%）`:""}</span>`}
function mktPrice(v){return v==null?"—":Number(v).toLocaleString("en-US",{maximumFractionDigits:2})}
/* 台股即時（鉅亨網報價 API，盤中每 30 秒更新） */
const TWRT_SYMS=[["TWS:TSE01:INDEX","加權指數"],["TWS:OTC01:INDEX","櫃買指數"],["TWS:2330:STOCK","台積電"],["TWS:2317:STOCK","鴻海"],["TWS:2454:STOCK","聯發科"],["TWS:2308:STOCK","台達電"],["TWS:2382:STOCK","廣達"]];
let TWRT=null,twrtAt=0,twrtTimer=null;
function twOpenNow(){const d=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000);const w=d.getDay(),m=d.getHours()*60+d.getMinutes();return w>=1&&w<=5&&m>=540&&m<=815}
async function loadTwRt(force){const gap=twOpenNow()?25000:10*60000;if(!force&&Date.now()-twrtAt<gap)return;twrtAt=Date.now();
  try{const r=await fetch("https://ws.api.cnyes.com/ws/api/v1/quote/quotes/"+TWRT_SYMS.map(x=>x[0]).join(",")+"?column=G",{cache:"no-store"});if(!r.ok)return;const j=await r.json();
    const map={};(j.data||[]).forEach(d=>map[d[0]]=d);
    const rows=TWRT_SYMS.map(([k,n])=>{const d=map[k];if(!d||d[6]==null)return null;return {key:k,name:n,code:String(d[200010]||""),price:d[6],chg:d[11],pct:d[56],high:d[12],low:d[13],vol:k.includes("STOCK")?d[200013]:null,t:d[200007]*1000}}).filter(Boolean);
    if(rows.length){TWRT={at:Date.now(),rows};try{localStorage.setItem("stark-twrt",JSON.stringify(TWRT))}catch(e){}
      const el=document.getElementById("twrtBox");if(el)el.outerHTML=twrtHtml()}}catch(e){}}
function twrtTick(){if(twrtTimer)return;twrtTimer=setInterval(()=>{if(S.view==="dashboard"&&document.visibilityState!=="hidden"){loadTwRt();loadUsRt();loadTicker()}},30000)}
function twrtHtml(){const t=TWRT;if(!t||!t.rows.length)return `<div class="mkc" id="twrtBox"><div class="mkt1">台股即時行情</div><div class="hint">讀取中…</div></div>`;
  const idx=t.rows.filter(r=>r.key.includes("INDEX")),stk=t.rows.filter(r=>r.key.includes("STOCK"));const main=idx[0];const open=twOpenNow();
  const tm=new Date(Math.max(...t.rows.map(r=>r.t||0)));const tms=`${tm.getMonth()+1}/${tm.getDate()} ${String(tm.getHours()).padStart(2,"0")}:${String(tm.getMinutes()).padStart(2,"0")}`;
  return `<div class="mkc mkrt" id="twrtBox"><div class="mkt1">台股即時行情 <span class="rtb ${open?"on":""}">${open?"● 盤中即時":"已收盤"}</span><span class="rtt">${tms}</span></div>
   ${main?`<div class="rtmain"><div><div class="sub">${esc(main.name)}</div><div class="mkbig ${main.chg>0?"mup":main.chg<0?"mdn":""}">${mktPrice(main.price)}</div><div>${mktChg(main)}</div></div>
     <div class="rthl"><div>最高 <b>${mktPrice(main.high)}</b></div><div>最低 <b>${mktPrice(main.low)}</b></div><div>昨收 <b>${mktPrice(main.price-main.chg)}</b></div></div></div>`:""}
   <table class="mtb">${idx.slice(1).map(q=>`<tr><td><b>${esc(q.name)}</b></td><td class="mp">${mktPrice(q.price)}</td><td class="mc">${mktChg(q)}</td></tr>`).join("")}
   ${stk.map(q=>`<tr><td><b>${esc(q.name)}</b><small>${esc(q.code)}${q.vol?"・"+fmt(Math.round(q.vol))+" 張":""}</small></td><td class="mp">${mktPrice(q.price)}</td><td class="mc">${mktChg(q)}</td></tr>`).join("")}</table></div>`}
/* 美股即時（鉅亨網報價 API，盤中每 30 秒更新） */
const USRT_SYMS=[["GI:DJI:INDEX","道瓊工業"],["GI:IXIC:INDEX","那斯達克"],["GI:INX:INDEX","S&P 500"],["GI:SOX:INDEX","費城半導體"],["USS:NVDA:STOCK","輝達"],["USS:AAPL:STOCK","蘋果"],["USS:MSFT:STOCK","微軟"],["USS:GOOGL:STOCK","Alphabet"],["USS:AMZN:STOCK","亞馬遜"],["USS:TSM:STOCK","台積電ADR"]];
let USRT=null,usrtAt=0;
function usOpenNow(){try{const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",weekday:"short",hour:"numeric",minute:"numeric",hour12:false}).formatToParts(new Date()).map(x=>[x.type,x.value]));const m=(+p.hour%24)*60+(+p.minute);return !["Sat","Sun"].includes(p.weekday)&&m>=570&&m<960}catch(e){return false}}
async function loadUsRt(force){const gap=usOpenNow()?25000:10*60000;if(!force&&Date.now()-usrtAt<gap)return;usrtAt=Date.now();
  try{const r=await fetch("https://ws.api.cnyes.com/ws/api/v1/quote/quotes/"+USRT_SYMS.map(x=>x[0]).join(",")+"?column=G",{cache:"no-store"});if(!r.ok)return;const j=await r.json();
    const map={};(j.data||[]).forEach(d=>map[d[0]]=d);
    const rows=USRT_SYMS.map(([k,n])=>{const d=map[k];if(!d||d[6]==null)return null;return {key:k,name:n,code:k.split(":")[1],price:d[6],chg:d[11],pct:d[56],high:d[12],low:d[13],t:d[200007]*1000}}).filter(Boolean);
    if(rows.length){USRT={at:Date.now(),rows};try{localStorage.setItem("stark-usrt",JSON.stringify(USRT))}catch(e){}
      const el=document.getElementById("usrtBox");if(el)el.outerHTML=usrtHtml()}}catch(e){}}
function usrtHtml(){const t=USRT;if(!t||!t.rows.length)return "";
  const idx=t.rows.filter(r=>r.key.includes("INDEX")),stk=t.rows.filter(r=>r.key.includes("STOCK"));const open=usOpenNow();
  const tm=new Date(Math.max(...t.rows.map(r=>r.t||0)));const tms=`${tm.getMonth()+1}/${tm.getDate()} ${String(tm.getHours()).padStart(2,"0")}:${String(tm.getMinutes()).padStart(2,"0")}`;
  const tr=(q,code)=>`<tr><td><b>${esc(q.name)}</b>${code?`<small>${esc(q.code)}</small>`:""}</td><td class="mp">${mktPrice(q.price)}</td><td class="mc">${mktChg(q)}</td></tr>`;
  return `<div class="mkc mkrt" id="usrtBox"><div class="mkt1">🇺🇸 美股即時行情 <span class="rtb ${open?"on":""}">${open?"● 盤中即時":"已收盤"}</span><span class="rtt">台灣 ${tms}</span></div>
   <table class="mtb">${idx.map(q=>tr(q)).join("")}</table><div class="sub" style="margin:8px 0 2px">科技權值股</div><table class="mtb">${stk.map(q=>tr(q,true)).join("")}</table></div>`}
function vVideos(){const m=MKT;const v=(m&&m.videos)||[];if(!v.length)return "";let open=false;try{open=localStorage.getItem("stark-fold-vid3")==="1"}catch(e){}
  const ago=t=>{const h=Math.max(0,Math.round((Date.now()-Date.parse(t))/36e5));return h<1?"剛剛":h<24?h+" 小時前":Math.round(h/24)+" 天前"};
  const vw=n=>n>=1e4?(n/1e4).toFixed(1)+" 萬":(+n||0).toLocaleString();
  const card=x=>`<a class="vcard" data-act="playVid" data-id="${esc(x.id)}" data-t="${esc(x.title)}" href="https://www.youtube.com/watch?v=${esc(x.id)}" target="_blank" rel="noopener"><div class="vth"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt=""><span class="vplay">▶</span><span class="vtag vt-${esc(x.cat||'inv')}">${({inv:'投資股市',biz:'商業',med:'醫療健康',ins:'保險'})[x.cat]||'財經'}</span></div><div class="vtt">${esc(x.title)}</div><div class="vmeta">${esc(x.ch)}・${vw(x.views)} 次觀看・${ago(x.pub)}</div></a>`;
  return `<div class="card vids"><div class="dch"><h2>🎬 今日重點影音</h2><span class="sub">每天 8 點更新</span></div><div class="vone">${card(v[0])}</div>
  ${v.length>1?`<details class="vmore" ${open?"open":""} ontoggle="try{localStorage.setItem('stark-fold-vid3',this.open?'1':'0')}catch(e){}"><summary><span>其他 ${v.length-1} 支影音</span><span class="fchev">▾</span></summary><div class="vgrid">${v.slice(1).map(card).join("")}</div></details>`:""}</div>`}
function playVid(id,title){const ov=document.createElement("div");ov.className="vov";ov.innerHTML=`<div class="vbox"><div class="vhd"><b>${esc(title||"")}</b><a class="btn sm" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">在 YouTube 開啟</a><button class="btn sm" data-x="1">✕</button></div><div class="vfr"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div></div>`;
  const close=()=>{ov.remove();document.removeEventListener("keydown",k)};const k=e=>{if(e.key==="Escape")close()};document.addEventListener("keydown",k);ov.addEventListener("click",e=>{if(e.target===ov||e.target.closest("[data-x]"))close()});document.body.appendChild(ov)}
/* 每日正能量限動圖卡（每天 7 點由排程產出並推上 mkt/positive.json） */
const POS_URL="https://sunghan69-sudo.github.io/stark-crm/mkt/";
async function loadPos(){if(Date.now()-posAt<10*60000)return;posAt=Date.now();try{const r=await fetch(POS_URL+"positive.json?t="+Math.floor(Date.now()/600000),{cache:"no-store"});if(!r.ok)return;const j=await r.json();const ch=!POS||POS.img!==j.img;POS=j;try{localStorage.setItem("stark-pos",JSON.stringify(j))}catch(e){}if(ch&&S.view==="dashboard"&&!M)render()}catch(e){}}
function posHtml(){loadPos();const p=POS;if(!p)return "";const src=POS_URL+p.img;
  return `<div class="mkc mkpos"><div class="mkt1">🌅 每日正能量 <span class="rtt">${esc((p.date||"").replace(/-/g,"/").slice(5))}・${esc(p.cat||"")}</span></div><a class="posimg" href="${esc(src)}" target="_blank" rel="noopener" data-act="posView" data-src="${esc(src)}"><img src="${esc(src)}" alt="每日正能量" loading="lazy"></a><div class="posbt"><a class="btn sm" href="${esc(src)}" download="${esc((p.date||"")+"_每日正能量.jpg")}">⬇ 下載限動圖</a>${p.video?` <a class="btn sm" href="${esc(POS_URL+p.video)}" data-act="posView" data-src="${esc(src)}" data-video="${esc(POS_URL+p.video)}">▶ 動畫版</a>`:""}</div></div>`}
function mktPctTag(q){if(!q||q.pct==null)return"";const up=q.chg>0,dn=q.chg<0;return `<i class="${up?"mup":dn?"mdn":"mfl"}">${up?"▲":dn?"▼":""}${Math.abs(q.pct).toFixed(2)}%</i>`}
function vMarket(){loadMarket();loadTwRt();loadUsRt();twrtTick();const m=MKT;let open=false;try{open=localStorage.getItem("stark-fold-mkt2")==="1"}catch(e){}
  const fx0=(m&&m.fx)||{},sell=(fx0.bot||{}).spotSell;
  const tw=(TWRT&&TWRT.rows||[]).find(r=>r.key==="TWS:TSE01:INDEX")||((m&&m.tw)||[]).find(q=>/TWII|TSE01/.test(q.sym||""));
  const nq=(USRT&&USRT.rows||[]).find(r=>r.key==="GI:IXIC:INDEX")||((m&&m.index)||[]).find(q=>/IXIC/.test(q.sym||""));
  const pill=(n,v,tag)=>`<span class="mpill"><em>${n}</em><b>${v}</b>${tag||""}</span>`;
  const head=`<summary class="mkh2"><b>📈 市場</b><span class="mpills">${fx0.market!=null?pill("美金",mktPrice(fx0.market),sell?`<small>台銀賣 ${sell}</small>`:""):""}${tw?pill("加權",mktPrice(tw.price),mktPctTag(tw)):""}${nq?pill("那斯達克",mktPrice(nq.price),mktPctTag(nq)):""}${!m&&!tw?`<span class="sub">載入中…</span>`:""}</span><span class="fchev">▾</span></summary>`;
  if(!m)return `<details class="card mkt fold" ${open?"open":""} ontoggle="try{localStorage.setItem('stark-fold-mkt2',this.open?'1':'0')}catch(e){}">${head}<div class="hint" style="padding:8px 0">正在讀取行情資料…</div></details>`;
  const fx=m.fx||{},b=fx.bot||{};
  const rows=(arr,showCode)=>`<table class="mtb">${arr.map(q=>`<tr><td><b>${esc(q.name)}</b>${showCode?`<small>${esc(q.code||"")}</small>`:""}</td><td class="mp">${mktPrice(q.price)}</td><td class="mc">${mktChg(q)}</td></tr>`).join("")}</table>`;
  return `<details class="card mkt fold" ${open?"open":""} ontoggle="try{localStorage.setItem('stark-fold-mkt2',this.open?'1':'0')}catch(e){}">${head}
  <div class="mkg">
    <div class="mkc"><div class="mkt1">💵 今日匯率（美金）</div><div class="mkbig">${mktPrice(fx.market)}<small> TWD</small></div><div>${mktChg({chg:fx.chg})}<span class="sub"> 市場價</span></div>
      ${b.spotBuy?`<table class="mtb fxt"><tr><th></th><th>買入</th><th>賣出</th></tr><tr><td>台銀即期</td><td>${b.spotBuy}</td><td>${b.spotSell}</td></tr><tr><td>台銀現金</td><td>${b.cashBuy}</td><td>${b.cashSell}</td></tr></table>`:""}
      ${(fx.others||[]).length?`<table class="mtb fxt" style="margin-top:8px"><tr><th>幣別</th><th>市場價</th><th>台銀賣出</th></tr>${fx.others.map(o=>{const bb=o.bot||{};const sell=bb.spotSell||bb.cashSell;const f=v=>v==null?"—":(+v).toLocaleString("en-US",{maximumFractionDigits:o.dp||4});return `<tr><td><b>${esc(o.name)}</b> <small>${esc(o.cur)}</small></td><td>${f(o.market)}${o.chg?` <span style="font-size:11px;color:${o.chg>0?"#d0493f":"#2f9e6b"}">${o.chg>0?"▲":"▼"}</span>`:""}</td><td>${sell?f(sell)+(bb.spotSell?"":`<small>現金</small>`):"—"}</td></tr>`}).join("")}</table>`:""}</div>
    ${twrtHtml()}
    ${usrtHtml()||`<div class="mkc"><div class="mkt1">📊 美股昨日收盤</div>${rows((m.index||[]).filter(q=>!/^\^TW/.test(q.sym||"")))}</div><div class="mkc"><div class="mkt1">🇺🇸 美股科技前五大</div>${rows(m.us||[],true)}</div>`}
  </div><div class="hint" style="margin-top:8px">台股、美股為即時報價（盤中每 30 秒更新，來源：鉅亨網；美股盤中為台灣時間晚上約 21:30／22:30 至清晨）；匯率每日更新（臺灣銀行）。僅供參考，紅漲綠跌。</div></details>`}
function isoD(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function sentKey(k,d){return k+"-"+isoD(d)}
function markSent(id,key,on){const c=S.clients.find(x=>x.id===id);if(!c||!key)return;const s=Object.assign({},c.sent||{});const lim=Date.now()-60*864e5;Object.keys(s).forEach(x=>{if(s[x]<lim)delete s[x]});
  if(on===undefined)on=!s[key];if(on){if((c.sent||{})[key])return;s[key]=Date.now()}else{if(!(c.sent||{})[key])return;delete s[key]}
  const n=clone(c);n.sent=s;saveClient(n)}
function vMarquee(){loadPos();const p=POS;if(!p||!p.img)return "";const src=POS_URL+p.img;
  const main=(p.quote&&p.quote.length)?p.quote.join(""):String(p.title||"").replace(/…$/,"");if(!main)return "";
  const txt=main+((p.body&&p.body.length)?"　—　"+p.body.join(""):"");const dur=Math.max(18,Math.round(txt.length*0.42));
  return `<a class="dmq" href="${esc(src)}" data-act="posView" data-src="${esc(src)}" ${p.video?`data-video="${esc(POS_URL+p.video)}"`:""} title="點一下看圖卡／動畫"><span class="dmq-l">🌅 每日正能量</span><span class="dmq-w"><span class="dmq-t" style="animation-duration:${dur}s"><span>${esc(txt)}</span><span aria-hidden="true">${esc(txt)}</span></span></span></a>`}
async function loadPlog(){if(Date.now()-plogAt<10*60000)return;plogAt=Date.now();try{const r=await fetch(POS_URL+"prodlog.json?t="+Math.floor(Date.now()/600000),{cache:"no-store"});if(!r.ok)return;const j=await r.json();const ch=JSON.stringify(j)!==JSON.stringify(PLOG);PLOG=j;try{localStorage.setItem("stark-plog",JSON.stringify(j))}catch(e){}if(ch&&S.view==="dashboard"&&!M)render()}catch(e){}}
function plogMd(d){return String(d||"").slice(5).replace("-","/")}
function vProdMarquee(){loadPlog();const es=PLOG&&Array.isArray(PLOG.entries)?PLOG.entries:[];if(!es.length)return "";const txt=es.slice(0,3).map(e=>`${plogMd(e.date)} ${e.title}：${e.summary}`).join("　｜　");const dur=Math.max(22,Math.round(txt.length*0.42));
  return `<a class="dmq dmq-pl" href="#" data-act="prodLog" title="點一下看商品庫更新紀錄"><span class="dmq-l">🗂 商品庫更新</span><span class="dmq-w"><span class="dmq-t" style="animation-duration:${dur}s"><span>${esc(txt)}</span><span aria-hidden="true">${esc(txt)}</span></span></span></a>`}
function openProdLog(){const es=PLOG&&Array.isArray(PLOG.entries)?PLOG.entries:[];const box=document.createElement("div");
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:720px"><div class="mh"><b>🗂 商品庫更新紀錄</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" style="max-height:70vh;overflow:auto">${es.map(e=>`<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>${esc(e.date||"")}</b>　${esc(e.title||"")}</div><div class="sub" style="margin:4px 0">${esc(e.summary||"")}</div>${Array.isArray(e.items)&&e.items.length?`<ul style="margin:4px 0 0 18px;padding:0">${e.items.map(t=>`<li style="margin:2px 0">${esc(String(t))}</li>`).join("")}</ul>`:""}</div>`).join("")||"<div class='sub'>還沒有紀錄</div>"}</div></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelector("[data-x]").onclick=()=>box.remove();box.querySelector(".mask").onclick=ev=>{if(ev.target===ev.currentTarget)box.remove()}}
/* ========== 行情／匯率跑馬燈（鉅亨網即時報價；白天台股、晚上美股；成交量前 5 從常見熱門股中即時排序） ========== */
const TK_TW_IDX=[["TWS:TSE01:INDEX","加權指數"]];
const TK_US_IDX=[["GI:DJI:INDEX","道瓊"],["GI:IXIC:INDEX","那斯達克"],["GI:INX:INDEX","S&P 500"],["GI:SOX:INDEX","費半"]];
const TK_FX=[["FX:USDTWD:FOREX","美元",3],["FX:JPYTWD:FOREX","日圓",4],["FX:EURTWD:FOREX","歐元",3]];
function tkrMode(){const d=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000);const h=d.getHours();return h>=7&&h<17?"tw":"us"}
async function tkrQuote(syms){const r=await fetch("https://ws.api.cnyes.com/ws/api/v1/quote/quotes/"+syms.join(",")+"?column=G",{cache:"no-store"});if(!r.ok)throw new Error(r.status);return ((await r.json()).data)||[]}
async function loadTicker(force){if(tkrBusy||(!force&&Date.now()-tkrAt<25000))return;tkrAt=Date.now();tkrBusy=true;
  try{const mode=tkrMode();const idx=mode==="tw"?TK_TW_IDX:TK_US_IDX,pool=mode==="tw"?TK_TW_POOL:TK_US_POOL;
    const [a,b,fx]=await Promise.all([tkrQuote(idx.map(x=>x[0])),tkrQuote(pool),tkrQuote(TK_FX.map(x=>x[0]))]);
    const it=(d,n)=>d&&d[6]!=null?{n:n||d[200009]||"",p:+d[6],c:+d[11]||0,pct:d[56]!=null?+d[56]:null}:null;
    const idxRows=idx.map(([k,n])=>it(a.find(d=>d[0]===k),n)).filter(Boolean);
    const top=b.filter(d=>d[6]!=null).sort((x,y)=>(+y[200013]||0)-(+x[200013]||0)).slice(0,5).map(d=>it(d));
    const fxRows=TK_FX.map(([k,n,dp])=>{const r=it(fx.find(d=>d[0]===k),n);if(r)r.dp=dp;return r}).filter(Boolean);
    if(idxRows.length||top.length||fxRows.length){TKR={mode,at:Date.now(),idx:idxRows,top,fx:fxRows.length?fxRows:((TKR&&TKR.fx)||[])};try{localStorage.setItem("stark-tkr",JSON.stringify(TKR))}catch(e){}tkrPaint()}}
  catch(e){}finally{tkrBusy=false}}
function tkrItem(x,dp){const up=x.c>0,dn=x.c<0;const p=x.p.toLocaleString("en-US",{minimumFractionDigits:dp||0,maximumFractionDigits:dp!=null?dp:2});
  return `<span class="tki"><b>${esc(x.n)}</b> ${p}${x.pct!=null?` <i class="${up?"mup":dn?"mdn":"mfl"}">${up?"▲":dn?"▼":""}${Math.abs(x.pct).toFixed(2)}%</i>`:""}</span>`}
function tkrHtml(kind){const t=TKR;if(!t)return "";
  if(kind==="s"){if(t.mode!==tkrMode())return "";if(!(t.idx||[]).length&&!(t.top||[]).length)return "";return (t.idx||[]).map(x=>tkrItem(x)).join("")+((t.top||[]).length?`<span class="tkg">成交量前 5</span>`+t.top.map(x=>tkrItem(x)).join(""):"")}
  return (t.fx||[]).map(x=>tkrItem(x,x.dp)).join("")}
function tkrRow(kind){const inner=tkrHtml(kind);const t=TKR||{};const tw=(t.mode||tkrMode())==="tw";
  const lab=kind==="s"?(tkrMode()==="tw"?"📈 台股":"🇺🇸 美股"):"💱 匯率";const dur=kind==="s"?55:32;
  return `<div class="dmq tk tk-${kind}" id="tk-${kind}"><span class="dmq-l">${lab}</span><span class="dmq-w"><span class="dmq-t" style="animation-duration:${dur}s"><span>${inner||"讀取中…"}</span><span aria-hidden="true">${inner||"讀取中…"}</span></span></span></div>`}
function tkrPaint(){["s","f"].forEach(k=>{const el=document.getElementById("tk-"+k);if(!el)return;const inner=tkrHtml(k);if(!inner)return;
  const lab=el.querySelector(".dmq-l");if(lab&&k==="s")lab.textContent=(TKR.mode==="tw"?"📈 台股":"🇺🇸 美股");
  const sp=el.querySelectorAll(".dmq-t>span");if(sp.length===2&&sp[0].innerHTML!==inner){sp[0].innerHTML=inner;sp[1].innerHTML=inner}})}
function vTicker(){loadTicker();twrtTick();return `<div class="tkwrap">${tkrRow("s")}${tkrRow("f")}</div>`}
function vDash(){
  const cs=S.clients;const pols=cs.flatMap(c=>(c.policies||[]).filter(active));
  const prem=cs.reduce((a,c)=>a+annualSum(c),0);
  if(!cs.length)return `${vMarquee()}<div class="top"><h1>總覽</h1></div><div class="card empty"><b>還沒有客戶資料</b>先新增第一位客戶，或載入示範資料看看系統怎麼運作。<div class="row" style="justify-content:center;margin-top:16px"><button class="btn p" data-act="newClient">＋ 新增客戶</button><button class="btn" data-act="demo">載入示範資料</button><button class="btn" data-act="tour">🎬 操作說明影片</button></div></div>`;
  const t=today();const t0=new Date(t.getFullYear(),t.getMonth(),t.getDate());const lim=new Date(t0);lim.setDate(lim.getDate()+30);
  const fams=new Set(cs.map(c=>c.family).filter(Boolean)).size;
  const st=STAGES.map(s=>({s,n:cs.filter(c=>(c.stage||"潛在")===s).length}));
  const gaps=[["ci","缺重疾/重大傷病"],["med","缺實支實付"],["acc","缺意外"],["ltc","缺長照"],["life","缺壽險"]].map(([k,n])=>({k,n,v:cs.filter(c=>covMiss(c,k)).length}));
  const mx=Math.max(1,...gaps.map(g=>g.v));
  /* 總覽只放「人」的關懷：生日、增齡、近期行程；繳費／期滿／追蹤放在「保單提醒」頁，不重複 */
  const dd=d=>Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-t0)/864e5);
  const _td=ds(t);const sched=[];cs.forEach(c=>(c.logs||[]).forEach(l=>{if(l&&l.time&&l.date&&l.date>=_td&&l.date<=ds(lim))sched.push({c,date:l.date,time:l.time,type:l.type||"",content:l.content||"",d:pd(l.date)||t0})}));
  sched.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  /* 增齡、生日（同名同生日視為同一人） */
  const seen={up:new Set(),bd:new Set()};const up=[],bd=[];
  cs.forEach(c=>{const d=pd(c.birthday);if(!d)return;const key=(c.name||"")+"|"+(c.birthday||"");
    let b=new Date(t0.getFullYear(),d.getMonth(),d.getDate());if(b<t0)b=new Date(t0.getFullYear()+1,d.getMonth(),d.getDate());
    if(b<=lim&&!seen.bd.has(key)){seen.bd.add(key);bd.push({c,k:"birthday",d:b,dd:dd(b),title:"🎂 "+c.name,sub:`${b.getMonth()+1}/${b.getDate()} 生日・滿 ${b.getFullYear()-d.getFullYear()} 歲`,msg:fill(tpl("birthday"),{name:c.name,agent:agentName()})})}
    let n=new Date(t0.getFullYear(),d.getMonth()+6,d.getDate());if(n<t0)n=new Date(t0.getFullYear()+1,d.getMonth()+6,d.getDate());
    if(n<=lim&&!seen.up.has(key)){seen.up.add(key);const ia=n.getFullYear()-d.getFullYear()-(new Date(n.getFullYear(),d.getMonth(),d.getDate())>n?1:0)+1;
      up.push({c,k:"agein",d:n,dd:dd(n),title:"⏫ "+c.name,sub:`${n.getMonth()+1}/${n.getDate()} 起保險年齡 ${ia} 歲・之後投保保費會調整`,msg:fill(tpl("agein"),{name:c.name,agent:agentName(),date:md(n)})})}});
  const byD=(x,y)=>x.d-y.d||String(x.c.name).localeCompare(String(y.c.name),"zh-Hant");up.sort(byD);bd.sort(byD);
  const sentOf=o=>!!(o.c.sent||{})[sentKey(o.k,o.d)];
  const left=a=>a.filter(o=>!sentOf(o)).length;
  const tabs=[["bd","🎂 生日",bd],["up","⏫ 增齡",up],["cal","📅 行程",sched]];
  const cur=tabs.find(x=>x[0]===DTAB)||tabs[0];
  /* 未處理的排前面，已處理的沉到下面 */
  const isCal=cur[0]==="cal";const list=isCal?cur[2]:cur[2].slice().sort((x,y)=>(sentOf(x)-sentOf(y))||(x.d-y.d));
  const N=6;const shown=DMORE?list:list.slice(0,N);
  const when=o=>o.dd<0?[`逾期`,`${-o.dd} 天`]:o.dd===0?["今天",md(o.d)]:o.dd===1?["明天",md(o.d)]:[md(o.d),`${o.dd} 天後`];
  const arow=o=>{const sent=sentOf(o),key=sentKey(o.k,o.d),[w1,w2]=when(o);
    return `<div class="arow ${sent?"done":o.dd<0?"over":o.dd<=1?"hot":""}"><div class="awhen"><b>${w1}</b><span>${w2}</span></div>
    <div class="abody" data-act="openClient" data-id="${esc(o.c.id)}"><div class="at">${esc(o.title)}${o.c.family?`<small>${esc(o.c.family)}</small>`:""}</div><div class="ad">${esc(o.sub)}</div></div>
    <div class="aact"><button class="btn sm" data-act="dCopy" data-id="${esc(o.c.id)}" data-key="${esc(key)}" data-msg="${esc(o.msg)}">複製訊息</button><a class="btn sm line" data-act="dLine" data-id="${esc(o.c.id)}" data-key="${esc(key)}" href="${lineUrl(o.msg)}" target="_blank" rel="noopener">LINE</a><button class="ack ${sent?"on":""}" data-act="dSent" data-id="${esc(o.c.id)}" data-key="${esc(key)}" title="${sent?"取消已處理":"標記已處理"}" aria-label="${sent?"取消已處理":"標記已處理"}">✓</button></div></div>`};
  const crow=s=>{const n=dd(s.d);return `<div class="arow ${n<=1?"hot":""}"><div class="awhen"><b>${n===0?"今天":n===1?"明天":esc(s.date.slice(5).replace("-","/"))}</b><span>${esc(s.time)}</span></div>
    <div class="abody" data-act="openClient" data-id="${esc(s.c.id)}" data-tab="log"><div class="at">${esc(s.c.name)}${s.type?`<small>${esc(s.type)}</small>`:""}</div><div class="ad">${esc(s.content)||"（未填內容）"}</div></div>
    <div class="aact"><a class="btn sm" href="${esc(gcalUrl(s.c.name+"｜"+s.content,s.date,s.time,"方式："+s.type))}" target="_blank" rel="noopener">📅 加到 Google 日曆</a></div></div>`};
  const emptyTxt={up:"近 30 天沒有客戶保險年齡增齡",bd:"近 30 天沒有客戶生日",cal:"近 30 天沒有排定的行程（在客戶的服務紀錄填上日期＋時間就會出現在這裡）"}[cur[0]];
  const h=new Date().getHours();const greet=h<11?"早安":h<18?"午安":"晚安";
  const kpi=(lab,val,sub,attrs,cls,icn)=>`<a class="kpi ${cls||""}${icn?" kic-on":""}" ${attrs}>${icn?`<i class="kic kic-${icn}">${svgIc(icn)}</i>`:""}<span>${lab}</span><b>${val}</b><small>${sub}</small></a>`;
  const premTxt=prem>=1e8?(prem/1e8).toFixed(2)+"<em>億</em>":prem>=1e4?Math.round(prem/1e4).toLocaleString()+"<em>萬</em>":fmt(prem);
  return `${vMarquee()}${vProdMarquee()}${vTicker()}
  <div class="top dtop"><div><h1>總覽</h1><div class="sub">${ds(t)}｜${greet}，${esc(agentName())}</div></div>
    <div class="row dtb"><button class="btn" data-act="dSearch" title="搜尋客戶">🔍<span class="hide-m"> 搜尋客戶</span></button><button class="btn dq" data-act="tour" title="操作說明影片" aria-label="操作說明影片">?</button><button class="btn p hide-m" data-act="newClient">＋ 新增客戶</button></div></div>
  <div class="kpis">
    ${kpi("客戶數",cs.length,`家庭 ${fams} 組`,`data-act="dGo" data-v="clients" data-f="all"`,"","users")}
    ${kpi("有效保單",pols.length,`平均每人 ${(pols.length/Math.max(1,cs.length)).toFixed(1)} 張`,`data-act="dGo" data-v="clients" data-f="all"`,"","policy")}
    ${kpi("年化保費",premTxt,"全部有效保單",`data-act="dGo" data-v="clients" data-f="all"`,"","cash")}
  </div>
  <div class="dgrid">
    <div class="dcol">
      <div class="card dact"><div class="dch"><h2>客戶關懷</h2><span class="sub">複製訊息或按 LINE 會自動打勾｜繳費、期滿、追蹤在 <a href="#reminders">保單提醒</a></span></div>
        <div class="dtabs" role="tablist">${tabs.map(([id,n,a])=>{const l=id==="cal"?a.length:left(a);return `<button role="tab" class="${cur[0]===id?"on":""}" data-act="dTab" data-v="${id}">${n} <span class="dn">${l}</span></button>`}).join("")}</div>
        ${list.length?`<div class="alist">${shown.map(isCal?crow:arow).join("")}</div>${list.length>N?`<button class="btn sm amore" data-act="dMore">${DMORE?"收合 ▴":`顯示全部 ${list.length} 筆 ▾`}</button>`:""}`:`<div class="empty" style="padding:22px">${emptyTxt}</div>`}
      </div>
      <div class="card"><div class="dch"><h2>保障缺口商機</h2><span class="sub">點一下直接列出名單</span></div>
        ${gaps.map(g=>`<div class="covrow dgap" data-act="gapgo" data-k="${esc(g.k)}"><div class="n">${g.n}</div><div class="bar"><i class="low" style="width:${g.v/mx*100}%"></i></div><div class="x"><b>${g.v}</b> 人</div></div>`).join("")}
      </div>
    </div>
    <div class="dcol">
      <div class="card"><div class="dch"><h2>客戶階段</h2><span class="sub">點一下看名單</span></div>
        <div class="stgs">${st.map(x=>`<a class="stg" data-act="dGo" data-v="clients" data-f="st:${esc(x.s)}"><b>${x.n}</b><span>${x.s}</span></a>`).join("")}</div></div>
      ${vMarket()}
      ${vVideos()}
    </div>
  </div>
  <button class="dfab" data-act="newClient" aria-label="新增客戶" title="新增客戶">＋</button>`;
}
function remItem(r){
  const t=today();const dd=daysBetween(t,r.d);const k=KIND[r.kind];
  return `<div class="arow rrow ${dd<0?"over":dd<=1?"hot":""}" style="--kc:${k.c}"><div class="awhen"><b>${md(r.d)}</b><span>${dd<0?"逾期 "+(-dd)+" 天":dd===0?"今天":dd===1?"明天":dd+" 天後"}</span></div>
  <div class="abody" data-act="openClient" data-id="${esc(r.c.id)}"><div class="at rmt">${esc(r.t)}</div><div class="ad">${esc(r.sub)}</div></div>
  <div class="aact"><button class="btn sm" data-act="copyMsg" data-msg="${esc(r.msg)}">複製訊息</button><a class="btn sm line" href="${lineUrl(r.msg)}" target="_blank" rel="noopener">LINE</a></div></div>`;
}
let CSHOW=60,PSHOW=80;
function maskNm(n){n=String(n||"");if(!MASK||n.length<2)return n;return n.length===2?n[0]+"O":n[0]+"O".repeat(n.length-2)+n[n.length-1]}
function households(){const by={};const out=[];S.clients.forEach(c=>{if(c.family){(by[c.family]=by[c.family]||[]).push(c)}else out.push({fam:"",head:c,members:[c]})});
  Object.keys(by).forEach(f=>{const ms=by[f].slice().sort((a,b)=>(REL_ORDER[relName(a)]??(REL_ORDER[a.relation]??9))-(REL_ORDER[relName(b)]??(REL_ORDER[b.relation]??9)));const head=ms.find(isHead)||ms[0];out.push({fam:f,head,members:ms})});
  const col=(()=>{try{return new Intl.Collator("zh-Hant-TW-u-co-stroke")}catch(e){return new Intl.Collator("zh-Hant")}})();
  return out.sort((a,b)=>col.compare(a.head.name||"",b.head.name||""))}
function vFamGrid(){const q=FQ.trim().toLowerCase();let hs=households();
  if(q)hs=hs.filter(h=>h.fam.toLowerCase().includes(q)||h.members.some(m=>(m.name||"").toLowerCase().includes(q)||String(m.phone||"").replace(/\D/g,"").includes(q.replace(/\D/g,"")||"\u0000")));
  const cards=hs.map(h=>{const c=h.head;const a=age(c.birthday);const g=c.gender==="女"?"f":c.gender==="男"?"m":"";const pol=h.members.reduce((n,m)=>n+(m.policies||[]).filter(active).length,0);const prem=h.members.reduce((n,m)=>n+annualSum(m),0);
    const hit=q&&!((c.name||"").toLowerCase().includes(q))?h.members.find(m=>(m.name||"").toLowerCase().includes(q)):null;
    return `<div class="hhc" data-act="openClient" data-id="${esc(c.id)}" data-tab="${h.fam?"fam":"pol"}"><div class="hha ${g}">${esc((c.name||"?").slice(0,1))}</div><div class="hhb"><div class="hhn">${esc(maskNm(c.name))}${a!==""?`<span class="hhage">${a} 歲</span>`:""}</div>
      <div class="hhm">${h.members.length>1?`👪 ${h.members.length} 人`:"個人"}｜保單 ${pol} 張${prem?`｜年繳 ${fmt(prem)}`:""}</div>${hit?`<div class="hhhit">符合：${esc(maskNm(hit.name))}（${esc(relName(hit))}）</div>`:""}</div></div>`}).join("");
  return `<div class="top ptop"><div><h1>家庭</h1><div class="sub">共 ${hs.length} 戶・點一下查看或做建議</div></div>
   <div class="row pact"><div class="seg"><button class="btn sm" data-act="cview" data-v="list">☰ 列表</button><button class="btn sm on" data-act="cview" data-v="fam">🏠 家庭</button></div><label class="sub maskt"><input type="checkbox" id="maskNm" ${MASK?"checked":""}>隱藏姓名</label><button class="btn p hide-m" data-act="newClient">＋ 新增客戶</button></div></div>
   <div class="sbar"><span class="sbi">🔍</span><input class="inp search" id="fq" placeholder="搜尋戶長、家人姓名或電話…" value="${esc(FQ)}" autocomplete="off"></div>
   ${hs.length?`<div class="hhgrid">${cards}</div>`:`<div class="card empty"><b>找不到符合的家庭</b>換個關鍵字試試</div>`}
   <button class="dfab" data-act="newClient" aria-label="新增客戶" title="新增客戶">＋</button>`}
/* 保障篩選面板 */
function vCovFilter(n){
  const o=(v,t,cur)=>`<option value="${esc(v)}" ${String(v)===String(cur)?"selected":""}>${esc(t)}</option>`;
  const u=(COV.find(x=>x.k===CF.k)||{}).u||"";const needV=CF.op==="lt"||CF.op==="gte";
  return `<div class="cfbox"><button type="button" class="cfh" data-act="cfOpen" aria-expanded="${CF.open?"true":"false"}"><b>保障篩選</b><span class="sub">${cfOn()?`符合 ${n} 位`:"自訂條件找漏買、額度不足的客戶"}</span><span class="sp"></span>${CF.open?"▴":"▾"}</button>
  ${CF.open?`<div class="cfb"><div class="form">
    <label>保障項目<select class="inp" data-cf="k">${o("","不限",CF.k)}${COV.map(x=>o(x.k,x.n,CF.k)).join("")}</select></label>
    <label>額度<select class="inp" data-cf="op" ${CF.k?"":"disabled"}>${o("none","完全沒有",CF.op)}${o("goal","低於建議目標",CF.op)}${o("lt","低於指定額度",CF.op)}${o("gte","達到指定額度以上",CF.op)}${o("unk","有買，金額待確認",CF.op)}</select></label>
    <label>指定額度${u?`（${u}）`:""}<input class="inp" type="number" min="0" inputmode="decimal" data-cf="v" value="${esc(CF.v)}" ${CF.k&&needV?"":"disabled"}></label>
    <label>險種<select class="inp" data-cf="pt">${o("","不限",CF.pt)}${PTYPES.map(t=>o(t,t,CF.pt)).join("")}</select></label>
    <label>購買狀況<select class="inp" data-cf="ph" ${CF.pt?"":"disabled"}>${o("no","還沒買",CF.ph)}${o("yes","已經買過",CF.ph)}</select></label>
    <label>性別<select class="inp" data-cf="g">${o("","不限",CF.g)}${o("男","男",CF.g)}${o("女","女",CF.g)}</select></label>
    <label>年齡從<input class="inp" type="number" min="0" max="120" inputmode="numeric" data-cf="a1" value="${esc(CF.a1)}"></label>
    <label>年齡到<input class="inp" type="number" min="0" max="120" inputmode="numeric" data-cf="a2" value="${esc(CF.a2)}"></label>
    <label class="cfc"><span><input type="checkbox" data-cf="hp" ${CF.hp?"checked":""}> 只看已建保單的客戶</span></label></div>
    <div class="row" style="margin-top:10px"><span class="hint">依系統內的有效保單和商品庫條款計算；沒建檔的保單不會算進去，有買但金額待確認的不列入額度比較。</span><span class="sp"></span>${cfOn()?`<button type="button" class="btn sm" data-act="cfClear">清除條件</button>`:""}</div></div>`:""}</div>`;
}
function vClients(){if(CVIEW==="fam")return vFamGrid();
  const list=filtered();const tags=[...new Set(S.clients.flatMap(c=>c.tags||[]))];
  let lastFam=null;
  const shown=list.slice(0,CSHOW);
  const rows=shown.map(c=>{
    const miss=["ci","med","acc"].filter(k=>covMiss(c,k)).map(k=>({ci:"重疾",med:"實支",acc:"意外"}[k]));
    const lc=lastContactDays(c);
    return `<tr class="click" data-act="openClient" data-id="${c.id}">
      <td><div class="who"><span class="av">${esc((c.name||"?").slice(-2))}</span><div><div class="nm">${esc(c.name)}</div><div class="sub">${c.birthday?age(c.birthday)+" 歲":""}${c.gender?"・"+esc(c.gender):""}${c.job?"・"+esc(c.job):""}</div><div class="mline show-m">${(c.policies||[]).filter(active).length} 張・${fmt(annualSum(c))} 元/年${miss.length?" ・"+miss.map(m=>`<i>缺${m}</i>`).join(""):""}</div></div></div></td>
      <td class="hide-m">${c.family?`<span class="tag">🏠 ${esc(c.family)}</span>${c.relation?`<span class="sub">${esc(c.relation)}</span>`:""}`:"<span class='sub'>—</span>"}</td>
      <td><span class="tag ${STAGE_TAG[c.stage||"潛在"]}">${esc(c.stage||"潛在")}</span></td>
      <td class="hide-m">${(c.policies||[]).filter(active).length} 張<div class="sub">${fmt(annualSum(c))} 元/年</div></td>
      <td class="hide-m">${miss.length?miss.map(m=>`<span class="tag r">缺${m}</span>`).join(""):`<span class="tag g">基本齊全</span>`}</td>
      <td class="hide-m sub">${lc>=9999?"—":lc===0?"今天":lc+" 天前"}</td>
      <td class="hide-m">${(c.tags||[]).map(t=>`<span class="tag o">${esc(t)}</span>`).join("")}</td></tr>`;
  }).join("");
  return `<div class="top ptop"><div><h1>客戶保單資訊</h1><div class="sub">共 ${S.clients.length} 位${list.length!==S.clients.length?`・符合 ${list.length} 位`:""}</div></div>
   <div class="row pact"><div class="seg"><button class="btn sm on" data-act="cview" data-v="list">☰ 列表</button><button class="btn sm" data-act="cview" data-v="fam">🏠 家庭</button></div>${pMore(`<button class="pmi" data-act="bulkPdf">📂 批次匯入保單 PDF</button>${S.isAdmin?`<label class="pmi">📥 匯入永旭保單<input type="file" id="polFile" accept=".json,application/json" style="display:none"></label><button class="pmi" data-act="polAudit">🩺 保單健檢</button>`:""}${list.length&&(S.filter!=="all"||cfOn())?`<button class="pmi" data-act="bulkMsg">📣 對這 ${list.length} 位群發關懷訊息</button>`:""}`)}<button class="btn p hide-m" data-act="newClient">＋ 新增客戶</button></div></div>
   ${vCircMarquee()}
   <div class="sbar"><span class="sbi">🔍</span><input class="inp search" id="q" placeholder="搜尋姓名、電話、地址、標籤、家庭…" value="${esc(S.q)}" autocomplete="off"></div>
   <div class="chips hs">${FILTERS.map(f=>`<button class="chip ${S.filter===f.id?"on":""}" data-act="filter" data-f="${f.id}">${f.n}</button>`).join("")}${String(S.filter||"").startsWith("st:")?`<button class="chip on" data-act="filter" data-f="all">階段：${esc(S.filter.slice(3))} ✕</button>`:""}</div>
   ${vCovFilter(list.length)}
   ${tags.length?`<div class="chips hs tagrow"><span class="sub" style="padding:5px 0;flex:0 0 auto">標籤</span>${tags.map(t=>`<button class="chip ${S.tag===t?"on":""}" data-act="tagf" data-t="${esc(t)}">#${esc(t)}</button>`).join("")}</div>`:""}
   <div class="card" style="padding:6px 8px;overflow-x:auto">${list.length?`<table class="tbl"><thead><tr><th>客戶</th><th class="hide-m">家庭</th><th>階段</th><th class="hide-m">保單</th><th class="hide-m">保障缺口</th><th class="hide-m">上次聯絡</th><th class="hide-m">標籤</th></tr></thead><tbody>${rows}</tbody></table>`:`<div class="empty"><b>沒有符合的客戶</b>${S.clients.length?"換個篩選條件試試":"按右上角「新增客戶」開始"}</div>`}</div>
   ${list.length>CSHOW?`<div class="row" style="margin-top:10px;justify-content:center"><button class="btn" data-act="moreC">顯示更多（已顯示 ${shown.length} / ${list.length}）</button></div>`:""}
   ${list.length&&(S.filter!=="all"||cfOn())?`<div class="row hide-m" style="margin-top:12px"><button class="btn" data-act="bulkMsg">📣 對這 ${list.length} 位群發關懷訊息</button></div>`:""}
   <button class="dfab" data-act="newClient" aria-label="新增客戶" title="新增客戶">＋</button>`;
}
function pMore(inner){if(!String(inner).trim())return "";return `<details class="pmore"><summary class="btn" title="更多功能">⋯<span class="hide-m"> 更多</span></summary><div class="pmenu">${inner}</div></details>`}
function remHideSet(){try{return new Set(JSON.parse(localStorage.getItem("stark-rem-hide")||"[]"))}catch(e){return new Set()}}
function vRem(){
  const hide=remHideSet();
  const rs=reminders(S.remDays).filter(r=>r.kind!=="birthday"&&!hide.has(r.kind));const groups={};rs.forEach(r=>(groups[r.kind]=groups[r.kind]||[]).push(r));
  const kinds=Object.keys(KIND).filter(k=>k!=="birthday"&&!hide.has(k));
  /* 生日、增齡、行程已整合到總覽「客戶關懷」，這頁只放保單相關提醒 */
  const hideItems=[["payment","繳費"],["paidup","期滿"],["follow","追蹤"]];
  const openAttr=(()=>{try{return localStorage.getItem("stark-rhide-open")==="1"?"open":""}catch(e){return""}})();
  return `<div class="top ptop stackm"><div><h1>保單提醒</h1><div class="sub">繳費・期滿・追蹤｜生日、增齡、行程在 <a href="#dashboard">總覽</a></div></div>
   <div class="row pact"><div class="seg">${[7,30,60,90].map(d=>`<button class="btn sm ${S.remDays===d?"on":""}" data-act="remDays" data-d="${d}">${d} 天</button>`).join("")}</div>${S.isAdmin?`<details class="rhide" ${openAttr} ontoggle="try{localStorage.setItem('stark-rhide-open',this.open?'1':'0')}catch(e){}"><summary class="btn sm">⚙ 顯示設定 ▾</summary><div class="rhidebox"><div class="sub" style="font-size:12px;margin-bottom:2px">勾選＝顯示，取消＝隱藏</div>${hideItems.map(([k,n])=>`<label><input type="checkbox" data-act="remHideTog" data-k="${k}" ${hide.has(k)?"":"checked"}>${n}</label>`).join("")}</div></details>`:""}</div></div>
   <div class="rsum">${kinds.length?kinds.map(k=>{const n=(groups[k]||[]).length;return `<div class="rsi"><span class="dot" style="background:${KIND[k].c}"></span><span class="rsn">${KIND[k].n}</span><b>${n}</b>${n?`<button class="btn sm ghost" data-act="bulkKind" data-k="${k}" title="把這類訊息全部複製">全部複製</button>`:""}</div>`}).join(""):`<div class="sub" style="padding:8px">提醒類別已全部隱藏，點右上「⚙ 顯示設定」可開回。</div>`}</div>
   <div class="card ralist">${rs.length?rs.map(remItem).join(""):`<div class="empty"><b>這段期間沒有提醒</b>${hide.size?"（部分類別已隱藏）":"客戶填上生日、保單生效日與繳別後，系統就會自動排出提醒。"}</div>`}</div>`;
}
/* 骨折日數表：壽險公會傷害保險示範條款「骨折別所定日數表」 */
/* [部位, 公會骨折未住院日數, 國泰真好骨力「骨折別表」完全骨折給付比例%] */
const FRAC_BONES=[["指骨",14,3],["趾骨",14,3],["鼻骨、眶骨（含顴骨）",14,12],["掌骨",14,12],["蹠骨",14,12],["下顎（齒槽醫療除外）",20,20],["肋骨",20,20],["鎖骨",28,30],["橈骨或尺骨",28,30],["膝蓋骨",28,30],["肩胛骨",34,35],["椎骨（胸椎、腰椎、尾骨）",40,40],["骨盤（腸骨、恥骨、坐骨、薦骨）",40,40],["臂骨（上臂）",40,40],["橈骨與尺骨",40,40],["腕骨（一手或雙手）",40,40],["脛骨或腓骨",40,40],["踝骨（一足或雙足）",40,40],["頭蓋骨",50,60],["股骨（大腿骨）",50,60],["脛骨及腓骨",50,60],["大腿骨頸",60,80]];
const FRAC_DEF=14;
function fracSel(){const bi=Math.min(FRAC_BONES.length-1,Math.max(0,S.fBone!==""&&S.fBone!=null&&Number.isFinite(+S.fBone)?Math.floor(+S.fBone):FRAC_DEF));return {bi,bone:FRAC_BONES[bi],dg:FRAC_DEG.find(d=>d[0]===S.fDeg)||FRAC_DEG[0]}}
const FRAC_DEG=[["full","完全骨折",1],["part","不完全骨折",0.5],["crack","骨裂（龜裂）",0.25]];
function wfix(n){return (Math.round(n*100)/100).toString()}
function vClaims(){
  const cs=S.clients;if(!cs.length)return `<div class="top"><h1>怎麼賠</h1></div><div class="card empty"><b>先新增客戶與保單</b>系統會依保單上的保障額度，模擬各種情境的理賠金額。</div>`;
  if(!cById(S.claimCid))S.claimCid=cs[0].id;
  const c=cById(S.claimCid);const v=covG(c).v;
  const days=Number.isFinite(S.cDays)?Math.max(0,S.cDays):(S.claimSc==="frac"?0:10),cost=Number.isFinite(S.cCost)?Math.max(0,S.cCost):(S.claimSc==="frac"?1:30),months=S.cMonths||12;
  const yuanOf=k=>{const r=parseRange(covParts(c,k).num);return r?r.min:0};
  const {bi,bone,dg}=fracSel();
  const fDays=bone[1]*dg[2],aHosp=yuanOf("a_hosp"),rInj=yuanOf("r_inj")/10000,aFrac=yuanOf("a_frac")/10000;
  const unHosp=Math.max(0,fDays-days);
  const coNm=p=>stripCode(p.product||"").replace(/^[\u4e00-\u9fff]{2,4}人壽/,"");
  const isFracIns=p=>/骨力|骨折|筋骨/.test(p.product||"")&&!/未住院/.test(p.product||"");
  const dayTxt=bone[1]+" 天 × "+(dg[2]===1?"1":dg[2]===0.5?"1/2":"1/4")+(days?" − 住院 "+days+" 天":"");
  const unPols=(c.policies||[]).filter(active).filter(p=>!isFracIns(p)&&!/交通/.test(p.product||"")&&/傷害|意外/.test(p.product||"")).map(p=>{const r=parseRange(policyCovd(p).a_hosp);return {p,a:r?r.min*(isUSD(p)?usdRate():1):0}}).filter(x=>x.a>0);
  const unRows=unPols.length?unPols.map(x=>[coNm(x.p)+" 骨折未住院（日額 "+fmt(x.a)+" 元 × 1/2 × "+dayTxt+(/擇優/.test(x.p.product||"")?"；擇優型，與實支擇高給付":"")+"）",x.a/2*unHosp/10000]):[["骨折未住院（意外日額型保單）",0]];
  const fracItems=[...(days>0?[["意外住院日額 × "+days+" 天",aHosp*days/10000]]:[]),...unRows,(days>0?["疾病實支（醫療費 "+cost+" 萬）",Math.min(cost,v.med)]:["疾病實支（未住院，住院實支不啟動）",0,"na"])];
  fracItems.push(["意外實支（醫療費 "+cost+" 萬）",Math.min(cost,rInj)]);
  if(S.fSurg){const oOpd=yuanOf("o_opd")/10000,rOpd=yuanOf("r_opd")/10000;
    fracItems.push(["門診／急診手術實支（醫療費 "+cost+" 萬）",Math.min(cost,rOpd)]);
    if(oOpd>0)fracItems.push(["門診手術定額（依手術表倍數核定，如縫合）",oOpd,"cap"]);else fracItems.push(["門診手術定額",0])}
  const fracPols=(c.policies||[]).filter(active).filter(isFracIns);
  const dgTxt=dg[2]===1?"":dg[2]===0.5?" × 1/2":" × 1/4";
  const fracRaw=p=>{let b=policyBase(p);if(b!=null&&b<10000&&!/萬|元|美元|USD/i.test(String(p.sumText||"")))b*=10000;return b||0};
  const fracBase=p=>{const b=fracRaw(p);return b?b*(isUSD(p)?usdRate():1):0};
  const fracNm=p=>coNm(p)||"骨折險";
  /* 骨折給付有年齡上限的商品：N65 意萬平安，保險年齡未滿 16 歲才給付意外骨折 */
  const FRAC_AGE=[{re:/意萬平安|[(（]N65[)）]/,max:16}];
  const insAge=(()=>{const b=pd(c.birthday);if(!b)return null;const t=today();let m=(t.getFullYear()-b.getFullYear())*12+t.getMonth()-b.getMonth();if(t.getDate()<b.getDate())m--;return Math.floor(m/12)+(m%12>=6?1:0)})();
  const fracOver=p=>{const r=FRAC_AGE.find(x=>x.re.test(p.product||""));return r&&insAge!=null&&insAge>=r.max?r.max:0};
  const fracSum=fracPols.reduce((a,p)=>a+(fracOver(p)?0:fracBase(p)),0);
  fracPols.forEach(p=>{const b=fracRaw(p);const nm=fracNm(p);const std=/骨力|意萬平安/.test(p.product||"");
    const ov=fracOver(p);if(ov){fracItems.push([nm+"（保險年齡 "+insAge+" 歲，滿 "+ov+" 歲後不給付骨折）",0,"na"]);return}
    if(!b){fracItems.push([nm+"（保單未填保額，無法換算）",0]);return}
    const amt=b*(isUSD(p)?usdRate():1)*bone[2]/100*dg[2]/10000;
    fracItems.push([nm+"（保額 "+wfix(b/10000)+" 萬 × "+bone[2]+"%"+dgTxt+(std?"":"，比例暫用國泰骨折別表，請以條款核對")+"）",amt])});
  if(!fracPols.length){if(aFrac>0)fracItems.push(["意外骨折保險金（最高，依部位比例核定）",aFrac,"cap"]);else fracItems.push(["骨折險（定額給付，如真好骨力）",0])}
  const SC={
    cancer:{n:"罹患癌症",items:[["重大傷病/重疾",v.ci],["癌症一次金",v.cancer],["住院日額 × "+days+" 天",v.hosp*days/10000],["疾病實支（醫療費 "+cost+" 萬）",Math.min(cost,v.med)]]},
    accident:{n:"嚴重車禍 / 意外住院",items:[["住院日額 × "+days+" 天",v.hosp*days/10000],["疾病實支（醫療費 "+cost+" 萬）",Math.min(cost,v.med)],["意外實支（醫療費 "+cost+" 萬）",Math.min(cost,rInj)],["意外失能（以 1 級失能計）",v.acc]]},
    stroke:{n:"中風 / 心肌梗塞",items:[["重大傷病/重疾",v.ci],["住院日額 × "+days+" 天",v.hosp*days/10000],["疾病實支（醫療費 "+cost+" 萬）",Math.min(cost,v.med)],["長照月給付 × "+months+" 月",v.ltc*months],["失能扶助 × "+months+" 月",v.dis*months]]},
    death:{n:"疾病身故",items:[["壽險身故",v.life]]},
    accdeath:{n:"意外身故",items:[["壽險身故",v.life],["意外身故",v.acc]]},
    ltc:{n:"失能 / 需長期照顧",items:[["長照月給付 × "+months+" 月",v.ltc*months],["失能扶助 × "+months+" 月",v.dis*months]]},
    frac:{n:"骨折",items:fracItems}
  };
  const sc=SC[S.claimSc]||SC.cancer;const tot=sc.items.reduce((a,i)=>a+(i[2]==='cap'?0:i[1]),0);
  return `<div class="top ptop"><div><h1>怎麼賠</h1><div class="sub">依客戶有效保單試算理賠金額，僅供說明參考，實際以條款與保險公司核定為準</div></div></div>
  <div class="grid g2">
    <div class="card"><h2>1. 選客戶與情境</h2>
      <label class="sub">客戶</label><select class="inp" id="claimCid">${cs.map(x=>`<option value="${x.id}" ${x.id===c.id?"selected":""}>${esc(x.name)}${x.family?"（"+esc(x.family)+"）":""}</option>`).join("")}</select>
      <div class="chips">${Object.keys(SC).map(k=>`<button class="chip ${S.claimSc===k?"on":""}" data-act="claimSc" data-k="${k}">${SC[k].n}</button>`).join("")}</div>
      ${S.claimSc==="frac"?`<div class="fracbox"><label class="sub">骨折部位</label><select class="inp" id="fBone">${FRAC_BONES.map((b,i)=>`<option value="${i}" ${i===bi?"selected":""}>${b[0]}（${b[1]} 天／骨折險 ${b[2]}%）</option>`).join("")}</select>
        <label class="sub" style="display:block;margin-top:10px">骨折程度</label><div class="seg fdeg">${FRAC_DEG.map(d=>`<button class="btn sm ${d===dg?"on":""}" data-act="fDeg" data-k="${d[0]}">${d[1]}</button>`).join("")}</div>
        <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px"><input type="checkbox" id="fSurg" ${S.fSurg?"checked":""}> 有門診／急診手術（如創傷縫合、打鋼釘）</label>${S.fSurg?`<div class="hint">日額型醫療險（如全心住院日額）的門診手術多按日額倍數給付，保單明細沒填「門診手術」的不會列入，請另看條款。</div>`:""}
        <div class="hint" style="margin-top:6px">日數依公會示範條款、骨折險比例依國泰真好骨力「骨折別表」；不完全骨折 1/2、骨裂 1/4。住院天數填 0 ＝ 完全沒住院。客戶名下有「骨力／骨折」保單會自動帶入保額換算。</div></div>`:""}
      <div class="form" style="grid-template-columns:1fr 1fr 1fr">
        <label>住院天數<input class="inp" type="number" min="0" id="cDays" value="${days}"></label>
        <label>醫療費用（萬）<input class="inp" type="number" min="0" id="cCost" value="${cost}"></label>
        <label>照護月數<input class="inp" type="number" min="0" id="cMonths" value="${months}"></label>
      </div>
      <h3 style="margin-top:18px">${esc(c.name)} 目前保障</h3>
      ${COV.map(x=>`<div class="row" style="justify-content:space-between;font-size:13.5px;padding:3px 0;border-bottom:1px dashed var(--line)"><span>${x.k==="med"?"疾病實支":x.n}</span><b>${fmt(v[x.k])} ${x.u}</b></div>`+(x.k==="med"?`<div class="row" style="justify-content:space-between;font-size:13.5px;padding:3px 0;border-bottom:1px dashed var(--line)"><span>意外實支</span><b>${wfix(rInj)} 萬/次</b></div>`:"")).join("")}
      <div class="row" style="justify-content:space-between;font-size:13.5px;padding:3px 0;border-bottom:1px dashed var(--line)"><span>骨折險（定額）${fracPols.length>1?`<span class="sub">・${fracPols.length} 張</span>`:""}</span><b>${wfix(fracSum/10000)} 萬</b></div>
      ${fracPols.map(p=>{const b=fracBase(p);const ov=fracOver(p);return `<div class="row" style="justify-content:space-between;font-size:12.5px;padding:2px 0 2px 14px;color:var(--muted)"><span>└ ${esc(fracNm(p))}</span><span>${ov?`<s>${wfix(b/10000)} 萬</s> 滿 ${ov} 歲不保骨折`:b?wfix(b/10000)+" 萬":`<span style="color:var(--bad)">未填保額</span>`}</span></div>`}).join("")}
    </div>
    <div class="card"><h2>2. 「${sc.n}」可能理賠</h2>
      <table class="tbl claimtbl"><thead><tr><th>給付項目</th><th>金額（萬元）</th></tr></thead><tbody>
      ${sc.items.map(i=>`<tr><td>${i[0]}</td><td><b>${i[2]==="na"?`<span style="color:var(--muted)">不給付</span>`:i[2]==="cap"?"最高 "+wfix(i[1])+"（另計）":i[1]>0?wfix(i[1]):`<span style="color:var(--bad)">0（無此保障）</span>`}</b></td></tr>`).join("")}
      </tbody></table>
      <div class="row" style="margin-top:16px;justify-content:space-between"><span>合計約</span><span class="total">${wfix(tot)} 萬元</span></div>
      ${["frac","accident"].includes(S.claimSc)?`<div class="hint" style="margin-top:10px">疾病實支與意外實支各自在限額內試算（跨險種），實際以各家條款正副本規定為準。</div>`:""}
      ${sc.items.some(i=>!i[2]&&i[1]<=0)?`<div class="banner" style="margin-top:14px">⚠ 有項目為 0，代表這個情境下有保障缺口，是很好的溝通切入點。</div>`:""}
      <button class="btn a" style="margin-top:8px" data-act="copyClaim">複製試算摘要給客戶</button>
    </div>
  </div>`;
  /* stash for copy */
}
function claimText(){
  const el=document.querySelector(".claimtbl");if(!el)return "";
  const c=cById(S.claimCid);let sc=document.querySelector("[data-act=claimSc].on").textContent;if(S.claimSc==="frac"){const {bone:b,dg:d}=fracSel();sc+="："+b[0].replace(/（.*$/,"")+" "+d[1]}
  const rows=[...el.querySelectorAll("tbody tr")].map(tr=>"・"+tr.cells[0].textContent+"："+tr.cells[1].textContent);
  return `${c.name}您好，幫您整理「${sc}」情境下，現有保單大約可以理賠：\n${rows.join("\n")}\n合計約 ${document.querySelector(".total").textContent}\n（試算僅供參考，實際以保單條款為準）\n— ${agentName()}`;
}
function vSvc(){
  const all=S.clients.flatMap(c=>(c.services||[]).map(s=>({c,s}))).sort((a,b)=>(a.s.status==="完成")-(b.s.status==="完成")||(b.s.date||"").localeCompare(a.s.date||""));
  const open=all.filter(x=>x.s.status!=="完成");
  return `<div class="top"><div><h1>服務件追蹤</h1><div class="sub">理賠申請、扣款變更、契約變更等保全服務，一眼看到哪些還沒結案</div></div></div>
  <div class="grid k4" style="margin-bottom:14px">${SVC_ST.map(s=>`<div class="card kpi"><div class="l">${s}</div><div class="v">${all.filter(x=>x.s.status===s).length}</div></div>`).join("")}</div>
  <div class="card" style="padding:6px 8px;overflow-x:auto">${all.length?`<table class="tbl"><thead><tr><th>日期</th><th>客戶</th><th>類型</th><th>狀態</th><th class="hide-m">說明</th></tr></thead><tbody>
  ${all.map(x=>`<tr class="click" data-act="openClient" data-id="${x.c.id}" data-tab="svc"><td>${esc(x.s.date)}</td><td class="nm">${esc(x.c.name)}</td><td>${esc(x.s.type)}</td><td><span class="tag ${x.s.status==="完成"?"g":x.s.status==="待補件"?"r":"y"}">${esc(x.s.status)}</span></td><td class="hide-m sub">${esc(x.s.note)}</td></tr>`).join("")}
  </tbody></table>`:`<div class="empty"><b>目前沒有服務件</b>到客戶頁的「服務件」分頁新增理賠或保全申請。</div>`}</div>
  ${open.length?`<div class="hint" style="margin-top:8px">未結案 ${open.length} 件</div>`:""}`;
}
/* 管理員專屬：LINE 電子名片（GitHub Pages + LIFF） */
const MY_ECARD={page:"https://sunghan69-sudo.github.io/card/",liff:"https://liff.line.me/2012764589-B07h9e5m",img:"https://sunghan69-sudo.github.io/card/card.jpg"};
function myCardText(){return ["【蔡松翰｜資深副總】","永旭保險經紀人．彰北營業部　MDRT","📱 0987-734-588","☎ 04-7119957","✉ sunghan69@gmail.com","📍 500 彰化市延平路 38 號 2 樓","壽險 13 家・產險 14 家｜品牌不受限　專業更客觀","👉 電子名片："+MY_ECARD.liff].join("\n")}
function vMyCard(){
  const L=MY_ECARD.liff, share="https://line.me/R/msg/text/?"+encodeURIComponent("這是我的電子名片，存起來方便聯絡 👉 "+L);
  return `<div class="top"><div><h1>電子名片</h1><div class="sub">你的 LINE 電子名片（永旭藍銀版）。在 LINE 打開連結，可直接「分享名片給好友」</div></div></div>
  <div class="grid g2"><div>
    <div class="card" style="padding:0;overflow:hidden;max-width:420px"><iframe src="${MY_ECARD.page}" title="蔡松翰 LINE 電子名片" style="display:block;width:100%;height:760px;border:0;background:#EEF1F5" loading="lazy"></iframe></div>
  </div><div>
    <div class="card"><h2>名片連結</h2><div class="msgbox" style="word-break:break-all">${L}</div>
      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
        <a class="btn p" href="${L}?share=1" target="_blank" rel="noopener">分享名片卡給好友</a>
        <button class="btn a" data-act="copyMyCardLink">複製名片連結</button>
        <a class="btn" href="${share}" target="_blank" rel="noopener">傳文字連結</a>
      </div>
      <div class="hint" style="margin-top:10px">按「分享名片卡給好友」會打開 LINE，直接跳出選好友畫面；對方收到的是藍銀名片卡＋「打電話」「看完整名片」按鈕。</div></div>
    <div class="card" style="margin-top:14px"><h2>名片文字</h2><div class="msgbox">${esc(myCardText())}</div><div class="row" style="margin-top:12px"><button class="btn a" data-act="copyCard">複製名片文字</button></div></div>
    <div class="card" style="margin-top:14px"><h2>分享卡片預覽</h2><img src="${MY_ECARD.img}" alt="分享卡片" style="display:block;width:100%;max-width:380px;border-radius:14px"></div>
  </div></div>`;
}
function vCard(){
  if(isAdminUser())return vMyCard();
  const p=S.profile;
  const text=cardText();
  return `<div class="top"><div><h1>電子名片</h1><div class="sub">在「設定」填寫你的資料，這裡會自動產生名片，可複製文字轉傳給客戶</div></div></div>
  <div class="grid g2"><div>
    <div class="ecard"><div class="tt">${esc(p.company||"公司名稱")}</div><div class="nmx">${esc(p.agent||"你的名字")}</div><div class="tt">${esc(p.title||"職稱")}</div>
      <div class="sl">${esc(p.slogan||"用心規劃，做您一輩子的保險顧問")}</div>
      ${p.phone?`<div class="ln">📱 ${esc(p.phone)}</div>`:""}${p.line?`<div class="ln">💬 LINE：${esc(p.line)}</div>`:""}${p.email?`<div class="ln">✉ ${esc(p.email)}</div>`:""}${p.area?`<div class="ln">📍 服務區域：${esc(p.area)}</div>`:""}
    </div></div>
    <div class="card"><h2>名片文字</h2><div class="msgbox">${esc(text)}</div><div class="row" style="margin-top:12px"><button class="btn a" data-act="copyCard">複製名片文字</button><a class="btn" href="#setup">編輯資料</a></div></div>
  </div>`;
}
function cardText(){if(isAdminUser())return myCardText();const p=S.profile;return [`【${p.agent||"你的名字"}｜${p.title||"保險顧問"}】`,p.company,p.slogan?"「"+p.slogan+"」":"",p.phone?"📱 "+p.phone:"",p.line?"💬 LINE："+p.line:"",p.email?"✉ "+p.email:"",p.area?"📍 服務區域："+p.area:"","保單健檢・理賠協助・家庭保障規劃，歡迎隨時聯絡我！"].filter(Boolean).join("\n")}
function vSetup(){
  const p=S.profile;const f=(k,n,ph)=>`<label>${n}<input class="inp" name="${k}" value="${esc(p[k])}" placeholder="${esc(ph||"")}"></label>`;
  return `<div class="top ptop"><div><h1>設定</h1><div class="sub">個人資料・保障目標・訊息範本・帳號與備份</div></div></div>
  <form class="card" id="profForm"><h2>個人資料（名片與訊息署名用）</h2><div class="form">
    ${f("agent","姓名","例：Justin")}${f("title","職稱","例：資深副總")}${f("company","公司","")}${f("phone","手機","")}${f("line","LINE ID","")}${f("email","Email","")}
    <label class="w2">一句話介紹<input class="inp" name="slogan" value="${esc(p.slogan)}" placeholder="用心規劃，做您一輩子的保險顧問"></label>${f("area","服務區域","例：雙北")}<label>美元匯率（換算台幣用）<input class="inp" type="number" step="0.01" name="usdRate" value="${esc(p.usdRate||"")}" placeholder="預設 32"></label>
    <div class="sec">保障建議目標（用於缺口分析，可依你的規劃理念調整）</div>
    ${COV.map(x=>`<label>${x.n}（${x.u}）<input class="inp" type="number" min="0" name="t_${x.k}" value="${(p.targets||{})[x.k]!=null?esc(p.targets[x.k]):""}" placeholder="預設 ${x.t}"></label>`).join("")}
    <div class="hint w3">壽險目標：若客戶有填年收入，取「年收入 × 10」與上方設定的較大值。</div>
    <div class="sec">LINE 訊息範本（可用 {name} 客戶名、{agent} 你的名字、{product} 商品、{amount} 金額、{date} 日期）</div>
    ${[["birthday","生日祝福"],["payment","繳費提醒"],["paidup","繳費期滿"],["follow","追蹤約訪"],["agein","保險年齡增齡提醒"],["care","一般關懷 / 群發"]].map(([k,n])=>`<label class="w3">${n}<textarea class="inp" rows="2" name="tpl_${k}">${esc((p.tpl||{})[k]||DEF_TPL[k])}</textarea></label>`).join("")}
  </div><div class="row" style="margin-top:16px"><button class="btn p" type="submit">儲存設定</button></div></form>
  <div class="card" style="margin-top:14px"><h2>帳號與同步</h2>${S.mode==="cloud"?`<div class="row"><span>☁ 已登入：<b>${esc(S.email)}</b>，手機與電腦即時同步</span><span class="sp"></span><button class="btn" data-act="logout">登出</button></div>`:`<div class="row"><span>💾 目前是本機模式</span><span class="sp"></span><button class="btn p" data-act="toCloud">改用雲端同步</button></div>`}
    <div class="hint" style="margin-top:8px">從 claude.ai 版本搬資料過來：在舊版「設定 → 複製完整備份 JSON」，再到這裡按「匯入 JSON 備份」貼上。</div></div>
  <div class="card" style="margin-top:14px"><h2>資料備份與匯入</h2><div class="hint" style="margin-bottom:10px">建議每月備份一次。CSV 可貼到 Excel / Google 試算表；JSON 可用來完整還原。</div>
    <div class="row"><button class="btn" data-act="exportCsv">複製客戶 CSV</button><button class="btn" data-act="exportPol">複製保單 CSV</button><button class="btn" data-act="exportJson">複製完整備份 JSON</button><button class="btn" data-act="importJson">匯入 JSON 備份</button><button class="btn" data-act="demo">載入示範資料</button></div></div>`;
}
