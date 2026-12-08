/* 史塔克｜LINE 對話整理（獨立網頁）
   上傳 LINE 匯出的聊天紀錄（.txt）→ Gemini 整理成重點、待辦、追蹤日 → 存到雲端（Firestore：lineUsers/{uid}/chats）。
   使用資格：管理員、CRM 已開通帳號，或管理員在本頁核准的帳號（lineMembers）。原始對話只在裝置上解析，不上傳保存。 */
"use strict";
const ADMIN_EMAIL="sunghan69@gmail.com";
const MODELS=["gemini-flash-latest","gemini-3.6-flash","gemini-3.5-flash","gemini-2.5-flash"];
const S={mode:"loading",authMode:"login",authErr:"",user:null,isAdmin:false,tab:"home",filter:"all",q:"",open:"",
  files:[],days:30,busy:false,contacts:[],apps:[],members:[],myApp:null};
let FB=null,unsubs=[];

/* ---------- 小工具 ---------- */
const $=s=>document.querySelector(s);
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function today(){const d=new Date();d.setHours(0,0,0,0);return d}
function pd(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function ds(d){return d?d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"):""}
function rid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function toast(m){const e=document.createElement("div");e.className="toast";e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function isDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||"")}
function norm(s){return String(s||"").replace(/[\s​　·・．.\-_~～()（）\[\]【】|｜]/g,"").replace(/[\u{1F000}-\u{1FFFF}☀-➿]/gu,"").toLowerCase()}
function keyOf(title){const t=norm(title)||String(title||"");let h=2166136261;for(const ch of t){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0}return "c_"+h.toString(36)}
function errMsg(e){const m=String((e&&((e.code||"")+" "+(e.message||"")))||e);
  if(/prepayment|prepay|credits are depleted/i.test(m))return "Gemini 預付額度不足，請通知管理員儲值";
  if(/api-not-enabled|has not been used|SERVICE_DISABLED/i.test(m))return "Gemini（Firebase AI Logic）尚未開啟，請通知管理員";
  if(/rate_limited|429|quota|RESOURCE_EXHAUSTED/i.test(m))return "Gemini 使用次數暫時用完了，請稍後再試";
  if(/permission|PERMISSION_DENIED|insufficient/i.test(m))return "沒有權限：帳號可能還沒開通，或管理員尚未更新雲端規則";
  if(/JSON|Unexpected token/i.test(m))return "Gemini 回傳的格式不完整，請按「重新整理」再試一次";
  if(/network|Failed to fetch|unavailable/i.test(m))return "網路連線失敗";
  return "發生錯誤："+m.slice(0,160)}
const AUTH_ERR={"auth/invalid-credential":"帳號或密碼錯誤","auth/wrong-password":"帳號或密碼錯誤","auth/user-not-found":"找不到這個帳號","auth/email-already-in-use":"這個 Email 已註冊，請直接登入","auth/weak-password":"密碼至少 6 碼","auth/invalid-email":"Email 格式不正確","auth/network-request-failed":"網路連線失敗","auth/too-many-requests":"嘗試太多次，請稍後再試"};

/* ---------- 解析 LINE 匯出檔（電腦版、Android、iPhone，中英文） ---------- */
function parseLine(text,fname){
  text=String(text||"").replace(/^﻿/,"").replace(/\r\n?/g,"\n");
  const lines=text.split("\n");let title="",group=false;
  const h=/^\[LINE\]\s*(?:與|和)?\s*(.+?)\s*的聊天(?:記錄|紀錄)?\s*$/.exec(lines[0]||"")||/^\[LINE\]\s*Chat history (with|in)\s+(.+?)\s*$/i.exec(lines[0]||"");
  if(h){title=h[2]||h[1];if(/^in$/i.test(h[1]||"")||/群組|群$/.test(title))group=true}
  if(!title)title=String(fname||"").replace(/\.txt$/i,"").replace(/^\[LINE\]\s*/,"").replace(/^(與|和)/,"").replace(/的聊天(記錄|紀錄)?$/,"");
  const msgs=[];let date="";
  const reD=/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})(?:\s*[（(].{1,3}[）)]|\s+星期.|\s+週.|\s+\w{3,9})?\s*$/;
  const reDe=/^(?:\w{3},\s*)?(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/;
  const reM=/^(上午|下午|AM|PM)?\s*(\d{1,2}):(\d{2})(?:\s*(AM|PM))?\t(.*)$/i;
  for(let i=1;i<lines.length;i++){const ln=lines[i];if(!ln.trim())continue;
    if(/^(儲存日期|Saved on)[:：]/i.test(ln))continue;
    let m=reD.exec(ln.trim());if(m){date=m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0");continue}
    m=reDe.exec(ln.trim());if(m){date=m[3]+"-"+m[1].padStart(2,"0")+"-"+m[2].padStart(2,"0");continue}
    m=reM.exec(ln);
    if(m&&date){let hh=+m[2];const ap=(m[1]||m[4]||"").toUpperCase();if((ap==="下午"||ap==="PM")&&hh<12)hh+=12;if((ap==="上午"||ap==="AM")&&hh===12)hh=0;
      const parts=m[5].split("\t");let who="",body="";if(parts.length>=2){who=parts[0].trim();body=parts.slice(1).join(" ")}else body=parts[0];
      msgs.push({d:date,t:String(hh).padStart(2,"0")+":"+m[3],who,body:body.replace(/^"|"$/g,"")});continue}
    if(msgs.length)msgs[msgs.length-1].body+="\n"+ln.replace(/"$/,"")}
  const senders={};msgs.forEach(x=>{if(x.who)senders[x.who]=(senders[x.who]||0)+1});
  return {title:title.trim(),group,msgs,senders}}

/* 猜「我」是誰：上次選過的名字 → 帳號暱稱 → 不是聊天室名稱、訊息最多的那個人 */
function guessMe(ch){const names=Object.keys(ch.senders);const last=lsGet("stark-line-me")||"";
  if(last&&names.includes(last))return last;
  const nick=String((S.user&&S.user.displayName)||"").trim();if(nick){const f=names.find(n=>n.includes(nick)||nick.includes(n));if(f)return f}
  const pool=names.filter(n=>n!==ch.title);return (pool.length?pool:names).sort((a,b)=>ch.senders[b]-ch.senders[a])[0]||""}

function sliceChat(ch){const days=+S.days||0;let ms=ch.msgs;
  if(days>0&&ms.length){const from=new Date(pd(ms[ms.length-1].d)||today());from.setDate(from.getDate()-days+1);const f=ds(from);ms=ms.filter(x=>x.d>=f)}
  let txt="",cut=false;const out=[];
  for(let i=ms.length-1;i>=0;i--){const x=ms[i];const l=`${x.d} ${x.t} ${x.who===ch.me?"【我】":x.who||"（系統）"}：${x.body}`;
    if(txt.length+l.length>120000){cut=true;break}txt=l+"\n"+txt;out.unshift(x)}
  return {ms:out,txt,cut}}

const PROMPT=`你是台灣保險業務員的助理。下面是業務員（標示【我】）跟一位客戶或一個群組的 LINE 對話。請整理成業務員明天一早要看的重點，只回傳一個 JSON 物件：
{"summary":"2～4 句話，這段期間聊了什麼、目前進度","needs":["客戶的需求、擔心、家庭或工作變化（沒有就空陣列）"],"insurance":["提到的保單、商品、理賠、保費、健檢等保險相關事項"],"pending":[{"task":"還沒完成的事，一句話","owner":"我 或 客戶","due":"YYYY-MM-DD（對話有提到日期才填，否則空字串）"}],"unanswered":"客戶最後問了但【我】還沒回的事；都回了就空字串","nextFollow":"建議下次聯絡日 YYYY-MM-DD（依對話約定；沒有約定就空字串）","followNote":"下次聯絡要做什麼，15 字內","tags":["最多 3 個短標籤，例如 想加保、理賠中、轉介紹"]}
規則：
1. 只根據對話內容，不要猜測或補充對話沒有的資訊；日期以對話中的日期為準換算。
2. 身分證字號、帳號、卡號、密碼等敏感資料不要寫進任何欄位。
3. 貼圖、照片、通話紀錄只當作有互動，不用描述。
4. 用繁體中文。`;

async function analyze(ch){
  if(!(window.StarkAI&&window.STARK_FIREBASE_CONFIG))throw new Error("Gemini 元件沒有載入，請重新整理頁面");
  const sl=sliceChat(ch);if(!sl.ms.length)throw new Error("這段期間沒有對話");
  const head=`對話名稱：${ch.title}${ch.group?"（群組）":""}\n今天：${ds(today())}\n對話期間：${sl.ms[0].d} ～ ${sl.ms[sl.ms.length-1].d}${sl.cut?"（太長，只取最近的部分）":""}\n\n`;
  const r=await window.StarkAI.extract(window.STARK_FIREBASE_CONFIG,MODELS,PROMPT+"\n\n"+head+sl.txt,[]);
  const t=r.text.trim().replace(/^```(json)?/,"").replace(/```$/,"");const j=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1));
  const last=sl.ms[sl.ms.length-1];
  return {summary:String(j.summary||""),needs:[].concat(j.needs||[]).map(String),insurance:[].concat(j.insurance||[]).map(String),
    pending:[].concat(j.pending||[]).filter(p=>p&&p.task).map(p=>({task:String(p.task),owner:/客戶/.test(p.owner)?"客戶":"我",due:isDate(p.due)?p.due:""})),
    unanswered:String(j.unanswered||""),waiting:!!(last.who&&last.who!==ch.me),
    nextFollow:isDate(j.nextFollow)?j.nextFollow:"",followNote:String(j.followNote||"").slice(0,40),tags:[].concat(j.tags||[]).map(String).slice(0,3),
    from:sl.ms[0].d,to:last.d,lastAt:last.d+" "+last.t,n:sl.ms.length}}

/* ---------- 雲端 ---------- */
function chatsCol(){return FB.fs.collection("lineUsers").doc(S.user.uid).collection("chats")}
function stopAll(){unsubs.forEach(f=>{try{f()}catch(e){}});unsubs=[]}
async function saveDigest(ch,r){const id=keyOf(ch.title);const ref=chatsCol().doc(id);const old=(S.contacts.find(c=>c.id===id))||{};
  const doneSet=new Set((old.pending||[]).filter(p=>p.done).map(p=>p.task));
  const hist=(old.history||[]).filter(x=>!(x.from===r.from&&x.to===r.to));hist.unshift({from:r.from,to:r.to,summary:r.summary,at:Date.now()});
  const keepNewer=old.lastAt&&old.lastAt>r.lastAt;/* 舊檔案重新整理時，不要蓋掉比較新的狀態 */
  const doc={title:ch.title,group:!!ch.group,updatedAt:Date.now(),history:hist.slice(0,30),tags:[...new Set([...(old.tags||[]),...r.tags])]};
  if(!keepNewer)Object.assign(doc,{lastAt:r.lastAt,from:r.from,to:r.to,summary:r.summary,needs:r.needs,insurance:r.insurance,unanswered:r.unanswered,waiting:r.waiting,
    pending:r.pending.map(p=>Object.assign({id:rid(),done:doneSet.has(p.task)},p)),
    nextFollow:r.nextFollow||old.nextFollow||"",followNote:r.nextFollow?r.followNote:(old.followNote||"")});
  await ref.set(doc,{merge:true});return keepNewer}

function watchData(){stopAll();
  unsubs.push(chatsCol().onSnapshot(s=>{S.contacts=s.docs.map(d=>Object.assign({id:d.id},d.data()));render()},e=>{S.dataErr=errMsg(e);render()}));
  if(S.isAdmin){
    unsubs.push(FB.fs.collection("lineApps").onSnapshot(s=>{S.apps=s.docs.map(d=>Object.assign({uid:d.id},d.data()));render()},()=>{}));
    unsubs.push(FB.fs.collection("lineMembers").onSnapshot(s=>{S.members=s.docs.map(d=>Object.assign({uid:d.id},d.data()));render()},()=>{}));}}

async function checkAccess(u){S.user=u;S.isAdmin=String(u.email||"").toLowerCase()===ADMIN_EMAIL;
  if(S.isAdmin){S.mode="app";watchData();render();return}
  const ok=async p=>{try{const d=await FB.fs.doc(p).get();return d.exists&&d.data().active===true}catch(e){return false}};
  if(await ok("lineMembers/"+u.uid)||await ok("members/"+u.uid)){S.mode="app";watchData();render();return}
  stopAll();S.mode="apply";
  unsubs.push(FB.fs.doc("lineApps/"+u.uid).onSnapshot(d=>{S.myApp=d.exists?d.data():null;render()},()=>{S.myApp=null;render()}));
  unsubs.push(FB.fs.doc("lineMembers/"+u.uid).onSnapshot(d=>{if(d.exists&&d.data().active===true&&S.mode==="apply"){S.mode="app";watchData();render()}},()=>{}));
  render()}

/* ---------- 畫面 ---------- */
function vLogin(){const reg=S.authMode==="reg";
  return `<div class="auth"><div class="card"><h1 style="text-align:center">💬 LINE 對話整理</h1>
  <div class="hint" style="text-align:center;margin:-6px 0 16px">${reg?"建立帳號":"登入"}・跟史塔克客戶管理系統同一組帳號</div>
  ${S.authErr?`<div class="banner err" style="margin-bottom:10px">${esc(S.authErr)}</div>`:""}
  <form id="authForm"><input class="inp" name="email" type="email" placeholder="Email" autocomplete="username" required>
    <input class="inp" name="pw" type="password" placeholder="密碼（至少 6 碼）" minlength="6" autocomplete="${reg?"new-password":"current-password"}" required>
    <button class="btn p" style="justify-content:center" type="submit">${reg?"建立帳號":"登入"}</button></form>
  <div class="row sp" style="margin-top:12px"><button class="btn ghost sm" data-act="authToggle">${reg?"已有帳號，去登入":"第一次使用？建立帳號"}</button>${reg?"":`<button class="btn ghost sm" data-act="forgot">忘記密碼</button>`}</div></div></div>`}

function vApply(){const a=S.myApp;
  if(a&&a.status==="pending")return `<div class="auth"><div class="card" style="text-align:center"><div style="font-size:40px">⏳</div><h1>申請已送出</h1><p>管理員核准後，這個頁面會自動開通，不用重新登入。</p><div class="hint">${esc(a.name)}・${esc(a.email)}</div></div></div>`;
  return `<div class="auth"><div class="card"><h1>申請使用</h1>
  ${a&&a.status==="rejected"?`<div class="banner err" style="margin-bottom:10px">上次的申請沒有通過，可以修改後重新送出。</div>`:""}
  <p class="hint" style="margin-top:-6px">這個工具目前只開放給核准的夥伴使用。填好資料送出，管理員核准後就能使用。</p>
  <form id="applyForm"><input class="inp" name="name" placeholder="姓名" maxlength="40" required value="${esc(a&&a.name||"")}">
    <input class="inp" name="phone" placeholder="手機" maxlength="20" value="${esc(a&&a.phone||"")}">
    <input class="inp" name="note" placeholder="單位／介紹人（選填）" maxlength="80" value="${esc(a&&a.note||"")}">
    <button class="btn p" style="justify-content:center" type="submit">送出申請</button></form>
  <div class="hint" style="margin-top:10px">登入帳號：${esc(S.user.email)}</div></div></div>`}

function li(a){return a&&a.length?`<ul class="li">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<span class="hint">無</span>`}
function dueCls(c){const f=pd(c.nextFollow);return f&&f<=today()}

function vHome(){const cs=S.contacts.slice();const t=ds(today());
  const isWait=c=>c.waiting||c.unanswered,hasTodo=c=>(c.pending||[]).some(p=>!p.done&&p.owner==="我");
  const n={wait:cs.filter(isWait).length,todo:cs.filter(hasTodo).length,due:cs.filter(dueCls).length};
  let list=cs;if(S.filter==="wait")list=cs.filter(isWait);if(S.filter==="todo")list=cs.filter(hasTodo);if(S.filter==="due")list=cs.filter(dueCls);
  if(S.q){const q=norm(S.q);list=list.filter(c=>norm(c.title+" "+(c.summary||"")+" "+(c.tags||[]).join(" ")).includes(q))}
  list.sort((a,b)=>String(b.lastAt||"").localeCompare(String(a.lastAt||"")));
  if(!cs.length)return `<div class="card empty"><b>還沒有整理過的對話</b><p>先到「上傳整理」選擇 LINE 匯出的聊天紀錄。</p><button class="btn p" data-act="tab" data-t="upload">📂 上傳整理</button></div>`;
  return `${S.dataErr?`<div class="banner err">${esc(S.dataErr)}</div>`:""}
  <div class="row" style="margin-bottom:10px">${[["all","全部",cs.length],["wait","⏳ 待回覆",n.wait],["todo","✅ 我的待辦",n.todo],["due","📅 今天要追蹤",n.due]].map(([k,l,v])=>`<button class="btn sm${S.filter===k?" p":""}" data-act="filter" data-f="${k}">${l} ${v}</button>`).join("")}
    <input class="inp" id="q" placeholder="搜尋名字、內容、標籤" value="${esc(S.q)}" style="flex:1;min-width:160px;padding:6px 10px"></div>
  ${list.length?list.map(c=>S.open===c.id?vDetail(c):`<div class="card contact" data-act="open" data-id="${c.id}">
    <div class="row sp"><b>${esc(c.title)}${c.group?` <span class="hint">群組</span>`:""}</b><span class="hint">最後訊息 ${esc(c.lastAt||"")}</span></div>
    ${isWait(c)?`<div style="color:var(--wait);font-size:13px;margin-top:4px">⏳ ${esc(c.unanswered||"對方最後傳了訊息，還沒回")}</div>`:""}
    <div style="margin-top:4px">${esc(c.summary||"")}</div>
    <div class="row sp" style="margin-top:6px"><span>${(c.tags||[]).map(x=>`<span class="tag">#${esc(x)}</span>`).join("")}</span>
      <span class="hint">${hasTodo(c)?`待辦 ${(c.pending||[]).filter(p=>!p.done&&p.owner==="我").length}　`:""}${c.nextFollow?`${dueCls(c)?"📅 ":""}追蹤 ${esc(c.nextFollow)}`:""}</span></div></div>`).join(""):`<div class="empty">沒有符合的對話</div>`}`}

function vDetail(c){return `<div class="card" style="border-color:var(--pri2)">
  <div class="row sp"><b style="font-size:17px">${esc(c.title)}</b><button class="btn ghost sm" data-act="open" data-id="">收合 ▲</button></div>
  <div class="hint">對話期間 ${esc(c.from||"")} ～ ${esc(c.to||"")}・最後訊息 ${esc(c.lastAt||"")}</div>
  ${c.waiting||c.unanswered?`<div class="banner wait" style="margin-top:10px">⏳ ${esc(c.unanswered?"還沒回："+c.unanswered:"對方最後傳了訊息，還沒回")}</div>`:""}
  <div style="margin-top:12px"><b>重點</b><div>${esc(c.summary||"")}</div></div>
  <div class="grid2" style="margin-top:10px"><div><b>客戶需求／狀況</b>${li(c.needs)}</div><div><b>保險相關</b>${li(c.insurance)}</div></div>
  <div style="margin-top:10px"><b>待辦</b>${(c.pending||[]).length?(c.pending||[]).map(p=>`<label class="todo${p.done?" done":""}"><input type="checkbox" data-act="todo" data-id="${c.id}" data-pid="${p.id}"${p.done?" checked":""}><span>${p.owner==="客戶"?"〔等客戶〕":""}${esc(p.task)}${p.due?` <span class="hint">（${esc(p.due)}）</span>`:""}</span></label>`).join(""):`<div class="hint">無</div>`}</div>
  <form class="row" data-form="follow" data-id="${c.id}" style="margin-top:12px;align-items:end">
    <label style="display:grid;gap:3px;font-size:13px">下次追蹤<input class="inp" type="date" name="nf" value="${esc(c.nextFollow||"")}"></label>
    <label style="display:grid;gap:3px;font-size:13px;flex:1;min-width:160px">追蹤事項<input class="inp" name="fn" maxlength="60" value="${esc(c.followNote||"")}"></label>
    <button class="btn p" type="submit">儲存</button></form>
  ${(c.history||[]).length>1?`<details style="margin-top:12px"><summary class="hint">歷次整理（${c.history.length}）</summary>${c.history.map(h=>`<div style="margin:8px 0"><b style="font-size:13px">${esc(h.from)} ～ ${esc(h.to)}</b><div style="font-size:14px">${esc(h.summary)}</div></div>`).join("")}</details>`:""}
  <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn sm d" data-act="del" data-id="${c.id}">刪除這位</button></div></div>`}

function vFile(f,i){const ch=f.ch,r=f.res,sl=sliceChat(ch);
  return `<div class="card"><div class="row sp">
    <div><b style="font-size:16px">💬 ${esc(ch.title)}</b>${ch.group?` <span class="hint">群組</span>`:""}
      <div class="hint">${sl.ms.length?`${esc(sl.ms[0].d)} ～ ${esc(sl.ms[sl.ms.length-1].d)}・${sl.ms.length} 則${sl.cut?"（太長，只取最近的部分）":""}`:"這段期間沒有對話"}</div></div>
    <div class="row"><label style="display:grid;gap:2px;font-size:12px">我是<select class="inp" data-me="${i}" style="padding:5px 8px">${Object.keys(ch.senders).map(n=>`<option${n===ch.me?" selected":""}>${esc(n)}</option>`).join("")}</select></label>
      <button class="btn sm${r?"":" a"}" data-act="run" data-i="${i}"${f.busy||!sl.ms.length?" disabled":""}>${r?"重新整理":"✨ 整理"}</button>
      <button class="btn ghost sm" data-act="drop" data-i="${i}">✕</button></div></div>
    ${f.busy?`<div class="banner" style="margin-top:10px">🔍 Gemini 整理中，約 10～30 秒…</div>`:""}
    ${f.err?`<div class="banner err" style="margin-top:10px">${esc(f.err)}</div>`:""}
    ${r?`<div style="margin-top:10px">${r.waiting||r.unanswered?`<div class="banner wait">⏳ ${esc(r.unanswered?"還沒回："+r.unanswered:"對方最後傳了訊息，還沒回")}</div>`:""}
      <div style="margin-top:8px">${esc(r.summary)}</div>
      ${r.pending.length?`<div class="hint" style="margin-top:6px">待辦：${r.pending.map(p=>(p.owner==="客戶"?"〔等客戶〕":"")+esc(p.task)).join("；")}</div>`:""}
      <div class="hint" style="margin-top:6px;color:var(--ok)">${f.saved?"✓ 已存到雲端":""}${f.older?"（這份比雲端舊，只加進歷次整理）":""}</div></div>`:""}</div>`}

function vUpload(){return `<div class="card">
  <div class="row"><label class="btn p">📂 選擇 LINE 聊天紀錄（.txt，可多選）<input type="file" id="lcFile" accept=".txt,text/plain" multiple hidden></label>
    <label class="row" style="font-size:14px;gap:6px">整理範圍<select class="inp" id="lcDays" style="padding:6px 8px">${[[7,"最近 7 天"],[30,"最近 30 天"],[90,"最近 90 天"],[0,"全部"]].map(([v,n])=>`<option value="${v}"${+S.days===v?" selected":""}>${n}</option>`).join("")}</select></label>
    ${S.files.length?`<button class="btn a" data-act="runAll"${S.busy?" disabled":""}>✨ 全部整理</button><button class="btn ghost" data-act="clear">清空</button>`:""}</div>
  <details style="margin-top:12px"><summary class="hint">怎麼匯出 LINE 聊天紀錄？</summary><div style="font-size:14px;line-height:1.8;margin-top:6px">
    <b>電腦版 LINE：</b>打開聊天室 → 右上角「≡」→「儲存聊天」→ 存成 .txt<br>
    <b>手機 LINE：</b>打開聊天室 → 右上角「≡」→「設定」→「傳送聊天記錄」→ 存到檔案或寄給自己，再到這裡選取<br>一位客戶一個檔案，可以一次選很多個。</div></details>
  <div class="hint" style="margin-top:10px">🔒 聊天紀錄只在這台裝置讀取，送給 Gemini 整理後只把<b>摘要和待辦</b>存到你的雲端帳號，原始對話不會保存。整理完會自動存檔。</div></div>
  ${S.files.map(vFile).join("")}`}

function vAdmin(){const pend=S.apps.filter(a=>a.status==="pending").sort((a,b)=>String(a.createdAt).localeCompare(String(b.createdAt)));
  const mem=S.members.slice().sort((a,b)=>(b.at||0)-(a.at||0));
  return `<h2 style="margin-top:0">待審核（${pend.length}）</h2>
  ${pend.length?pend.map(a=>`<div class="card row sp"><div><b>${esc(a.name)}</b> <span class="hint">${esc(a.email)}</span><div class="hint">${esc(a.phone||"")}${a.note?"・"+esc(a.note):""}・${esc(String(a.createdAt||"").slice(0,16).replace("T"," "))}</div></div>
    <div class="row"><button class="btn p sm" data-act="approve" data-uid="${a.uid}">核准</button><button class="btn sm d" data-act="reject" data-uid="${a.uid}">不通過</button></div></div>`).join(""):`<div class="hint">目前沒有新的申請</div>`}
  <h2>已開通（${mem.filter(m=>m.active).length}）</h2>
  ${mem.length?mem.map(m=>`<div class="card row sp"><div><b>${esc(m.name||"")}</b> <span class="hint">${esc(m.email||"")}</span>${m.active?"":` <span class="tag">已停用</span>`}</div>
    <button class="btn sm${m.active?" d":""}" data-act="${m.active?"suspend":"resume"}" data-uid="${m.uid}">${m.active?"停用":"恢復"}</button></div>`).join(""):`<div class="hint">還沒有核准任何人</div>`}
  <p class="hint">CRM 已開通的帳號不用申請，可以直接使用這個頁面。</p>`}

function render(){const m=$("#main");
  $("#who").innerHTML=S.user?`<span>${esc(S.user.email)}</span><button data-act="logout">登出</button>`:"";
  if(S.mode==="loading"){m.innerHTML=`<div class="empty">載入中…</div>`;return}
  if(S.mode==="error"){m.innerHTML=`<div class="banner err">${esc(S.fatal||"無法連線")}</div>`;return}
  if(S.mode==="login"){m.innerHTML=vLogin();return}
  if(S.mode==="apply"){m.innerHTML=vApply();return}
  const pend=S.apps.filter(a=>a.status==="pending").length;
  const wait=S.contacts.filter(c=>c.waiting||c.unanswered).length;
  const focus=document.activeElement&&document.activeElement.id==="q";
  m.innerHTML=`<nav class="tabs"><a href="#home" class="${S.tab==="home"?"on":""}">對話總覽${wait?`<span class="badge">${wait}</span>`:""}</a><a href="#upload" class="${S.tab==="upload"?"on":""}">📂 上傳整理</a>${S.isAdmin?`<a href="#admin" class="${S.tab==="admin"?"on":""}">🛡 帳號審核${pend?`<span class="badge">${pend}</span>`:""}</a>`:""}</nav>
  ${S.tab==="upload"?vUpload():S.tab==="admin"&&S.isAdmin?vAdmin():vHome()}`;
  if(focus){const q=$("#q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}}

/* ---------- 動作 ---------- */
async function loadFiles(fl){let bad=0;
  for(const f of [...fl]){try{const ch=parseLine(await f.text(),f.name);if(!ch.msgs.length){bad++;continue}
    if(S.files.some(x=>x.name===f.name&&x.ch.msgs.length===ch.msgs.length))continue;ch.me=guessMe(ch);S.files.push({name:f.name,ch,res:null})}catch(e){bad++}}
  if(bad)toast(bad+" 個檔案看不懂，請確認是 LINE 匯出的 .txt");render()}
async function run(f){if(!f||f.busy)return;f.busy=true;f.err="";f.saved=false;render();
  try{f.res=await analyze(f.ch);f.older=await saveDigest(f.ch,f.res);f.saved=true}catch(e){f.err=errMsg(e)}
  f.busy=false;render()}
async function runAll(){if(S.busy)return;S.busy=true;render();for(const f of S.files.slice()){if(!f.res)await run(f)}S.busy=false;render();toast("整理完成，已存到雲端")}
async function upd(id,data){try{await chatsCol().doc(id).set(data,{merge:true})}catch(e){toast(errMsg(e))}}
async function setMember(uid,active){const a=S.apps.find(x=>x.uid===uid)||S.members.find(x=>x.uid===uid)||{};
  try{await FB.fs.doc("lineMembers/"+uid).set({active,email:a.email||"",name:a.name||"",at:Date.now()},{merge:true});
    if(active&&S.apps.some(x=>x.uid===uid))await FB.fs.doc("lineApps/"+uid).update({status:"approved"});toast(active?"已開通":"已停用")}catch(e){toast(errMsg(e))}}

document.addEventListener("click",async e=>{const el=e.target.closest("[data-act]");if(!el)return;const a=el.dataset.act;
  if(a==="todo")return;/* 交給 change */
  if(a==="logout"){stopAll();FB.auth.signOut();return}
  if(a==="authToggle"){S.authMode=S.authMode==="reg"?"login":"reg";S.authErr="";render();return}
  if(a==="forgot"){const em=(document.querySelector("#authForm [name=email]")||{}).value||"";if(!em){S.authErr="請先在上面填 Email，再按忘記密碼";render();return}
    try{await FB.auth.sendPasswordResetEmail(em.trim());toast("重設密碼信已寄到 "+em)}catch(er){S.authErr=AUTH_ERR[er.code]||er.message;render()}return}
  if(a==="tab"){location.hash=el.dataset.t;return}
  if(a==="filter"){S.filter=el.dataset.f;S.open="";render();return}
  if(a==="open"){if(e.target.closest("button,input,label,form")&&el.classList.contains("contact"))return;S.open=el.dataset.id||"";render();return}
  if(a==="del"){const c=S.contacts.find(x=>x.id===el.dataset.id);if(c&&confirm("確定刪除「"+c.title+"」的所有整理紀錄？刪除後無法復原。")){try{await chatsCol().doc(c.id).delete();S.open="";toast("已刪除")}catch(er){toast(errMsg(er))}}return}
  if(a==="run"){run(S.files[+el.dataset.i]);return}
  if(a==="runAll"){runAll();return}
  if(a==="drop"||a==="clear"){if(S.busy||S.files.some(f=>f.busy)){toast("整理中，請等完成再移除");return}if(a==="drop")S.files.splice(+el.dataset.i,1);else S.files=[];render();return}
  if(a==="approve"||a==="resume"){setMember(el.dataset.uid,true);return}
  if(a==="suspend"){setMember(el.dataset.uid,false);return}
  if(a==="reject"){try{await FB.fs.doc("lineApps/"+el.dataset.uid).update({status:"rejected"});toast("已標示不通過")}catch(er){toast(errMsg(er))}return}});
document.addEventListener("change",e=>{const t=e.target;
  if(t.id==="lcFile"&&t.files){loadFiles(t.files);t.value="";return}
  if(t.id==="lcDays"){S.days=+t.value;render();return}
  if(t.dataset.me!=null){const f=S.files[+t.dataset.me];if(f){f.ch.me=t.value;lsSet("stark-line-me",t.value);f.res=null;f.saved=false;render()}return}
  if(t.dataset.act==="todo"){const c=S.contacts.find(x=>x.id===t.dataset.id);if(!c)return;const pending=(c.pending||[]).map(p=>p.id===t.dataset.pid?Object.assign({},p,{done:t.checked}):p);upd(c.id,{pending})}});
document.addEventListener("input",e=>{if(e.target.id==="q"){S.q=e.target.value;render()}});
document.addEventListener("submit",async e=>{const f=e.target;e.preventDefault();const fd=Object.fromEntries(new FormData(f));
  if(f.id==="authForm"){S.authErr="";try{if(S.authMode==="reg")await FB.auth.createUserWithEmailAndPassword(fd.email.trim(),fd.pw);else await FB.auth.signInWithEmailAndPassword(fd.email.trim(),fd.pw)}catch(er){S.authErr=AUTH_ERR[er.code]||er.message;render()}return}
  if(f.id==="applyForm"){try{await FB.fs.doc("lineApps/"+S.user.uid).set({email:S.user.email,name:String(fd.name||"").trim().slice(0,40),phone:String(fd.phone||"").trim().slice(0,20),note:String(fd.note||"").trim().slice(0,80),status:"pending",createdAt:new Date().toISOString()});toast("已送出申請")}catch(er){toast(errMsg(er))}return}
  if(f.dataset.form==="follow"){await upd(f.dataset.id,{nextFollow:isDate(fd.nf)?fd.nf:"",followNote:String(fd.fn||"").slice(0,60)});toast("已儲存")}});
window.addEventListener("hashchange",()=>{const h=location.hash.slice(1);S.tab=["home","upload","admin"].includes(h)?h:"home";render();window.scrollTo(0,0)});

/* ---------- 啟動 ---------- */
(function boot(){const h=location.hash.slice(1);if(["home","upload","admin"].includes(h))S.tab=h;
  const cfg=window.STARK_FIREBASE_CONFIG;
  if(!cfg||!window.firebase){S.mode="error";S.fatal="雲端設定沒有載入，請重新整理頁面";render();return}
  try{const app=firebase.apps.length?firebase.app():firebase.initializeApp(cfg);FB={app,auth:firebase.auth(),fs:firebase.firestore()}}catch(e){S.mode="error";S.fatal=String(e.message||e);render();return}
  FB.auth.onAuthStateChanged(u=>{if(!u){stopAll();Object.assign(S,{user:null,isAdmin:false,mode:"login",contacts:[],apps:[],members:[],myApp:null,files:[]});render();return}checkAccess(u)});
})();
