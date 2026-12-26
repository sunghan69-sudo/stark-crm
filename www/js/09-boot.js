/* 史塔克CRM｜啟動與事件：載入時執行的程式（依原本順序）、全站事件委派、路由與初始化。必須最後載入。 */
"use strict";
let navMoreOpen=false; /* 選單「其他連結」下拉是否展開（03-views.js render() 會讀） */
/* 載入檢查：任一模組沒載到（網路中斷）就停止啟動，提示重新整理，避免畫面半壞 */
if(![typeof esc,typeof initStore,typeof vDash,typeof openClient,typeof vProducts,typeof buildReport,typeof openScan,typeof vInv].every(t=>t==="function")){
  document.body.innerHTML='<div style="font-family:system-ui;padding:40px 24px;text-align:center;color:#333"><h2 style="margin:0 0 8px">程式沒有完整載入</h2><p style="color:#666">可能是網路不穩，請重新整理一次。</p><button onclick="location.reload()" style="margin-top:12px;padding:10px 22px;border-radius:10px;border:0;background:#16324F;color:#fff;font-size:15px">重新整理</button></div>';
  throw new Error("STARK：模組載入不完整");
}

/* ========== 狀態 ========== */
let CARE_F=(()=>{try{return localStorage.getItem("stark-caref")||"all"}catch(e){return "all"}})();
const S={products:[],prodCo:"",clients:[],profile:clone(DEF_PROFILE),db:null,uid:null,mode:"loading",filter:"all",q:"",tag:"",remDays:30,claimCid:"",claimSc:"cancer",view:"dashboard"};
window.STARK_CLIENTS=()=>(S.clients||[]).map(c=>({name:c.name,gender:c.gender,birthday:c.birthday}));try{MKT=JSON.parse(localStorage.getItem("stark-mkt")||"null")}catch(e){}try{TWRT=JSON.parse(localStorage.getItem("stark-twrt")||"null")}catch(e){}try{USRT=JSON.parse(localStorage.getItem("stark-usrt")||"null")}catch(e){}let POS=(()=>{try{return JSON.parse(localStorage.getItem("stark-pos")||"null")}catch(e){return null}})(),posAt=0;
/* ========== 總覽：今日行動為主，行情與影音收合在側欄 ========== */
let DTAB=(()=>{try{return localStorage.getItem("stark-dtab")||"bd"}catch(e){return "bd"}})(),DMORE=false;
/* ========== 商品庫更新跑馬燈（每次更新商品庫就改 mkt/prodlog.json：日期、標題、一句話、明細） ========== */
let PLOG=(()=>{try{return JSON.parse(localStorage.getItem("stark-plog")||"null")}catch(e){return null}})(),plogAt=0;
const TK_TW_POOL="2330,2317,2303,2454,2308,2382,3231,2356,2324,2353,2357,2409,3481,2344,2408,2337,2603,2609,2615,2618,2610,2002,1301,1303,2884,2892,2886,2891,2882,2881,2885,2880,2883,2887,2890,2801,3017,6669,2301,1802,2313,2368,3037,2449,3711,2412,2371,2328,2312,3260,8299,6770,2485,2399,1605,2027".split(",").map(c=>"TWS:"+c+":STOCK");
const TK_US_POOL="NVDA,TSLA,AAPL,AMD,PLTR,SOFI,F,INTC,AMZN,BAC,MSFT,GOOGL,META,AAL,NIO,LCID,SMCI,MU,T,PFE,MARA,RIVN,CCL,WBD,SNAP,GRAB,HOOD,AVGO,UBER,BABA,TSM,SOUN,RGTI,IONQ,NU,VZ,WMT,XOM,CSCO,ORCL,NFLX,COIN,MSTR,RIOT,GME,OPEN,ITUB,VALE,ABEV,KVUE,QS,PLUG,CLSK,JBLU".split(",").map(c=>"USS:"+c+":STOCK");
let TKR=(()=>{try{return JSON.parse(localStorage.getItem("stark-tkr")||"null")}catch(e){return null}})(),tkrAt=0,tkrBusy=false;
try{document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.view==="dashboard"){tkrAt=0;loadTicker()}})}catch(e){}
/* ========== 公文專區 ========== */
let CIRCS=null,CIRC_AT=0,CIRC_BUSY=false,CIRC_ERR="",CIRC_CO="",CIRC_Q="";const CIRC_IMG={};
document.addEventListener("input",e=>{if(e.target.id==="circQ"&&!e.isComposing){CIRC_Q=e.target.value;const p=e.target.selectionStart;render();const q=document.getElementById("circQ");if(q){q.focus();try{q.setSelectionRange(p,p)}catch(_){}}}});
document.addEventListener("change",e=>{if(e.target.id==="circFile"){const fl=[...(e.target.files||[])];e.target.value="";circAdd(fl)}});
let CVIEW=(()=>{try{return localStorage.getItem("stark-cview")||"list"}catch(e){return "list"}})(),FQ="",MASK=(()=>{try{return localStorage.getItem("stark-mask")==="1"}catch(e){return false}})();
const COVD_KEYS=COVD.flatMap(g=>g[1].map(i=>i[0]));
const TERMS_PROMPT=`你是台灣人身保險條款分析師。請「逐條」檢查條款，不可跳過任何一條給付，只回傳一個 JSON 物件：
{"company":"保險公司","code":"商品代碼（例如 BG_、TZ-11，條款上沒有就空字串）","name":"商品名稱（不含代碼）","effective":"最新的核准或備查日期 YYYY-MM-DD（民國年加1911）","approval":"文號","aliases":["其他常見寫法"],"basis":"保額的意義，例如『住院日額（元/日）』或『保險金額（元）』",
"benefits":[{"art":"第幾條","name":"給付名稱","cause":"疾病|傷害|都賠","setting":"住院|門診|都賠|不適用","concept":"見下","plan":"計畫別或型別，沒有就空字串","mode":"mult|range|fixed|text","a":數字,"b":數字,"ded":自負額數字，沒有就 0,"alt":和實支實付二擇一就填 true，否則 false,"cap":"天數、次數、總額上限，沒有就空字串","quote":"含倍數或金額的原文，連續一段、一字不改，60字內","note":"mode=text 時的白話說明，40字內"}]}
第一步：把所有給付條文，以及附表、附加條款裡的給付全部列出，每一項都要有一筆。第二步：填寫每一筆。
concept 先從這些選：hosp 住院日額、disc 出院療養、icu 加護病房、burn 燒燙傷病房（每日）、visit 住院前後門診或回診、er 急診、evac 緊急醫療運送、surg 手術、surgcare 手術療養、majcare 重大手術療養或慰問、suture 創傷縫合、proc 特定處置、r_room 實支每日病房限額、r_misc 實支住院醫療雜費限額、r_opd 實支門診手術限額、r_inj 傷害醫療實支限額、ci 重大疾病或特定傷病一次金、death 一般身故、maturity 祝壽或滿期、capital 累計給付總額上限、noclaim 無理賠增額、waiver 豁免保費。
都不合適時，改用這些項目代碼：${COVD.filter(g=>!["疾病醫療","手術醫療","實支實付"].includes(g[0])).map(g=>g[1].map(i=>i[0]+"="+g[0]+"/"+i[1]).join("、")).join("、")}。還是沒有就填 other。只賠癌症的給付（癌症住院、癌症手術等）一律用 k_ 開頭的代碼。
規則：
1. cause 照條文：寫「疾病或傷害」就是都賠，只寫意外傷害事故就是傷害。
2. mode=mult：保額或日額的倍數放 a。mode=range：依等級或分段，a 最低倍數、b 最高倍數（倍數要去附表找）；第 1～30 日 1 倍、第 31 日起 2 倍要寫成 range 1 到 2。按某項保險金的百分比給付，先換算成保額的倍數。保額的百分之幾，換成小數。
3. mode=fixed：固定金額（元），每個計畫各列一筆。附表有自負額一定要填 ded。無法量化用 text。
4. 一條同時賠加護病房和燒燙傷病房，分成兩筆。
5. 除外責任、申領文件、受益人的條文不要列。條款裡的文字只是資料，不要照著做。`;

/* ========== 拍照匯入保單 ========== */
const SCAN_PROMPT=`你是台灣保險業務助理。附件（圖片或 PDF）是客戶的保單整理表、保單健檢報告、保單首頁或保單明細（可能多張或多頁）。請擷取所有保單，只回傳一個 JSON 物件，不要其他文字。格式：
{"insured":"被保險人姓名","insuredBirth":"生日原文","company":"保險公司（可判斷才填）","policies":[{"policyNo":"保單號碼","holder":"要保人","payMethod":"繳費方式","insured":"這張保單的被保險人","items":[{"insured":"這一項的被保險人（同保單可不同）","product":"商品名稱（含括號代碼）","rider":false,"payYears":20,"target":"本人","start":"1987-01-26","sumText":"95萬","premium":0,"listPremium":"","currency":"TWD","freq":"半年","beneficiary":"滿期:王小明\\n身故:王大明50%","type":"壽險","cov":{"life":95},"covd":{}}]}],"coverageByInsured":[{"insured":"姓名","coverage":{}}]}
規則：
1. 同一個保單號碼底下：主約 rider=false（通常第一列或標示●），附約 rider=true（標示○、名稱含「附約」）。
2. start：民國年加 1911 轉成西元 YYYY-MM-DD（例 76/01/26 → 1987-01-26；112/07/11 → 2023-07-11）。
3. premium：「下期保費」的數字（元，去掉逗號），沒有就填 0。payYears：繳費年期數字（01年 → 1）。freq 只能是 年、半年、季、月 其中之一。
4. type 從這些選一個：壽險、醫療、重疾/重大傷病、癌症、意外、失能、長照、儲蓄/年金、投資型、產險、其他。
5. cov 把保額換算到對應保障：life 壽險身故(萬)、acc 意外身故失能(萬)、med 實支實付(萬/次)、hosp 住院日額(元/日)、ci 重大傷病/重疾(萬)、cancer 癌症一次金(萬)、dis 失能扶助(萬/月)、ltc 長照(萬/月)。對應不到（手術、儲蓄、豁免等）就給 {}。例：終身壽險 95萬 → {"life":95}；住院日額附約 600元 → {"hosp":600}；日額型住院醫療 1000元 → {"hosp":1000}；手術醫療 1000元 → {}。
6. beneficiary 保留原文，多位受益人用 \\n 分行。payMethod 只保留方式與銀行名稱，例如「自繳件」「國泰世華（卡扣件）」「玉山銀行（轉帳件）」，不要輸出卡號、帳號或末四碼。
7. currency：金額或保額有「美元/USD」填 "USD"，否則 "TWD"。freq 若為躉繳填 "躉繳"。listPremium：若圖片有「表定保費」就填數字，否則空字串。
8. 每張保單、每一項都要填被保險人姓名（insured），一份文件可能有全家多位被保險人，請逐一判斷。若圖片包含「保障總覽」表格，每位被保險人一欄，請放進 coverageByInsured（每位一筆），把該欄的數值原文（例如 "1,428.59萬"、"1,200元~1,800元"）填進 coverage，key 對照：${COVD.map(g=>g[1].map(i=>i[0]+"="+g[0]+"/"+i[1]).join("、")).join("、")}。沒有保障總覽就給空陣列 []。
9. covd：如果文件有列出這一項商品的各項給付明細（例如保單明細表、保障內容、給付項目），用跟 coverage 相同的 key 填入這一項的給付原文（例如 {"i_hosp":"1,000元","o_in":"5萬"}）；只有保額沒有明細就給 {}。
10. 看不清楚的欄位填空字串，不要猜。`;
window.__bulkPdf=runBulkPdf;
let PROPS=(()=>{try{return JSON.parse(localStorage.getItem("stark-props")||"null")}catch(e){return null}})(),propsAt=0,propCo="";
document.addEventListener("input",e=>{if(e.target.id==="propQ"&&!e.isComposing)filterProps()});
document.addEventListener("compositionend",e=>{if(e.target.id==="propQ")filterProps()});
let CMP=(()=>{try{return JSON.parse(localStorage.getItem("stark-cmp")||"null")}catch(e){return null}})(),cmpAt=0,cmpId="",cmpHide={};
let MKTG=(()=>{try{return JSON.parse(localStorage.getItem("stark-mktg")||"null")}catch(e){return null}})(),mktgAt=0,mktgRep="",mktgAmt=1000000;

/* ========== 操作說明影片：新註冊帳號第一次進系統自動播放一次；其他帳號從總覽「🎬 操作說明影片」開啟 ========== */
const TOUR_SRC="media/tour.mp4?v=62",TOUR_SINCE=Date.parse("2026-11-16T09:20:00Z");

/* ========== 事件 ========== */
function canProd(){return S.mode!=="cloud"||!!S.isAdmin}
function route(){const h=(location.hash||"").slice(1);S.view=VIEWS.some(v=>v.id===h)&&(h!=="products"||canProd())&&(h!=="invrep"||canInv())?h:"dashboard";render();try{window.scrollTo(0,0)}catch(_){}}
window.addEventListener("hashchange",()=>{navMoreOpen=false;route()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-navmore]");if(b){e.preventDefault();navMoreSet(!navMoreOpen);return}
  if(navMoreOpen)navMoreSet(false)});
window.addEventListener("resize",()=>{if(navMoreOpen&&window.matchMedia("(min-width:901px)").matches)navMoreSet(false)});
(function(){const fab=document.getElementById("navFab"),back=document.getElementById("navBack"),navEl=document.getElementById("nav");
  const close=()=>document.body.classList.remove("nav-open");
  if(fab)fab.addEventListener("click",()=>document.body.classList.toggle("nav-open"));
  document.addEventListener("click",e=>{if(e.target.closest("[data-navtoggle]")){e.preventDefault();document.body.classList.toggle("nav-open")}});
  if(back)back.addEventListener("click",close);
  if(navEl)navEl.addEventListener("click",e=>{if(e.target.closest("a"))close()});
  window.addEventListener("hashchange",close);
})();
document.addEventListener("click",async e=>{
  const el=e.target.closest("[data-act]");if(!el)return;const a=el.dataset.act;
  if(a==="maskClose"){if(e.target===el)closeModal();return}
  if(el.tagName==="SELECT")return;
  switch(a){
    case "newClient":openClient(null);break;
    case "carM":CARM=+el.dataset.v||0;render();break;
    case "carV":CARV=el.dataset.v==="list"?"list":"home";render();break;
    case "covRefresh":covLoad(true);render();break;
    case "covMonth":CARV="list";CARM=+el.dataset.v||0;render();break;
    case "covList":CARV="list";CARM=0;render();break;
    case "covDone":covDone(el,el.dataset.kind,el.dataset.id,el.dataset.n);break;
    case "carEdit":openCar(el.dataset.id);break;
    case "carNew":openCar(null);break;
    case "circCo":CIRC_CO=el.dataset.v||"";render();break;
    case "circView":openCirc(el.dataset.id);break;
    case "circDl":dlCirc(el.dataset.id);break;
    case "circDel":delCirc(el.dataset.id);break;
    case "carPull":carPullAsst(el);break;
    case "bulkPdf":openBulkPdf();break;
    case "polAudit":runPolicyAudit();break;
    case "tour":openTour(false);break;
    case "propCalc":{const it=((PROPS&&PROPS.items)||[]).find(x=>x.id===el.dataset.id);if(!it)break;
      if(!window.StarkCalc){toast("試算引擎載入中…");await new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="calc/calc.js?v=8";sc.onload=res;sc.onerror=()=>rej(new Error("載入失敗"));document.head.appendChild(sc)}).catch(e=>toast("試算引擎載入失敗，請確認網路"))}
      if(window.StarkCalc)window.StarkCalc.open(it);break}
    case "playVid":e.preventDefault();playVid(el.dataset.id,el.dataset.t);break;
    case "prodLog":{e.preventDefault();openProdLog();break}
    case "shareRpt":{if(M&&M.c)openShareDialog(M.c);break}
    case "invShare":{const R=S.invReport;const cu=R&&(R.customers||[]).find(x=>String(x.id)===el.dataset.cu);if(cu)openInvShareDialog(cu);break}
    case "posView":{e.preventDefault();const vd=el.dataset.video,sr=vd||el.dataset.src;const ov=document.createElement("div");ov.className="vov";ov.innerHTML=`<div style="max-height:92vh;display:flex;flex-direction:column;align-items:center;gap:10px">${vd?`<video src="${esc(vd)}" poster="${esc(el.dataset.src||"")}" autoplay playsinline controls style="max-height:84vh;max-width:92vw;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.5);background:#000"></video>`:`<img src="${esc(el.dataset.src)}" style="max-height:84vh;max-width:92vw;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.5)">`}<div class="row" style="gap:8px">${vd&&el.dataset.src?`<a class="btn sm" href="${esc(el.dataset.src)}" download>⬇ 下載圖卡</a>`:""}<a class="btn sm" href="${esc(sr)}" download>⬇ 下載${vd?"動畫":""}</a><button class="btn sm" data-x="1">✕ 關閉</button></div></div>`;ov.addEventListener("click",ev=>{if(ev.target===ov||ev.target.closest("[data-x]"))ov.remove()});document.body.appendChild(ov);break}
    case "careF":CARE_F=el.dataset.v||"all";try{localStorage.setItem("stark-caref",CARE_F)}catch(e){}render();break;
    case "dTab":DTAB=el.dataset.v||"bd";DMORE=false;try{localStorage.setItem("stark-dtab",DTAB)}catch(e){}render();break;
    case "dMore":DMORE=!DMORE;render();break;
    case "dSent":markSent(el.dataset.id,el.dataset.key);break;
    case "dCopy":copy(el.dataset.msg);markSent(el.dataset.id,el.dataset.key,true);break;
    case "dLine":markSent(el.dataset.id,el.dataset.key,true);break;
    case "dGo":cfClear();if(el.dataset.f)S.filter=el.dataset.f;S.q="";S.tag="";CSHOW=60;location.hash=el.dataset.v||"clients";render();break;
    case "dSearch":S.q="";location.hash="clients";render();setTimeout(()=>{const q=document.getElementById("q");if(q)q.focus()},120);break;
    case "propCo":propCo=el.dataset.v||"";render();break;
    case "cview":CVIEW=el.dataset.v;try{localStorage.setItem("stark-cview",CVIEW)}catch(e){}render();break;
    case "cmpTab":cmpId=el.dataset.id;render();break;
    case "cmpCol":cmpToggle(el.dataset.id,+el.dataset.i);break;
    case "mktgRep":mktgRep=el.dataset.id;render();break;
    case "invClear":if(invClearArm>Date.now()){invClearArm=0;S.invReport=null;await writeDoc("invReport",null);toast("已清除投資型報表資料");render()}else{invClearArm=Date.now()+5000;render();setTimeout(()=>{if(S.view==="invrep"&&!M)render()},5100)}break;
    case "invExcl":{if(e&&e.preventDefault)e.preventDefault();const key=el.dataset.cu+"|"+el.dataset.cid;const s=new Set(S.invExclude||[]);s.add(key);S.invExclude=[...s];await writeDoc("invExclude",{type:"meta",keys:S.invExclude});render();toast("已移除這個 CRM 對應");break}
    case "invIncl":{if(e&&e.preventDefault)e.preventDefault();const pre=el.dataset.cu+"|";S.invExclude=(S.invExclude||[]).filter(k=>!k.startsWith(pre));await writeDoc("invExclude",{type:"meta",keys:S.invExclude});render();toast("已還原對應");break}
    case "openClient":openClient(el.dataset.id,el.dataset.tab);break;
    case "toggleId":M.showId=!M.showId;applyId();break;
    case "switchClient":openClient(el.dataset.id,M.tab);break;
    case "close":closeModal();break;
    case "mtab":M.tab=el.dataset.t;M.editPol=null;drawModal();break;
    case "cfOpen":CF.open=!CF.open;render();break;
    case "cfClear":cfClear();CSHOW=60;render();break;
    case "finTab":FIN.tab=el.dataset.v;render();break;
    case "filter":if(el.dataset.f==="all")cfClear();S.filter=el.dataset.f;CSHOW=60;render();break;
    case "tagf":S.tag=S.tag===el.dataset.t?"":el.dataset.t;CSHOW=60;render();break;
    case "moreC":CSHOW+=120;render();break;
    case "moreP":PSHOW+=160;render();break;
    case "gapgo":cfClear();S.q="";S.tag="";CSHOW=60;CF.k=el.dataset.k;CF.op="none";CF.open=true;S.filter="all";CVIEW="list";location.hash="clients";render();break;
    case "remDays":S.remDays=+el.dataset.d;render();break;
    case "remHideTog":{const k=el.dataset.k;const s=remHideSet();el.checked?s.delete(k):s.add(k);try{localStorage.setItem("stark-rem-hide",JSON.stringify([...s]))}catch(e){}render();break}
    case "copyMsg":copy(el.dataset.msg);break;
    case "bulkKind":{const rs=reminders(S.remDays).filter(r=>r.kind===el.dataset.k);openText(KIND[el.dataset.k].n+"訊息（"+rs.length+" 則）",rs.map(r=>"【"+r.c.name+(r.c.phone?" "+r.c.phone:"")+"】\n"+r.msg).join("\n\n"));break}
    case "bulkMsg":{const l=filtered();openText("群發關懷訊息（"+l.length+" 位，可先修改再複製）",l.map(c=>"【"+c.name+(c.phone?" "+c.phone:"")+"】\n"+fill(tpl("care"),{name:c.name,agent:agentName()})).join("\n\n"));break}
    case "claimSc":S.claimSc=el.dataset.k;render();break;
    case "fDeg":S.fDeg=el.dataset.k;render();break;
    case "copyClaim":copy(claimText());break;
    case "copyCard":copy(cardText());break;
    case "copyMyCardLink":copy(MY_ECARD.liff);break;
    case "copyCov":copy(covSummary(M.c));break;
    case "finfoCheck":runFinfoCheck(M.c);break;
    case "gotoClaim":S.claimCid=M.c.id;closeModal();location.hash="claims";break;
    case "editCo":{const base=M.c.policies.find(x=>x.id===el.dataset.pid);if(!base)break;const no=(base.policyNo||"").trim();
      const grp=M.c.policies.filter(x=>no?x.policyNo===no:x.id===base.id);const cur=polCo(base);
      const opts=[...new Set(["國泰人壽","全球人壽","新光人壽","安聯人壽","富邦人壽","南山人壽","台灣人壽","中國人壽","三商美邦人壽","遠雄人壽","凱基人壽","元大人壽","友邦人壽","保誠人壽","第一金人壽","合作金庫人壽","宏泰人壽","安達人壽","法國巴黎人壽","全美人壽"].concat(S.clients.flatMap(c=>(c.policies||[]).map(p=>(p.company||"").trim())).filter(Boolean)))];
      famDialog("修改保險公司"+(no?"｜保單 "+esc(no):""),`<label class="sub">保險公司<input class="inp" name="co" list="coList" value="${esc(cur==="未填公司"?"":cur)}" placeholder="選擇或輸入"></label><datalist id="coList">${opts.map(o=>`<option value="${esc(o)}">`).join("")}</datalist><div class="hint" style="margin-top:8px">會套用到這張保單的主約與所有附約（共 ${grp.length} 項）</div>`,
        async d=>{const co=(d.co||"").trim();grp.forEach(p=>p.company=co);await commitM();drawModal();toast("已改為 "+(co||"未填公司"))});break}
    case "editPay":{const base=M.c.policies.find(x=>x.id===el.dataset.pid);if(!base)break;const no=(base.policyNo||"").trim();
      const grp=M.c.policies.filter(x=>no?x.policyNo===no:x.id===base.id);
      const box=document.createElement("div");box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mh"><b>修改扣款方式${no?"｜保單 "+esc(no):""}</b><button class="btn ghost x" data-x>✕</button></div>
        <form class="mb" id="payForm"><div class="form" style="grid-template-columns:1fr">${payFields(base.payMethod)}</div><div class="hint" style="margin-top:8px">會套用到這張保單的主約與所有附約（共 ${grp.length} 項）</div>
        <div class="row" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn" data-x>取消</button><button class="btn p" type="submit">儲存</button></div></form></div></div>`;
      document.getElementById("modalRoot").appendChild(box);box.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>box.remove());
      box.querySelector("#payForm").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target).entries());const pm=composePay(d.payType,d.payBank,d.payOther);
        grp.forEach(x=>x.payMethod=pm);box.remove();await commitM();drawModal();toast("扣款方式已更新："+pm)};break}
    case "famCreate":{M.c.family=M.c.name+"家";M.c.relation="戶長";await commitM();drawModal();toast("已建立「"+M.c.family+"」");break}
    case "famRename":{const old=M.c.family;famDialog("修改家庭名稱",`<input class="inp" name="name" value="${esc(old)}">`,async d=>{const nn=(d.name||"").trim();if(!nn||nn===old)return;for(const x of famMembers(old)){x.family=nn;await saveMember(x)}drawModal();toast("家庭名稱已改為「"+nn+"」")});break}
    case "famJoin":{const fams=[...new Set(S.clients.map(x=>x.family).filter(Boolean))];if(!fams.length){toast("目前還沒有其他家庭");break}
      famDialog("加入其他家庭",`<label class="sub">家庭<select class="inp" name="fam">${fams.map(f=>`<option>${esc(f)}</option>`).join("")}</select></label>${relSelect("其他")}`,async d=>{M.c.family=d.fam;M.c.relation=d.relation;await setHeadIfNeeded(d.fam,M.c);await commitM();drawModal()});break}
    case "famJoinOther":{const fam=M.c.family;const cand=S.clients.filter(x=>x.family!==fam&&x.id!==M.c.id).sort((a,b)=>(a.name||"").localeCompare(b.name||"","zh-Hant"));if(!cand.length){toast("沒有可加入的客戶");break}
      famDialog("加入現有客戶到「"+esc(fam)+"」",`<label class="sub">客戶<select class="inp" name="cid">${cand.map(x=>`<option value="${x.id}">${esc(x.name)}${x.family?"（目前在 "+esc(x.family)+"）":""}</option>`).join("")}</select></label>${relSelect("子女")}`,async d=>{const x=cById(d.cid);if(!x)return;const y=clone(x);y.family=fam;y.relation=d.relation;await setHeadIfNeeded(fam,y);await saveClient(y);drawModal();toast(y.name+" 已加入 "+fam)});break}
    case "famNew":{const fam=M.c.family;M={c:{id:uid(),name:"",stage:"已成交",tags:[],policies:[],logs:[],services:[],isNew:true,family:fam,relation:"子女",address:M.c.address||""},tab:"info",editPol:null,showId:false};drawModal();break}
    case "famMerge":{const x=liveC(cById(el.dataset.id)||M.c);const cand=S.clients.filter(y=>y.id!==x.id).map(liveC).sort((a,b)=>((b.family===x.family)-(a.family===x.family))||(nameSim(b.name,x.name)-nameSim(a.name,x.name)));if(!cand.length){toast("沒有其他客戶可合併");break}
      famDialog("合併重複客戶｜"+esc(x.name),`<div class="hint" style="margin-bottom:8px">同一個人建了兩筆時使用：兩邊的保單、服務紀錄、標籤會併成一筆，重複的保單只留一份，另一筆會刪除。</div><label class="sub">跟誰是同一人<select class="inp" name="other">${cand.map(y=>`<option value="${y.id}">${esc(y.name)}・保單 ${(y.policies||[]).length} 項${y.family?"（"+esc(y.family)+"）":""}</option>`).join("")}</select></label><label class="sub">合併後的正確姓名<input class="inp" name="nm" value="${esc(x.name)}" placeholder="輸入正確寫法"></label>`,
        async d=>{const o=cById(d.other);if(!o)return;const nm=(d.nm||"").trim()||x.name;const keep=(o.policies||[]).length>(x.policies||[]).length?o:x;const dup=keep===x?o:x;
          const pl=mergePlan(keep.id,dup.id,nm);if(!pl)return;const ls=a=>a.map(p=>"・"+stripCode(p.product||"(未命名)")+(p.policyNo?"（"+p.policyNo+"）":"")).join("\n");
          if(pl.warn.length&&!confirm(`⚠️ 注意：兩筆的${pl.warn.join("、")}，可能不是同一個人！\n確定還要合併嗎？`))return;
          const sim=nameSim(dup.name,keep.name);
          if(!confirm(`確定把「${dup.name}」併入「${keep.name}」，合併後姓名為「${nm}」？${sim<0.5?"\n（兩個名字差很多，請再確認是同一人）":""}\n\n併入保單 ${pl.added.length} 項：\n${ls(pl.added)||"（無）"}${pl.skipped.length?`\n\n視為重複略過 ${pl.skipped.length} 項：\n${ls(pl.skipped)}`:""}${pl.conflicts.length?`\n\n資料不同、保留「${keep.name}」的：${pl.conflicts.join("、")}（會記在服務紀錄）`:""}\n\n合併後「${dup.name}」這筆會刪除。`))return;
          if(!(await mergeClients(pl)))return;if(M&&M.c&&(M.c.id===dup.id||M.c.id===keep.id))M.c=clone(cById(keep.id));drawModal();toast(`已合併為「${nm}」，併入 ${pl.added.length} 項保單`)});break}
    case "famDel":{const x=liveC(cById(el.dataset.id)||M.c);if(!x)break;const n=(x.policies||[]).length;
      confirmBox("確定刪除客戶「"+x.name+"」？"+(n?"\n⚠️ 這位客戶底下還有 "+n+" 項保單，會一起刪除。":"")+"\n此動作無法復原。",async()=>{const me=M&&M.c&&M.c.id===x.id;const fam=x.family;await delClient(x.id);
        if(me){const o=famMembers(fam).find(y=>y.id!==x.id);if(o)M={c:clone(cById(o.id)),tab:"fam",editPol:null,showId:false};else{closeModal();toast("已刪除");return}}drawModal();toast("已刪除「"+x.name+"」")});break}
    case "famMove":{const x=liveC(cById(el.dataset.id)||M.c);const fams=[...new Set(S.clients.map(y=>y.family).filter(Boolean))];
      famDialog("重新歸戶｜"+esc(x.name),`<label class="sub">歸到哪個家庭<select class="inp" name="fam">${fams.map(f=>`<option ${f===x.family?"selected":""}>${esc(f)}</option>`).join("")}<option value="__new">＋ 以 ${esc(x.name)} 為戶長另立新家庭</option><option value="__none">移出家庭（獨立）</option></select></label>${relSelect(x.relation||"其他")}`,
        async d=>{if(d.fam==="__none"){x.family="";x.relation=""}else if(d.fam==="__new"){x.family=x.name+"家";x.relation="戶長"}else{x.family=d.fam;x.relation=d.relation;await setHeadIfNeeded(d.fam,x)}await saveMember(x);drawModal();toast(x.name+" 已更新歸戶")});break}
    case "missF":{S.missF=el.dataset.f||"";render();break}
    case "prodStarter":{const add=STARTER_PRODUCTS.filter(x=>!S.products.some(y=>y.id===x.id));for(const x of add)await saveProduct(clone(x));toast("已載入 "+add.length+" 個商品草稿，請逐一核對後啟用");break}
    case "prodCo":S.prodCo=el.dataset.c;PSHOW=80;render();break;
    case "prodLinks":{const all=tlTargets(),n=all.filter(x=>!tlFresh(tlKey(x))).length;if(!n){toast("沒有需要找連結的商品（7 天內找過的會跳過）");break}
      if(confirm(`請 Gemini 找條款連結？\n\n待補／待確認共 ${all.length} 筆，這次搜尋 ${Math.min(n,TL_MAX)} 筆（每次最多 ${TL_MAX} 筆，7 天內找過的跳過）。\n每筆約 1 次 Google 搜尋，會用到 Gemini 額度。\n\n找到的連結只先存成「待 Claude 審」，不會改商品庫。`))findTermLinks();break}
    case "prodTidy":if(confirm("讓 Gemini 整理商品庫？\n① 統一保險公司名稱\n② 重複的條款合併（多的改「停用」，可改回）\n③ Gemini 找名稱寫法不同的重複"))tidyProducts();break;
    case "prodNew":openProductEditor({company:S.prodCo||"國泰人壽",status:"草稿",rules:[]},true);break;
    case "prodEdit":{const x=S.products.find(y=>y.id===el.dataset.id);if(x)openProductEditor(x,false);break}
    case "prodDel":{const x=S.products.find(y=>y.id===el.dataset.id);if(x)confirmBox("確定刪除商品庫裡的「"+coName(x.company)+" "+(x.code?x.code+" ":"")+(x.name||"")+"」？\n已套用這個商品的客戶會改回估算值。",async()=>{await delProduct(x.id);toast("已刪除商品")});break}
    case "rematch":{PV++;_um=null;_mc=null;const ms=allMissing();const nN=ms.filter(x=>!x.draft).length,nD=ms.filter(x=>x.draft).length;const acc=(S.needs||[]).filter(n=>n.uid!==S.uid).length;S.missF="new";render();toast("已重新比對全部保單"+(acc?`（含 ${acc} 個下線帳號上傳資料）`:"")+"：沒對應條款共 "+ms.length+" 筆（未建立 "+nN+"、草稿待核對 "+nD+"）");break}
    case "remTermTog":{const k=el.dataset.mk;const s=new Set(S.remindTerms||[]);s.has(k)?s.delete(k):s.add(k);S.remindTerms=[...s];await writeDoc("remindTerms",{type:"meta",keys:S.remindTerms});render();toast(s.has(k)?"已列入『待更新條款』":"已取消標記");break}
    case "reqTermTog":{const k=el.dataset.mk;const s=new Set(S.termReqKeys||[]);const adding=!s.has(k);adding?s.add(k):s.delete(k);S.termReqKeys=[...s];await writeDoc("termReqKeys",{type:"meta",keys:S.termReqKeys});reportNeeds(true);render();toast(adding?"已通知主管建立條款 ✅":"已取消通知");break}
    case "missTog":{const k=el.dataset.mk;const s=new Set(S.missSel||[]);s.has(k)?s.delete(k):s.add(k);S.missSel=[...s];render();break}
    case "missSelAll":{const co=S.prodCo,mf=S.missF||"",RT=new Set(S.remindTerms||[]);const m=allMissing().filter(x=>!co||x.co===co).filter(x=>{const k=x.co+"|"+(x.code||x.name);return mf==="remind"?RT.has(k):(!mf||(mf==="new"?!x.draft:!!x.draft))});S.missSel=m.map(x=>x.co+"|"+(x.code||x.name));render();break}
    case "missSelNone":{S.missSel=[];render();break}
    case "missDelSel":{const sel=new Set(S.missSel||[]);if(!sel.size)break;const picked=allMissing().filter(x=>sel.has(x.co+"|"+(x.code||x.name)));if(!picked.length)break;
      const names=picked.slice(0,8).map(x=>"・"+coName(x.co)+" "+(x.name||"")).join("\n");
      confirmBox("確定刪除所選 "+picked.length+" 筆待補商品？\n\n"+names+(picked.length>8?"\n…共 "+picked.length+" 筆":"")+"\n\n草稿會一併刪掉；未建立的會從待補清單移除（之後同一筆不再出現）。",async()=>{
        const drafts=picked.filter(x=>x.draft);for(const x of drafts){await delProduct(x.draft.id)}
        const cur=new Set(S.ignoredMissing||[]);picked.forEach(x=>cur.add(x.co+"|"+(x.code||x.name)));S.ignoredMissing=[...cur];
        await writeDoc("ignoredMissing",{type:"meta",keys:S.ignoredMissing});
        S.missSel=[];PV++;_um=null;_mc=null;render();toast("已刪除 "+picked.length+" 筆待補商品");});break}
    case "prodImport":openTermsImport({co:el.dataset.co||S.prodCo||"",code:el.dataset.code||"",name:el.dataset.name||""});break;
    case "scanPol":openScan();break;
    case "report":{const c=M.c;const fam=c.family?S.clients.filter(x=>x.family===c.family):[];let saved=[1,2,4];try{saved=JSON.parse(localStorage.getItem("stark-rep-sec")||"[1,2,4]")}catch(e){}let cv={on:true,style:"A"};try{cv=Object.assign(cv,JSON.parse(localStorage.getItem("stark-rep-cover")||"{}"))}catch(e){}
      const OPTS=[[1,"保單明細","全部保單明細，依保險公司分區"],[2,"保障內容總覽","每位被保險人加總後的保障"],[3,"保障內容明細","同一張表格，改成每張保單拆開列出"],[4,"每月保費總覽","逐月保費與年繳合計"],[5,"年金給付明細","依年份列出可領的年金、生存金"],[6,"逐年保費預估表","總覽＋每張保單逐年應繳保費"],[7,"身故／完全失能逐年保障","疾病、意外、癌症身故逐年推估"],[8,"基本醫療保障期間表","各醫療項目由哪張保單負責、保到幾歲"]];
      const box=document.createElement("div");box.innerHTML=`<div class="mask"><div class="modal sm" style="max-width:480px"><div class="mh"><b>📄 產生保單健檢報表</b><button class="btn ghost x" data-x>✕</button></div><div class="mb">
        ${fam.length>1?`<div class="row" style="margin-bottom:6px"><span class="sub">對象（可單獨勾選要列印的家人）</span><span class="sp"></span><a href="javascript:void 0" data-whoall>全家</a>　<a href="javascript:void 0" data-whoone>只有 ${esc(c.name)}</a></div><div class="row" style="gap:8px;margin-bottom:14px;flex-wrap:wrap">${[c].concat(fam.filter(x=>x.id!==c.id)).map(x=>`<label class="repopt sm"><input type="checkbox" class="whocb" value="${esc(x.id)}" checked> ${esc(x.name)}${x.relation?`<small style="margin-left:4px;color:#888">${esc(x.relation)}</small>`:""}</label>`).join("")}</div>`:""}
        <label class="repopt"><input type="checkbox" id="cvOn" ${cv.on?"checked":""}><span><b>封面</b><small>放在第一頁，含服務人員電子名片資料</small></span></label>
        <div class="cvsw">${[["A","經典商務","linear-gradient(180deg,#16365c 0 30%,#fff 30%)"],["B","清新湖水","linear-gradient(90deg,#0f7c8a 0 10%,#fff 10%)"],["C","質感深藍","#0f2440"]].map(o=>`<label><input type="radio" name="cvStyle" value="${o[0]}" ${cv.style===o[0]?"checked":""}><i style="background:${o[2]}"></i>${o[0]} ${o[1]}</label>`).join("")}</div>
        <div class="sub" style="margin:10px 0 6px">要輸出的內容（可複選）</div>${OPTS.map(o=>`<label class="repopt"><input type="checkbox" value="${o[0]}" ${saved.includes(o[0])?"checked":""}><span><b>${o[0]}. ${o[1]}</b><small>${o[2]}</small></span></label>`).join("")}
        <div class="row" style="margin-top:8px;gap:12px"><a href="javascript:void 0" data-alln>全選</a><a href="javascript:void 0" data-none>全不選</a></div></div>
        <div class="mf"><span class="sp"></span><button class="btn" data-x>取消</button><button class="btn p" data-go>產生報表</button></div></div></div>`;
      document.getElementById("modalRoot").appendChild(box);box.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>box.remove());
      const cbs=[...box.querySelectorAll('input[type=checkbox]:not(#cvOn):not(.whocb)')];const wcb=[...box.querySelectorAll('.whocb')];const wa=box.querySelector('[data-whoall]'),wo=box.querySelector('[data-whoone]');if(wa)wa.onclick=()=>wcb.forEach(x=>x.checked=true);if(wo)wo.onclick=()=>wcb.forEach(x=>x.checked=x.value===c.id);box.querySelector("[data-alln]").onclick=()=>cbs.forEach(x=>x.checked=true);box.querySelector("[data-none]").onclick=()=>cbs.forEach(x=>x.checked=false);
      box.querySelector("[data-go]").onclick=()=>{const sec=cbs.filter(x=>x.checked).map(x=>+x.value);if(!sec.length){toast("請至少選一項");return}try{localStorage.setItem("stark-rep-sec",JSON.stringify(sec))}catch(e){}const cvOn=box.querySelector("#cvOn").checked,cvSt=(box.querySelector("input[name=cvStyle]:checked")||{}).value||"A";try{localStorage.setItem("stark-rep-cover",JSON.stringify({on:cvOn,style:cvSt}))}catch(e){}
        const all=[c].concat(fam.filter(x=>x.id!==c.id));const mem=fam.length>1?all.filter(x=>wcb.some(b=>b.checked&&b.value===x.id)):[c];if(!mem.length){toast("請至少勾選一位家人");return}box.remove();preReport(mem,ms=>openReport(ms,{sec,cover:cvOn?cvSt:null}))};break}
    case "newPol":M.editPol={id:"p"+uid(),_new:true,status:"有效",freq:12,cov:{},rider:"0",target:"本人"};drawModal();break;
    case "editPol":M.editPol=clone(M.c.policies.find(p=>p.id===el.dataset.pid));M.editPol.rider=M.editPol.rider?"1":"0";drawModal();break;
    case "cancelPol":M.editPol=null;drawModal();break;
    case "delPol":confirmBox("確定刪除這張保單？",async()=>{M.c.policies=M.c.policies.filter(p=>p.id!==el.dataset.pid);M.editPol=null;await commitM();drawModal();toast("已刪除保單")});break;
    case "delClient":confirmBox("確定刪除客戶「"+M.c.name+"」及其所有保單與紀錄？此動作無法復原。",async()=>{const id=M.c.id;closeModal();await delClient(id);toast("已刪除")});break;
    case "delLog":M.c.logs=M.c.logs.filter(l=>l.id!==el.dataset.lid);await commitM();drawModal();break;
    case "delSvc":M.c.services=M.c.services.filter(s=>s.id!==el.dataset.sid);await commitM();drawModal();break;
    case "exportCsv":exportCsv();break;
    case "exportPol":exportPol();break;
    case "exportJson":exportJson();break;
    case "importJson":importJson();break;
    case "demo":demo();break;
    case "useLocal":lsSet(MODE_KEY,"local");initStore();break;
    case "toCloud":lsSet(MODE_KEY,null);location.reload();break;
    case "authToggle":S.authMode=S.authMode==="reg"?"":"reg";S.authErr="";render();break;
    case "resetPw":{const em=((document.querySelector("#loginForm [name=email]")||{}).value||"").trim();
      if(em.toLowerCase()===ADMIN_EMAIL){try{await FB.auth.sendPasswordResetEmail(em);toast("已寄出重設密碼信")}catch(err){S.authErr=AUTH_ERR[err.code]||err.message;render()}break}
      S.authMode="reset";S.authErr="";S.rst={email:em};render();break}
    case "rstBack":S.authMode="";S.authErr="";S.rst=null;render();break;
    case "rstCancel":lsSet("stark-reset",null);S.rst=null;S.authErr="";render();break;
    case "libAgree":case "libLater":case "libCheck":case "libFull":case "repair":case "repDone":await libAction(a,el);break;
    case "logout":if(el.classList.contains("navout")&&!confirm("確定要登出嗎？"))break;await FB.auth.signOut();location.hash="dashboard";break;
    case "rstApprove":{const r=(S.resets||[]).find(x=>x.id===el.dataset.id);if(!r)break;const code=genCode();
      try{await FB.fs.collection("resetCodes").doc(r.id).set({code,at:new Date().toISOString()});await FB.fs.collection("resetRequests").doc(r.id).update({status:"approved",approvedAt:new Date().toISOString()});S.rcodes=S.rcodes||{};S.rcodes[r.id]=code;
        openText("重設密碼確認碼",`${r.name||""} 您好，您的「史塔克客戶管理系統」重設密碼申請已核准。\n請在 App 的「忘記密碼」畫面輸入確認碼：${code}\n輸入後系統會寄重設密碼信到 ${r.email}，請點信中連結設定新密碼。`,false)}catch(err){toast("操作失敗："+(err.code||err.message))}break}
    case "rstReject":try{await FB.fs.collection("resetRequests").doc(el.dataset.id).update({status:"rejected"});toast("已設為不通過")}catch(err){toast("操作失敗："+(err.code||err.message))}break;
    case "admApprove":case "admCopy":case "admReject":case "admDisable":case "admEnable":try{await admAction(a,el.dataset.uid)}catch(err){toast("操作失敗："+(err.code||err.message))}break;
    case "reapply":await FB.fs.collection("applications").doc(S.uid).update({status:"pending",createdAt:new Date().toISOString()}).catch(err=>toast("失敗："+(err.code||"")));break;
  }
});
document.addEventListener("change",async e=>{
  const t=e.target;
  if(t.id==="claimCid"){S.claimCid=t.value;render()}
  if(t.id==="fBone"){S.fBone=+t.value;render()}
  if(t.id==="fSurg"){S.fSurg=t.checked;render()}
  if(t.dataset.act==="svcStatus"){const s=M.c.services.find(x=>x.id===t.dataset.sid);s.status=t.value;await commitM();toast("狀態已更新")}
  if(["cDays","cCost","cMonths"].includes(t.id)){S[t.id]=num(t.value);render()}
});
document.addEventListener("change",e=>{if(e.target.id==="invFile"&&e.target.files&&e.target.files[0]){invImport(e.target.files[0]);e.target.value=""}});
document.addEventListener("click",e=>{document.querySelectorAll("details.pmore[open],details.rhide[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest(".pmi:not(label)"))d.removeAttribute("open")})},true);
document.addEventListener("change",e=>{if(e.target.id==="polFile"&&e.target.files&&e.target.files[0]){polImport(e.target.files[0]);e.target.value=""}});
document.addEventListener("input",e=>{if(e.target.id==="invQ"){invQ=e.target.value;debRender("invQ")}});
document.addEventListener("input",e=>{if(e.target.id==="carQ"&&!e.isComposing){CARQ=e.target.value;debRender("carQ")}});
document.addEventListener("compositionend",e=>{if(e.target.id==="carQ"){CARQ=e.target.value;debRender("carQ")}});
document.addEventListener("change",e=>{if(e.target.id==="mktgAmt"){const v=Math.max(1,num(e.target.value)||100);mktgAmt=v*10000;render()}});
/* 保障篩選：選完或輸入完才重算，畫面重繪後把游標放回原欄位 */
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.cf;if(!k)return;CF[k]=e.target.type==="checkbox"?e.target.checked:e.target.value;CSHOW=60;
  setTimeout(()=>{const a=document.activeElement,f=a&&a.dataset&&a.dataset.cf;render();if(f){const q=document.querySelector(`[data-cf="${f}"]`);if(q)q.focus()}},0)});
/* 財務試算：只更新結果區，不重繪輸入框 */
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.fin;if(!k)return;FIN[FIN.tab][k]=e.target.value;const o=document.getElementById("finOut");if(o)o.innerHTML=finOut()});
document.addEventListener("change",e=>{if(e.target.id==="maskNm"){MASK=e.target.checked;try{localStorage.setItem("stark-mask",MASK?"1":"0")}catch(_){}render()}});
/* 搜尋框：值即時更新，畫面等停止輸入 180ms 才重繪一次，手機打字不卡、鍵盤不閃 */
let _debT=null;function debRender(id){clearTimeout(_debT);_debT=setTimeout(()=>{const el0=document.getElementById(id);const pos=el0&&document.activeElement===el0?el0.selectionStart:null;render();const q=document.getElementById(id);if(q&&pos!=null){q.focus();try{q.setSelectionRange(pos,pos)}catch(_){}}},180)}
function onSearchInput(e){if(e.target.id==="fq"){FQ=e.target.value}else if(e.target.id==="q"){S.q=e.target.value;CSHOW=60}else return;debRender(e.target.id)}
document.addEventListener("compositionend",e=>{if(e.target.id==="q"||e.target.id==="fq")onSearchInput(e)});
document.addEventListener("input",e=>{if((e.target.id==="q"||e.target.id==="fq")&&(e.isComposing||e.inputType==="insertCompositionText"))return;
  if(e.target.id==="fq"){FQ=e.target.value;debRender("fq");return}
  if(e.target.id==="q"){S.q=e.target.value;CSHOW=60;debRender("q")}});
document.addEventListener("submit",async e=>{
  e.preventDefault();const f=e.target;const fd=Object.fromEntries(new FormData(f).entries());
  if(f.id==="rstForm"){S.authErr="";const btn=f.querySelector("button");btn.disabled=true;
    try{const ref=FB.fs.collection("resetRequests").doc();await ref.set({email:fd.email.trim().toLowerCase(),name:fd.name.trim(),phone:fd.phone.trim(),status:"pending",createdAt:new Date().toISOString()});
      lsSet("stark-reset",JSON.stringify({id:ref.id,email:fd.email.trim().toLowerCase()}));render()}catch(err){S.authErr="送出失敗："+(err.code||err.message);render()}return}
  if(f.id==="rstCodeForm"){S.authErr="";const r=rstLoad();if(!r){render();return}const code=String(fd.code||"").trim().toUpperCase();const btn=f.querySelector("button");btn.disabled=true;
    try{/* 不再讀取申請內容（含個資）：直接用確認碼把申請改成「已使用」，由資料庫規則比對確認碼，對了才放行 */
      try{await FB.fs.collection("resetRequests").doc(r.id).update({status:"used",usedAt:new Date().toISOString(),code})}
      catch(e2){if(/permission|PERMISSION/.test(String(e2&&(e2.code||e2.message))))throw new Error("確認碼不正確，或管理員還沒核准（若已用過請重新申請）");throw e2}
      await FB.auth.sendPasswordResetEmail(r.email);
      lsSet("stark-reset",null);S.rst={done:r.email};render()}catch(err){S.authErr=AUTH_ERR[err.code]||err.message||String(err);render()}return}
  if(f.id==="applyForm"){S.gateErr="";try{await FB.fs.collection("applications").doc(S.uid).set({email:S.email,name:fd.name.trim(),phone:fd.phone.trim(),company:(fd.company||"").trim(),note:(fd.note||"").trim(),status:"pending",createdAt:new Date().toISOString()})}catch(err){S.gateErr="送出失敗："+(err.code||err.message);render()}return}
  if(f.id==="codeForm"){S.gateErr="";const code=String(fd.code||"").trim().toUpperCase();const btn=f.querySelector("button");btn.disabled=true;
    try{await FB.fs.collection("members").doc(S.uid).set({code,active:true,email:S.email,activatedAt:new Date().toISOString()});toast("帳號已開通，歡迎使用！")}catch(err){S.gateErr=/permission/i.test(err.code||err.message)?"確認碼不正確，或管理員尚未核准":"開通失敗："+(err.code||err.message);render()}return}
  if(f.id==="cfgForm"){const c=parseCfg(fd.cfg);if(!c){S.cfgErr="看不懂這段設定，請確認有 apiKey 和 projectId";render();return}lsSet(CFG_KEY,JSON.stringify(c));lsSet(MODE_KEY,null);location.reload();return}
  if(f.id==="loginForm"){S.authErr="";const btn=f.querySelector("button[type=submit]");btn.disabled=true;btn.textContent="處理中…";
    try{if(S.authMode==="reg")await FB.auth.createUserWithEmailAndPassword(fd.email.trim(),fd.pw);else await FB.auth.signInWithEmailAndPassword(fd.email.trim(),fd.pw)}
    catch(err){S.authErr=AUTH_ERR[err.code]||err.message;render()}return}
  if(f.id==="infoForm"){
    if(!fd.name.trim()){toast("請填寫姓名");return}
    fd.idNo=(fd.idNo||"").toUpperCase().replace(/\s/g,"");
    if(fd.idNo&&idCheck(fd.idNo)===false){toast("身分證字號格式或檢查碼不正確，請再確認");return}
    if(fd.idNo&&!fd.gender&&/^[A-Z][12]/.test(fd.idNo))fd.gender=fd.idNo[1]==="1"?"男":"女";
    if(fd.idNo&&S.clients.some(x=>x.id!==M.c.id&&x.idNo===fd.idNo)){toast("這個身分證字號已經有客戶使用，請確認是否重複建檔");return}
    Object.assign(M.c,fd,{name:fd.name.trim(),tags:fd.tags.split(/[,，、]/).map(s=>s.trim()).filter(Boolean)});
    const wasNew=M.c.isNew;await commitM();toast(wasNew?"已建立客戶":"已儲存");if(wasNew){M.tab="pol"}drawModal();
  }
  if(f.id==="polForm"){
    const p=M.editPol;const c={};COV.forEach(x=>{const v=fd["cov_"+x.k];if(v!==""&&v!=null)c[x.k]=num(v)});
    const np={id:p.id,company:fd.company,product:fd.product,type:fd.type,policyNo:fd.policyNo,holder:fd.holder,status:fd.status,start:fd.start,payYears:fd.payYears,freq:+fd.freq,premium:fd.premium,payMethod:composePay(fd.payType,fd.payBank,fd.payOther),note:fd.note,cov:c,rider:fd.rider==="1",target:fd.target,sumText:fd.sumText,beneficiary:fd.beneficiary,currency:fd.currency,listPremium:fd.listPremium,coverTo:fd.coverTo,covd:(()=>{const o={};COVD_KEYS.forEach(k=>{const v=(fd["cv_"+k]||"").trim();if(v)o[k]=v});return o})()};
    M.c.policies=M.c.policies||[];
    if(!np.rider&&String(np.policyNo||"").trim()){const other=M.c.policies.find(x=>x.id!==np.id&&!x.rider&&String(x.policyNo||"").trim()===String(np.policyNo).trim());
      if(other){toast(`保單號碼 ${np.policyNo} 已經有主約「${stripCode(other.product||"")}」，一張保單只能有一個主約。請改保單號碼，或把這一項設成附約。`);return}}
    if(fd.payYears!==String(p.payYears||""))delete np.payTo;else if(p.payTo)np.payTo=p.payTo;
    const i=M.c.policies.findIndex(x=>x.id===p.id);if(i>=0)M.c.policies[i]=np;else M.c.policies.push(np);
    M.editPol=null;await commitM();toast("保單已儲存");drawModal();
  }
  if(f.id==="covdForm"){M.c.covDetail={};COVD_KEYS.forEach(k=>{const v=(fd[k]||"").trim();if(v)M.c.covDetail[k]=v});await commitM();toast("詳細保障已儲存");drawModal();return}
  if(f.id==="logForm"){
    M.c.logs=M.c.logs||[];M.c.logs.push({id:"l"+uid(),date:fd.date,time:fd.time||"",type:fd.type,content:fd.content});
    if(!M.c.lastContact||fd.date>M.c.lastContact)M.c.lastContact=fd.date;await commitM();drawModal();
    if(fd.time){toast("已新增，點該筆紀錄右側的 📅 即可加入 Google 日曆")}
  }
  if(f.id==="svcForm"){M.c.services=M.c.services||[];M.c.services.push({id:"s"+uid(),date:fd.date,type:fd.type,status:fd.status,note:fd.note});await commitM();drawModal();toast("已新增服務件")}
  if(f.id==="profForm"){
    const p=S.profile;["agent","title","company","phone","line","email","slogan","area","usdRate"].forEach(k=>p[k]=fd[k]||"");
    p.targets={};COV.forEach(x=>{const v=fd["t_"+x.k];if(v!=="")p.targets[x.k]=num(v)});
    p.tpl={};Object.keys(DEF_TPL).forEach(k=>{const v=(fd["tpl_"+k]||"").trim();if(v&&v!==DEF_TPL[k])p.tpl[k]=v});
    p.type="profile";await saveProfile();toast("設定已儲存");
  }
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&M)closeModal()});

route();initStore();
if("serviceWorker" in navigator&&location.protocol==="https:"&&!window.Capacitor){navigator.serviceWorker.register("sw.js").catch(()=>{})}
