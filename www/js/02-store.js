/* 史塔克CRM｜儲存層（Firebase／本機）、帳號開通、忘記密碼、提醒、篩選
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";

/* ========== 儲存層（Firebase 雲端同步 / 本機模式） ========== */
const LS="stark-local-v1",CFG_KEY="stark-fb-config",MODE_KEY="stark-mode";
let FB=null,unsub=null,migrating=false;
const LIB={at:0,sync:0,del:[],need:"",busy:"",err:"",later:false,meta:null,mid:[],t:null}; /* 商品庫更新狀態，見 05-products.js */
function lsLoad(){try{const j=JSON.parse(localStorage.getItem(LS)||"null");if(j){S.clients=j.clients||[];S.products=j.products||[];S.profile=Object.assign(clone(DEF_PROFILE),j.profile||{});S.ignoredMissing=j.ignoredMissing||[];S.remindTerms=j.remindTerms||[];S.invReport=j.invReport||null;S.invExclude=j.invExclude||[];S.cars=j.cars||[]}}catch(e){}}
function lsSave(){try{localStorage.setItem(LS,JSON.stringify({clients:S.clients,products:S.products,profile:S.profile,ignoredMissing:S.ignoredMissing||[],remindTerms:S.remindTerms||[],invReport:S.invReport||null,invExclude:S.invExclude||[],cars:S.cars||[]}))}catch(e){}}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
function col(){return FB.fs.collection("users").doc(S.uid).collection("items")}
function writeDoc(id,data){
  if(S.mode!=="cloud"){lsSave();return Promise.resolve()}
  const ref=col().doc(id);
  const run=()=>(data?ref.set(data):ref.delete()).catch(e=>{toast("儲存失敗："+(e&&e.message||e))});
  writeQ[id]=(writeQ[id]||Promise.resolve()).then(run,run);return writeQ[id];
}
const PUA=/[\ue000-\uf8ff]/g;let _puaWarn=0;function fixPua(c){let hit=[];const f=v=>{if(typeof v==="string"&&PUA.test(v)){PUA.lastIndex=0;hit.push(v.replace(PUA,"□"));return v.replace(PUA,"□")}PUA.lastIndex=0;return v};c.name=f(c.name);(c.policies||[]).forEach(p=>{p.holder=f(p.holder);p.insured=f(p.insured);p.beneficiary=f(p.beneficiary)});if(hit.length&&Date.now()-_puaWarn>8000){_puaWarn=Date.now();setTimeout(()=>toast("⚠ PDF 有字轉不出來，已用「□」標示："+[...new Set(hit)].slice(0,3).join("、")+"，請手動補正"),300)}}
function saveClient(c){fixPua(c);c.type="client";c.updated=Date.now();const i=S.clients.findIndex(x=>x.id===c.id);if(i>=0)S.clients[i]=c;else S.clients.push(c);render();return writeDoc(c.id,clone(c))}
function delClient(id){S.clients=S.clients.filter(c=>c.id!==id);render();return writeDoc(id,null)}
/* 商品庫：雲端模式下所有已開通帳號共用 products 集合（規則未開放時退回個人商品庫） */
function pcol(){return FB.fs.collection("products")}
function writeProd(id,data){if(S.mode!=="cloud"){lsSave();return Promise.resolve()}
  const shared=S.sharedOK&&S.isAdmin;if(shared)libLocal(id,data);const ref=shared?pcol().doc(id):col().doc(id);const run=()=>(data?ref.set(data):ref.delete()).catch(e=>{toast("商品儲存失敗："+(e&&e.message||e))});
  writeQ["p:"+id]=(writeQ["p:"+id]||Promise.resolve()).then(run,run);return writeQ["p:"+id]}
let needT=null,needSig="";
/* 上傳筆數：各帳號只回報「數量」（不含任何客戶資料），給管理員的帳號管理頁看 */
function dataStats(){let pol=0,items=0;(S.clients||[]).forEach(c=>{const ps=c.policies||[];items+=ps.length;pol+=policyGroups(ps).length});return {clients:(S.clients||[]).length,policies:pol,items,cars:(S.cars||[]).length}}
function reportNeeds(force){if(S.mode!=="cloud"||S.isAdmin||!S.uid)return;clearTimeout(needT);const go=()=>{if(!S.itemsSynced||!S.uid)return;try{
  /* 商品庫還沒載入時不回報缺漏，避免全部誤報成待補 */const items=!S.libReady?null:missingProducts().map(x=>({co:x.co,code:x.code||"",name:x.name,full:x.full,n:x.clients.size}));const reqs=(S.termReqKeys||[]);const stats=dataStats();const sig=JSON.stringify([S.uid,items,reqs,stats]);if(!force&&sig===needSig)return;needSig=sig;
  FB.fs.collection("prodNeeds").doc(S.uid).set(Object.assign({email:S.email||"",name:(S.profile&&S.profile.agent)||"",stats,updated:Date.now()},items?{items,reqs}:{}),{merge:true}).catch(()=>{})}catch(e){}};if(force)go();else needT=setTimeout(go,4000)}
let needUnsub=null;function watchNeeds(){if(needUnsub||!S.isAdmin)return;needUnsub=FB.fs.collection("prodNeeds").onSnapshot(snap=>{S.needs=snap.docs.map(d=>Object.assign({uid:d.id},d.data()));if(!M&&(S.view==="products"||S.view==="admin"))render()},()=>{})}
function allMissing(){const ig=new Set(S.ignoredMissing||[]);const ignOk=x=>!ig.has(x.co+"|"+(x.code||x.name));
  const miss=missingProducts();if(!S.isAdmin||!(S.needs||[]).length)return miss.filter(ignOk);const by={};miss.forEach(x=>{x.ext=0;by[x.co+"|"+(x.code||x.name)]=x});
  (S.needs||[]).forEach(nd=>{if(nd.uid===S.uid)return;const rq=new Set(nd.reqs||[]);const who=nd.name||nd.email||"業務";(nd.items||[]).forEach(it=>{const k=it.co+"|"+(it.code||it.name);if(ig.has(k))return;const pr=matchProduct({product:it.full||it.name,company:it.co});if(pr&&pr.status==="已核對")return;
    if(!by[k]){by[k]={co:it.co,code:it.code,name:it.name,full:it.full,clients:new Set(),draft:pr||null,ext:0};miss.push(by[k])}by[k].ext+=(it.n||1);if(rq.has(k)){(by[k].reqBy=by[k].reqBy||[]).push(who)}})});
  return miss.filter(ignOk).sort((a,b)=>(b.clients.size+(b.ext||0))-(a.clients.size+(a.ext||0)))}
function mergeProducts(){if(!S.sharedOK){S.products=(S.ownProducts||[]).slice();return}
  const m={};(S.ownProducts||[]).forEach(x=>m[x.id]=x);(S.sharedProducts||[]).forEach(x=>m[x.id]=x);S.products=Object.values(m)}
async function migrateProducts(){if(migrating||!S.libReady||!S.sharedOK||!S.isAdmin||!(S.ownProducts||[]).length)return;migrating=true;
  try{const sh={};(S.sharedProducts||[]).forEach(x=>sh[x.id]=x);let n=0;
    for(const x of S.ownProducts.slice()){const cur=sh[x.id];
      if(!cur||(x.updated||0)>(cur.updated||0)){const y=Object.assign({},x,{updated:Date.now(),updatedBy:S.email||""});await pcol().doc(x.id).set(y);libLocal(x.id,y);n++}
      await col().doc(x.id).delete()}
    if(n)toast("已把 "+n+" 個商品搬到共用商品庫")}catch(e){console.warn("migrate",e)}finally{migrating=false}}
function saveProduct(x){PV++;_um=null;x.type="product";x.updated=Date.now();x.updatedBy=S.email||"";const i=S.products.findIndex(y=>y.id===x.id);if(i>=0)S.products[i]=x;else S.products.push(x);render();return writeProd(x.id,clone(x))}
function delProduct(id){PV++;_um=null;S.products=S.products.filter(x=>x.id!==id);render();return writeProd(id,null)}
function isHolderItem(it){return /要保人/.test(String(it.target||""))||/要保人.*豁免|豁免.*要保人/.test(String(it.product||""))}
function holderToMain(flat){const m={};flat.forEach(it=>{const k=String(it.policyNo||"").trim();if(k&&!isHolderItem(it)&&!it.rider&&it.insured&&!m[k])m[k]=it.insured});flat.forEach(it=>{const k=String(it.policyNo||"").trim();if(k&&isHolderItem(it)&&m[k]){it.insured=m[k];if(!/要保人/.test(String(it.target||"")))it.target="要保人"}});return flat}
let holderFixed=false;async function migrateHolderRiders(){if(holderFixed)return;holderFixed=true;try{const owner={};S.clients.forEach(c=>(c.policies||[]).forEach(p=>{const k=String(p.policyNo||"").trim();if(k&&!isHolderItem(p)&&!p.rider&&!owner[k])owner[k]=c}));const touched=new Set();let n=0;
  S.clients.slice().forEach(c=>{(c.policies||[]).slice().forEach(p=>{const k=String(p.policyNo||"").trim();const o=owner[k];if(!k||!o||o.id===c.id||!isHolderItem(p))return;c.policies=c.policies.filter(x=>x!==p);if(!/要保人/.test(String(p.target||"")))p.target="要保人";o.policies=(o.policies||[]).concat([p]);touched.add(c);touched.add(o);n++})});
  for(const c of touched)await saveClient(c);if(n)toast("已把 "+n+" 項要保人豁免附約歸回主約那張保單")}catch(e){console.warn("holderfix",e);holderFixed=false}}
function saveProfile(){render();return writeDoc("profile",clone(S.profile))}

function parseCfg(t){
  if(!t)return null;const o={};let m;const re=/["']?(\w+)["']?\s*:\s*["']([^"']+)["']/g;
  while((m=re.exec(t)))o[m[1]]=m[2];return o.apiKey&&o.projectId?o:null;
}
function getCfg(){const w=window.STARK_FIREBASE_CONFIG;if(w&&w.apiKey)return w;try{return JSON.parse(lsGet(CFG_KEY)||"null")}catch(e){return null}}
/* ========== 帳號開通管控（內測） ========== */
const ADMIN_EMAIL="sunghan69@gmail.com";
function isAdminUser(){return String(S.email||"").toLowerCase()===ADMIN_EMAIL}
let gateUnsub=null,adminUnsub=null,memberUnsub=null;
function genCode(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";const r=new Uint32Array(6);(window.crypto||{}).getRandomValues?crypto.getRandomValues(r):r.forEach((_,i)=>r[i]=Math.random()*1e9);return [...r].map(x=>A[x%A.length]).join("")}
function stopGate(){[gateUnsub,adminUnsub,memberUnsub].forEach(f=>{try{f&&f()}catch(e){}});gateUnsub=adminUnsub=memberUnsub=null}
/* 登入後檢查是否已開通；已開通才 start() 讀資料 */
function checkAccess(u,start){stopGate();
  if(isAdminUser()){S.isAdmin=true;start();watchApplications();watchRepairs();return}
  S.isAdmin=false;S.mode="gate";S.gate={state:"loading"};render();
  memberUnsub=FB.fs.collection("members").doc(u.uid).onSnapshot(ms=>{const m=ms.exists?ms.data():null;
    if(m&&m.active){stopGate();S.gate=null;start();return}
    if(m&&!m.active){S.mode="gate";S.gate={state:"disabled"};render();return}
    if(!gateUnsub)gateUnsub=FB.fs.collection("applications").doc(u.uid).onSnapshot(as=>{const a=as.exists?as.data():null;S.mode="gate";
      S.gate={state:!a?"apply":(a.status||"pending"),app:a};render()},e=>{S.gate={state:"error",err:e.code||e.message};render()});
  },e=>{S.mode="gate";S.gate={state:"error",err:e.code||e.message};render()})}
function watchApplications(){let first=true,seen=new Set();
  adminUnsub=FB.fs.collection("applications").onSnapshot(snap=>{S.apps=snap.docs.map(d=>Object.assign({uid:d.id},d.data()));
    const pend=S.apps.filter(a=>a.status==="pending");
    if(!first)pend.filter(a=>!seen.has(a.uid)).forEach(a=>{toast(`🔔 新的加入申請：${a.name||a.email}，請到「帳號管理」覆核`);try{if(window.Notification&&Notification.permission==="granted")new Notification("史塔克CRM：新的加入申請",{body:(a.name||"")+" "+(a.email||"")})}catch(e){}});
    pend.forEach(a=>seen.add(a.uid));first=false;if(!M)render()},e=>{S.appsErr=e.code||e.message;if(!M)render()});
  let rFirst=true;const rSeen=new Set();
  FB.fs.collection("resetRequests").onSnapshot(snap=>{S.resets=snap.docs.map(d=>Object.assign({id:d.id},d.data()));const pend=S.resets.filter(a=>a.status==="pending");
    if(!rFirst)pend.filter(a=>!rSeen.has(a.id)).forEach(a=>toast(`🔑 ${a.name||a.email} 申請重設密碼，請到「帳號管理」覆核`));pend.forEach(a=>rSeen.add(a.id));rFirst=false;if(!M)render()},()=>{});
  FB.fs.collection("members").onSnapshot(snap=>{S.members={};snap.docs.forEach(d=>S.members[d.id]=d.data());if(!M&&S.view==="admin")render()},()=>{});
  FB.fs.collection("codes").onSnapshot(snap=>{S.codes={};snap.docs.forEach(d=>S.codes[d.id]=d.data());if(!M&&S.view==="admin")render()},()=>{})}
function vGate(){const g=S.gate||{state:"loading"},a=g.app||{};const out=`<button class="btn ghost sm" data-act="logout" style="margin-top:14px">登出（${esc(S.email||"")}）</button>`;
  let body="";
  if(g.state==="loading")body=`<div class="sub">確認帳號狀態中…</div>`;
  else if(g.state==="apply")body=`<div class="sub" style="margin-bottom:14px">系統目前為<b>內測期間</b>，需經管理員覆核開通。請填寫資料送出申請。</div>
    <form id="applyForm" class="grid" style="gap:10px"><input class="inp" name="name" placeholder="姓名" required><input class="inp" name="phone" placeholder="手機" required><input class="inp" name="company" placeholder="公司／單位"><textarea class="inp" name="note" rows="2" placeholder="備註（例：推薦人）"></textarea>
    <button class="btn p" style="justify-content:center" type="submit">送出申請</button></form>`;
  else if(g.state==="pending")body=`<div class="banner" style="background:#eef6ff;border-color:#c9def5;color:#1f4f80">✅ 申請已送出（${esc(a.name||"")}），等待管理員覆核。</div><div class="sub">管理員核准後會給你一組<b>確認碼</b>，取得後在下方輸入即可開通。</div>
    <form id="codeForm" class="grid" style="gap:10px;margin-top:12px"><input class="inp" name="code" placeholder="輸入 6 碼確認碼" maxlength="8" style="text-align:center;font-size:22px;letter-spacing:6px;text-transform:uppercase" required><button class="btn p" style="justify-content:center" type="submit">開通帳號</button></form>`;
  else if(g.state==="approved")body=`<div class="banner" style="background:#eef7f8;border-color:#c8e3e7;color:#0b6370">🎉 管理員已核准你的申請，請輸入管理員給你的確認碼。</div>
    <form id="codeForm" class="grid" style="gap:10px;margin-top:12px"><input class="inp" name="code" placeholder="輸入 6 碼確認碼" maxlength="8" style="text-align:center;font-size:22px;letter-spacing:6px;text-transform:uppercase" required><button class="btn p" style="justify-content:center" type="submit">開通帳號</button></form>`;
  else if(g.state==="rejected")body=`<div class="banner err">很抱歉，你的申請未通過${a.reason?"："+esc(a.reason):""}。</div><button class="btn" data-act="reapply">重新申請</button>`;
  else if(g.state==="disabled")body=`<div class="banner err">這個帳號已被管理員停用，如有疑問請聯絡管理員。</div>`;
  else body=`<div class="banner err">無法確認帳號狀態（${esc(g.err||"")}）。請確認網路，或聯絡管理員。</div>`;
  return `<div class="auth"><div class="card"><div class="logo">STARK</div><h1>史塔克客戶管理系統</h1><div class="sub" style="margin-bottom:14px">帳號開通</div>${S.gateErr?`<div class="banner err">${esc(S.gateErr)}</div>`:""}${body}${out}</div></div>`}
function vAdmin(){if(!S.isAdmin)return `<div class="empty">只有管理員可以使用</div>`;const apps=(S.apps||[]).slice().sort((x,y)=>String(y.createdAt||"").localeCompare(String(x.createdAt||"")));
  const st=a=>{const m=(S.members||{})[a.uid];if(m)return m.active?["已開通","g"]:["已停用","r"];return a.status==="approved"?["已核准・待輸入確認碼","o"]:a.status==="rejected"?["未通過","r"]:["待覆核","b"]};
  const pend=apps.filter(a=>a.status==="pending"&&!(S.members||{})[a.uid]);
  const cnt=uid=>{if(!(S.members||{})[uid])return `<span class="sub">—</span>`;const nd=(S.needs||[]).find(x=>x.uid===uid),t=nd&&nd.stats;if(!t)return `<span class="sub">尚未回報<br>（對方下次開啟系統後顯示）</span>`;
    return `<b>客戶 ${+t.clients||0} 位</b><div>保單 ${+t.policies||0} 張<span class="sub">（主附約共 ${+t.items||0} 項）</span></div><div>車險 ${+t.cars||0} 筆</div><div class="sub">${nd.updated?esc(new Date(nd.updated).toLocaleString("zh-TW",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false}))+" 回報":""}</div>`};
  const row=a=>{const [t,c]=st(a);const m=(S.members||{})[a.uid];const code=(S.codes||{})[a.uid];
    return `<tr><td><b>${esc(a.name||"")}</b><div class="sub">${esc(a.email||"")}</div></td><td>${esc(a.phone||"")}<div class="sub">${esc(a.company||"")}</div></td><td class="sub">${esc(a.note||"")}</td><td class="sub">${esc(String(a.createdAt||"").slice(0,16).replace("T"," "))}</td>
      <td><span class="tag ${c==="g"?"":"r"}" style="${c==="o"?"background:#fff4e5;color:#b45309":c==="b"?"background:#eef6ff;color:#1f4f80":""}">${t}</span>${code&&!m?`<div style="margin-top:4px;font:700 16px monospace;letter-spacing:3px">${esc(code.code)}</div>`:""}</td>
      <td style="white-space:nowrap">${cnt(a.uid)}</td>
      <td style="white-space:nowrap">${m?(m.active?`<button class="btn sm" data-act="admDisable" data-uid="${a.uid}">停用</button>`:`<button class="btn sm" data-act="admEnable" data-uid="${a.uid}">恢復</button>`):
        `<button class="btn sm p" data-act="admApprove" data-uid="${a.uid}">${code?"重新產生確認碼":"核准並產生確認碼"}</button>${code?`<button class="btn sm" data-act="admCopy" data-uid="${a.uid}">複製訊息</button>`:""}${a.status!=="rejected"?`<button class="btn sm ghost" data-act="admReject" data-uid="${a.uid}">不通過</button>`:""}`}</td></tr>`};
  return `<div class="top"><div><h1>帳號管理</h1><div class="sub">內測期間：新帳號送出申請 → 你核准並產生確認碼 → 對方輸入確認碼才開通</div></div></div>
  ${S.appsErr?`<div class="banner err">讀取申請失敗（${esc(S.appsErr)}）：請確認 Firebase 的 Firestore 規則已更新。</div>`:""}
  ${pend.length?`<div class="banner" style="background:#fff4e5;border-color:#f7d9a8;color:#8a4b00">🔔 有 ${pend.length} 件新的加入申請等待覆核</div>`:""}
  <div class="card"><div class="pwrap"><table class="tbl"><thead><tr><th>申請人</th><th>聯絡</th><th>備註</th><th>申請時間</th><th>狀態</th><th>已上傳資料</th><th></th></tr></thead><tbody>${apps.length?apps.map(row).join(""):`<tr><td colspan="7" class="empty">目前沒有申請</td></tr>`}</tbody></table></div></div>
  <div class="hint" style="margin-top:8px">確認碼只有你看得到；把確認碼用 LINE 或簡訊傳給申請人，對方在登入後的開通畫面輸入即可。</div>
  ${(()=>{const rs=(S.resets||[]).slice().sort((x,y)=>String(y.createdAt||"").localeCompare(String(x.createdAt||"")));const rp=rs.filter(r=>r.status==="pending").length;
    const lab={pending:["待覆核","background:#eef6ff;color:#1f4f80"],approved:["已核准・待輸入確認碼","background:#fff4e5;color:#b45309"],used:["已寄出重設信",""],rejected:["未通過",""]};
    return `<h2 style="margin:22px 0 8px">🔑 密碼重設申請</h2>${rp?`<div class="banner" style="background:#fff4e5;border-color:#f7d9a8;color:#8a4b00">有 ${rp} 件重設密碼申請等待覆核</div>`:""}
    <div class="card"><div class="pwrap"><table class="tbl"><thead><tr><th>申請人</th><th>手機</th><th>申請時間</th><th>狀態</th><th></th></tr></thead><tbody>${rs.length?rs.slice(0,30).map(r=>{const [t,c]=lab[r.status]||[r.status,""];const known=Object.values(S.members||{}).some(m=>String(m.email||"").toLowerCase()===r.email)||(S.apps||[]).some(a=>String(a.email||"").toLowerCase()===r.email);
      return `<tr><td><b>${esc(r.name||"")}</b><div class="sub">${esc(r.email||"")}${known?"":` <span class="tag r">非系統帳號</span>`}</div></td><td>${esc(r.phone||"")}</td><td class="sub">${esc(String(r.createdAt||"").slice(0,16).replace("T"," "))}</td>
      <td><span class="tag" style="${c}">${t}</span>${r.status==="approved"&&S.rcodes&&S.rcodes[r.id]?`<div style="margin-top:4px;font:700 16px monospace;letter-spacing:3px">${esc(S.rcodes[r.id])}</div>`:""}</td>
      <td style="white-space:nowrap">${r.status==="pending"||r.status==="approved"?`<button class="btn sm p" data-act="rstApprove" data-id="${r.id}">${r.status==="approved"?"重新產生確認碼":"核准並產生確認碼"}</button><button class="btn sm ghost" data-act="rstReject" data-id="${r.id}">不通過</button>`:""}</td></tr>`}).join(""):`<tr><td colspan="5" class="empty">目前沒有申請</td></tr>`}</tbody></table></div></div>
    <div class="hint" style="margin-top:8px">對方輸入正確確認碼後，系統會寄 Firebase 官方的重設密碼信到他的 Email，由他自己設定新密碼（你不會知道他的密碼）。確認碼只在產生當下顯示，請立刻傳給對方。</div>`})()}${vRepairs()}`}
async function admAction(a,uid){const ap=(S.apps||[]).find(x=>x.uid===uid)||{};
  if(a==="admApprove"){const code=genCode();await FB.fs.collection("codes").doc(uid).set({code,email:ap.email||"",createdAt:new Date().toISOString()});
    await FB.fs.collection("applications").doc(uid).update({status:"approved",approvedAt:new Date().toISOString()});
    openText("確認碼已產生",`${ap.name||""} 您好，您的「史塔克客戶管理系統」申請已核准。\n請登入後輸入確認碼：${code}\n\n登入帳號：${ap.email||""}`,false);return}
  if(a==="admCopy"){const c=(S.codes||{})[uid];if(c)copy(`${ap.name||""} 您好，您的「史塔克客戶管理系統」申請已核准。\n請登入後輸入確認碼：${c.code}\n\n登入帳號：${ap.email||""}`);return}
  if(a==="admReject"){await FB.fs.collection("applications").doc(uid).update({status:"rejected"});await FB.fs.collection("codes").doc(uid).delete().catch(()=>{});toast("已設為不通過");return}
  if(a==="admDisable"){await FB.fs.collection("members").doc(uid).update({active:false});toast("已停用");return}
  if(a==="admEnable"){await FB.fs.collection("members").doc(uid).update({active:true});toast("已恢復");return}}
async function initStore(){
  const cfg=getCfg();
  if(lsGet(MODE_KEY)==="local"){S.mode="local";lsLoad();setSync();render();return}
  if(!cfg||!window.firebase){S.mode="setup";setSync("尚未設定雲端");render();return}
  try{
    const app=firebase.apps.length?firebase.app():firebase.initializeApp(cfg);
    FB={app,auth:firebase.auth(),fs:firebase.firestore()};
    try{await FB.fs.enablePersistence({synchronizeTabs:true})}catch(e){}
  }catch(e){S.mode="setup";S.cfgErr=String(e.message||e);render();return}
  FB.auth.onAuthStateChanged(u=>{
    if(unsub){unsub();unsub=null}S.tourChecked=false;if(repUnsub){repUnsub();repUnsub=null}S.repairs=[];S.libReady=false;clearTimeout(LIB.t);LIB.need=LIB.busy=LIB.err="";libBar();if(needUnsub){needUnsub();needUnsub=null}S.sharedOK=false;S.itemsSynced=false;S.sharedProducts=[];S.ownProducts=[];
    if(!u){stopGate();S.isAdmin=false;S.mode="login";S.uid=null;S.clients=[];S.invReport=null;S.profile=clone(DEF_PROFILE);setSync("未登入");render();return}
    S.uid=u.uid;S.email=u.email;
    checkAccess(u,()=>{S.mode="cloud";S.loaded=false;setSync("同步中…");render();
    let timer=setTimeout(()=>setSync("⚠ 目前離線，顯示手機內的資料"),10000);
    unsub=col().onSnapshot({includeMetadataChanges:true},snap=>{
      const cl=[],pr=[],cp=[];let prof=null,ig=null,rt=null,tq=null,iv=null,ix=null,tl=null;
      snap.docs.forEach(d=>{const v=d.data();if(!v)return;if(d.id==="profile")prof=v;else if(d.id==="ignoredMissing")ig=v;else if(d.id==="remindTerms")rt=v;else if(d.id==="termReqKeys")tq=v;else if(d.id==="invReport")iv=v;else if(d.id==="invExclude")ix=v;else if(d.id==="termLinks")tl=v;else if(v.type==="client")cl.push(Object.assign({},v,{id:d.id}));else if(v.type==="product")pr.push(Object.assign({},v,{id:d.id}));else if(v.type==="carpolicy")cp.push(Object.assign({},v,{id:d.id}))});S.cars=cp;
      S.clients=cl;S.ownProducts=pr;S.ignoredMissing=(ig&&ig.keys)||[];S.remindTerms=(rt&&rt.keys)||[];S.termReqKeys=(tq&&tq.keys)||[];S.invReport=iv;S.invExclude=(ix&&ix.keys)||[];S.termLinks=(tl&&tl.items)||{};mergeProducts();migrateProducts();setTimeout(migrateHolderRiders,1500);watchNeeds();S.profile=Object.assign(clone(DEF_PROFILE),prof||{});
      if(!snap.metadata.fromCache){S.itemsSynced=true;clearTimeout(timer);setSync()}else if(!S.loaded)setSync("離線資料（連上網路後自動同步）");
      S.loaded=true;reportNeeds();if(!M)render();if(!S.tourChecked&&!snap.metadata.fromCache){S.tourChecked=true;maybeAutoTour(FB.auth.currentUser)}
    },err=>{clearTimeout(timer);setSync("⚠ 同步錯誤："+(err.code||""));S.loaded=true;render()});
    libStart();
    });
  });
}
function setSync(m){const el=document.getElementById("syncState");if(el)el.textContent=m||(S.mode==="cloud"?"☁ 雲端同步中｜"+(S.email||""):"💾 本機模式");}
function vSetupCloud(){
  return `<div class="auth"><div class="card"><div class="logo">STARK</div><h1>史塔克客戶管理系統</h1><div class="sub" style="margin-bottom:16px">第一次使用：貼上 Firebase 設定，手機與電腦就能即時同步</div>
  ${S.cfgErr?`<div class="banner err">設定有誤：${esc(S.cfgErr)}</div>`:""}
  <form id="cfgForm"><textarea class="inp" name="cfg" rows="8" placeholder='把 Firebase 主控台的 firebaseConfig 整段貼在這裡，例如：
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "xxx.firebaseapp.com",
  projectId: "xxx", ...
};'></textarea>
  <button class="btn p" style="width:100%;justify-content:center;margin-top:12px" type="submit">儲存設定並繼續</button></form>
  <div class="hint" style="margin-top:14px;text-align:center">還沒有 Firebase？照著說明文件的步驟開一個（免費，約 10 分鐘）。</div>
  <button class="btn ghost" style="width:100%;justify-content:center;margin-top:6px" data-act="useLocal">先用本機模式（資料只存在這台裝置）</button></div></div>`;
}
/* ========== 忘記密碼：申請 → 管理員核准給確認碼 → 輸入確認碼後寄出重設信 ========== */
function sha256(s){const K=[],H=[];let n=2,c=0;const isP=x=>{for(let i=2;i*i<=x;i++)if(x%i===0)return false;return true},fr=x=>(x-Math.floor(x))*4294967296|0;
  while(c<64){if(isP(n)){if(c<8)H[c]=fr(Math.pow(n,1/2));K[c]=fr(Math.pow(n,1/3));c++}n++}
  const b=unescape(encodeURIComponent(s)),w=[],l=b.length*8;for(let i=0;i<b.length;i++)w[i>>2]|=b.charCodeAt(i)<<(24-(i%4)*8);w[l>>5]|=0x80<<(24-l%32);w[((l+64>>9)<<4)+15]=l;
  const h=H.slice();for(let j=0;j<w.length;j+=16){const W=[];let [a,b2,c2,d,e,f,g,hh]=h;
    for(let i=0;i<64;i++){if(i<16)W[i]=w[j+i]|0;else{const x=W[i-15],y=W[i-2];W[i]=(((x>>>7|x<<25)^(x>>>18|x<<14)^(x>>>3))+W[i-7]+((y>>>17|y<<15)^(y>>>19|y<<13)^(y>>>10))+W[i-16])|0}
      const t1=hh+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+((e&f)^(~e&g))+K[i]+W[i]|0,t2=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+((a&b2)^(a&c2)^(b2&c2))|0;
      hh=g;g=f;f=e;e=d+t1|0;d=c2;c2=b2;b2=a;a=t1+t2|0}
    h[0]=h[0]+a|0;h[1]=h[1]+b2|0;h[2]=h[2]+c2|0;h[3]=h[3]+d|0;h[4]=h[4]+e|0;h[5]=h[5]+f|0;h[6]=h[6]+g|0;h[7]=h[7]+hh|0}
  return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
function rstLoad(){try{return JSON.parse(lsGet("stark-reset")||"null")}catch(e){return null}}
function vReset(){const r=rstLoad();const st=S.rst||{};
  const head=`<div class="auth"><div class="card"><div class="logo">STARK</div><h1>史塔克客戶管理系統</h1><div class="sub" style="margin-bottom:16px">忘記密碼</div>${S.authErr?`<div class="banner err">${esc(S.authErr)}</div>`:""}`;
  const foot=`<div class="row" style="justify-content:space-between;margin-top:14px"><button class="btn ghost sm" data-act="rstBack">← 回登入</button>${r?`<button class="btn ghost sm" data-act="rstCancel">取消這次申請</button>`:""}</div></div></div>`;
  if(st.done)return head+`<div class="banner" style="background:#eef7f8;border-color:#c8e3e7;color:#0b6370">✅ 確認碼正確！重設密碼信已寄到 <b>${esc(st.done)}</b>，請打開信中的連結設定新密碼，再回來登入。</div><div class="hint">沒收到請檢查垃圾郵件匣。</div>`+foot;
  if(!r)return head+`<div class="sub" style="margin-bottom:12px">送出申請後，管理員會給你一組確認碼；輸入確認碼後即可開始重設密碼。</div>
    <form id="rstForm" class="grid" style="gap:10px"><input class="inp" name="email" type="email" placeholder="登入用的 Email" required value="${esc(st.email||"")}"><input class="inp" name="name" placeholder="姓名" required><input class="inp" name="phone" placeholder="手機" required>
    <button class="btn p" style="justify-content:center" type="submit">送出重設申請</button></form>`+foot;
  return head+`<div class="banner" style="background:#eef6ff;border-color:#c9def5;color:#1f4f80">📨 已送出重設申請（${esc(r.email)}），請向管理員索取確認碼。</div>
    <form id="rstCodeForm" class="grid" style="gap:10px;margin-top:12px"><input class="inp" name="code" placeholder="輸入 6 碼確認碼" maxlength="8" style="text-align:center;font-size:22px;letter-spacing:6px;text-transform:uppercase" required><button class="btn p" style="justify-content:center" type="submit">確認並開始重設密碼</button></form>`+foot}
function vLogin(){
  const reg=S.authMode==="reg";
  return `<div class="auth"><div class="card"><div class="logo">STARK</div><h1>史塔克客戶管理系統</h1><div class="sub" style="margin-bottom:18px">Stark Insurance CRM｜${reg?"建立帳號":"登入"}</div>
  ${S.authErr?`<div class="banner err">${esc(S.authErr)}</div>`:""}
  <form id="loginForm" class="grid" style="gap:10px">
    <input class="inp" name="email" type="email" placeholder="Email" autocomplete="username" required>
    <input class="inp" name="pw" type="password" placeholder="密碼（至少 6 碼）" autocomplete="${reg?"new-password":"current-password"}" required minlength="6">
    <button class="btn p" style="justify-content:center" type="submit">${reg?"建立帳號":"登入"}</button>
  </form>
  <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost sm" data-act="authToggle">${reg?"已有帳號，去登入":"第一次使用？建立帳號"}</button>${reg?"":`<button class="btn ghost sm" data-act="resetPw">忘記密碼</button>`}</div>
  <div class="hint" style="margin-top:10px;text-align:center">手機 App 與網頁版用同一組帳號登入，資料自動同步</div></div></div>`;
}
const AUTH_ERR={"auth/invalid-credential":"帳號或密碼錯誤","auth/wrong-password":"帳號或密碼錯誤","auth/user-not-found":"找不到這個帳號","auth/email-already-in-use":"這個 Email 已註冊，請直接登入","auth/weak-password":"密碼至少 6 碼","auth/invalid-email":"Email 格式不正確","auth/network-request-failed":"網路連線失敗","auth/operation-not-allowed":"Firebase 尚未開啟 Email/密碼登入","auth/too-many-requests":"嘗試太多次，請稍後再試"};

/* ========== 提醒 ========== */
function reminders(days){
  const t=today(),lim=new Date(t);lim.setDate(lim.getDate()+days);const out=[];
  S.clients.forEach(c=>{
    const b=nextBday(c.birthday);
    if(b&&b<=lim)out.push({kind:"birthday",d:b,c,t:"🎂 "+c.name+" 生日（"+(age(c.birthday)+1)+" 歲）",sub:"送上祝福，順便關心近況",msg:fill(tpl("birthday"),{name:c.name,agent:agentName()})});
    const f=pd(c.nextFollow);
    if(f&&f<=lim)out.push({kind:"follow",d:f,c,overdue:f<t,t:"📞 追蹤 "+c.name,sub:(f<t?"已逾期 "+daysBetween(f,t)+" 天｜":"")+(c.followNote||"約訪 / 回覆"),msg:fill(tpl("follow"),{name:c.name,agent:agentName()})});
  });
  /* 保單合併（跨客戶）：同保單號碼合成一筆、金額加總，以繳費年期最長的主約命名，掛在主約所在的客戶（要保人）名下。
     沒有保單號碼的：同一位客戶、同保險公司、同起保日視為同一張。保費 0 元的項目不列入；主約已滿期（繳費期滿）只剩附約時標示。 */
  const pk=p=>String(p.policyNo||"").trim().toUpperCase();
  const keyOf=(c,p)=>pk(p)||(p.start?("~"+c.id+"|"+polCo(p)+"|"+p.start):("_"+p.id));
  const mainOf={},ownerOf={};
  S.clients.forEach(c=>(c.policies||[]).forEach(p=>{if(p.rider)return;const k=keyOf(c,p);const m=mainOf[k];if(!m||num(p.payYears)>num(m.payYears)){mainOf[k]=p;ownerOf[k]=c}}));
  const pay={},pu={};
  S.clients.forEach(c=>(c.policies||[]).forEach(p=>{const k=keyOf(c,p);const own=ownerOf[k]||c;const gk=own.id+"#"+k;
    const n=nextDue(p);
    if(n&&n<=lim&&num(p.premium)>0){const g=(pay[gk]=pay[gk]||{k,c:own,items:[],ds:[]});g.items.push(p);g.ds.push(n)}
    const e=paidUpDate(p);
    if(e&&e>=t&&e<=lim&&active(p)){const g=(pu[gk]=pu[gk]||{k,c:own,items:[],ds:[]});g.items.push(p);g.ds.push(e)}
  }));
  const head=g=>{const m=mainOf[g.k];const mainIn=m&&g.items.includes(m);const nm=(m||g.items.find(x=>!x.rider)||g.items[0]).product||g.items[0].type||"";
    const extra=m&&!mainIn&&!g.items.some(x=>!x.rider)?`（主約已滿期・附約 ${g.items.length} 項）`:g.items.length>1?`（含附約共 ${g.items.length} 項）`:"";
    const d=mainIn?g.ds[g.items.indexOf(m)]:new Date(Math.min(...g.ds));
    const ref=mainIn?m:(g.items.find(x=>x.payMethod)||g.items[0]);return {m:ref,nm,extra,d}};
  Object.values(pay).forEach(g=>{const c=g.c;const sum=g.items.reduce((a,p)=>a+num(p.premium),0);if(sum<=0)return;const {m,nm,extra,d}=head(g);
    out.push({kind:"payment",d,c,t:"💳 "+c.name+"｜"+nm+extra+" 繳費",sub:(FREQ[fq(m)]||"")+(g.items.length>1?" 合計 ":" ")+fmt(sum)+" 元"+(m.payMethod?"｜"+m.payMethod:""),items:g.items,msg:fill(tpl("payment"),{name:c.name,agent:agentName(),product:nm+(g.items.length>1?" 等 "+g.items.length+" 項":""),amount:fmt(sum),date:md(d)})})});
  Object.values(pu).forEach(g=>{const c=g.c;const {nm,extra,d}=head(g);
    out.push({kind:"paidup",d,c,t:"🎉 "+c.name+"｜"+nm+extra+" 繳費期滿",sub:"好時機：重新檢視保障",items:g.items,msg:fill(tpl("paidup"),{name:c.name,agent:agentName(),product:nm+(g.items.length>1?" 等 "+g.items.length+" 項":""),date:md(d)})})});
  return out.sort((a,b)=>a.d-b.d);
}
const KIND={birthday:{n:"生日",c:"#e8833a"},payment:{n:"繳費",c:"#1f5a96"},paidup:{n:"期滿",c:"#2f9e6b"},follow:{n:"追蹤",c:"#d0493f"}};

/* ========== 篩選 ========== */
const FILTERS=[
  {id:"all",n:"全部",f:()=>true},
  {id:"bmonth",n:"本月壽星",f:c=>{const d=pd(c.birthday);return d&&d.getMonth()===today().getMonth()}},
  {id:"noci",n:"缺重疾/重大傷病",f:c=>covMiss(c,"ci")},
  {id:"nomed",n:"缺實支實付",f:c=>covMiss(c,"med")},
  {id:"noacc",n:"缺意外",f:c=>covMiss(c,"acc")},
  {id:"noltc",n:"缺長照/失能",f:c=>covMiss(c,"ltc")&&covMiss(c,"dis")},
  {id:"cold",n:"90天未聯絡",f:c=>lastContactDays(c)>90},
  {id:"follow",n:"待追蹤",f:c=>!!c.nextFollow},
  {id:"lead",n:"潛在 / 洽談中",f:c=>c.stage==="潛在"||c.stage==="洽談中"}
];
function filtered(){
  const f=String(S.filter||"").startsWith("st:")?{f:c=>(c.stage||"潛在")===S.filter.slice(3)}:(FILTERS.find(x=>x.id===S.filter)||FILTERS[0]);const q=S.q.trim().toLowerCase();
  return S.clients.filter(c=>f.f(c)&&cfHit(c)&&(!S.tag||(c.tags||[]).includes(S.tag))&&(!q||[c.name,c.idNo,c.phone,c.line,c.family,c.job,c.address,c.address2,(c.tags||[]).join(" "),c.notes].join(" ").toLowerCase().includes(q)))
    .sort((a,b)=>(a.family||"~").localeCompare(b.family||"~","zh-Hant")||(a.name||"").localeCompare(b.name||"","zh-Hant"));
}

/* ========== 保障篩選（自訂條件找漏買、額度不足的客戶） ==========
   額度和總覽「保障缺口商機」同一套算法 covG()（04-client.js）；pt／ph 是有沒有買過某險種（只看有效保單）。 */
const CF0={open:false,k:"",op:"none",v:"",a1:"",a2:"",g:"",pt:"",ph:"no",hp:false};
let CF={open:false,k:"",op:"none",v:"",a1:"",a2:"",g:"",pt:"",ph:"no",hp:false};
function cfOn(){return !!(CF.k||CF.a1!==""||CF.a2!==""||CF.g||CF.pt||CF.hp)}
function cfClear(){CF=Object.assign({},CF0,{open:CF.open})}
function cfHit(c){
  if(!cfOn())return true;
  const ps=(c.policies||[]).filter(active);
  if(CF.hp&&!ps.length)return false;
  if(CF.g&&c.gender!==CF.g)return false;
  if(CF.a1!==""||CF.a2!==""){const a=age(c.birthday);if(a==="")return false;if(CF.a1!==""&&a<num(CF.a1))return false;if(CF.a2!==""&&a>num(CF.a2))return false}
  if(CF.pt&&ps.some(p=>p.type===CF.pt)!==(CF.ph==="yes"))return false;
  if(CF.k){const x=covG(c).v[CF.k],unk=covUnk(c,CF.k);
    if(CF.op==="unk")return unk;
    if(CF.op==="none")return covMiss(c,CF.k);
    if(unk)return false; /* 有買但金額待確認，不能判斷高低 */
    if(CF.op==="goal"&&x>=(CF.k==="life"?lifeTarget(c):target(CF.k)))return false;
    if(CF.op==="lt"&&CF.v!==""&&!(x<num(CF.v)))return false;
    if(CF.op==="gte"&&CF.v!==""&&!(x>=num(CF.v)))return false}
  return true;
}
