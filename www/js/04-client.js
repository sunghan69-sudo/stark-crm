/* 史塔克CRM｜客戶彈窗、Finfo 對照、詳細保障項目
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";

/* ========== 客戶彈窗 ========== */
let M=null; // {c, tab, editPol}
function applyId(){const sh=M&&M.showId;const d=document.getElementById("idDisp");if(d)d.textContent=sh?d.dataset.full:d.dataset.mask;const i=document.getElementById("idInput");if(i)i.classList.toggle("secure",!sh);document.querySelectorAll("[data-act=toggleId]").forEach(b=>b.textContent=sh?"🙈":"👁")}
function openClient(id,tab){const c=id?clone(cById(id)):{id:uid(),name:"",stage:"潛在",tags:[],policies:[],logs:[],services:[],isNew:true};M={c,tab:tab||(id?"pol":"info"),editPol:null,showId:false};drawModal()}
function closeModal(){M=null;document.getElementById("modalRoot").innerHTML="";render()}
function drawModal(){
  const c=M.c;const tabs=[["info","客戶檔案"],["fam","家庭成員"],["pol","保單 ("+(c.policies||[]).length+")"],["cov","保障分析"],["log","服務紀錄"]];
  const fam=c.family?S.clients.filter(x=>x.family===c.family&&x.id!==c.id):[];
  const body={info:mInfo,fam:mFam,pol:mPol,cov:mCov,log:mLog,svc:mSvc}[M.tab]();
  document.getElementById("modalRoot").innerHTML=`<div class="mask drawer" data-act="maskClose"><div class="modal">
    <div class="mh"><span class="av" style="width:44px;height:44px;font-size:16px">${esc((c.name||"新").slice(-2))}</span><div><div class="nm" style="font-size:18px">${esc(c.name||"新增客戶")}</div><div class="sub">${c.birthday?age(c.birthday)+" 歲・":""}${c.idNo?`<span id="idDisp" data-full="${esc(c.idNo)}" data-mask="${esc(maskId(c.idNo))}">${esc(maskId(c.idNo))}</span><button type="button" class="eye" data-act="toggleId" title="顯示 / 隱藏身分證字號">👁</button>・`:""}${esc(c.stage||"")}${c.family?"・🏠 "+esc(c.family):""}${!c.isNew?"・年繳保費 "+fmt(annualSum(c))+" 元":""}</div></div>
    ${c.address&&!c.isNew?`<a class="btn sm x" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}" target="_blank" rel="noopener">📍 導航</a>`:""}${c.phone&&!c.isNew?`<a class="btn sm x" href="tel:${esc(c.phone.replace(/[^\d+]/g,""))}">📞 撥打</a>`:""}<button class="btn ghost ${c.phone&&!c.isNew?"":"x"}" data-act="close">✕</button></div>
    ${c.isNew?"":`<div class="tabs">${tabs.map(t=>`<button class="${M.tab===t[0]?"on":""}" data-act="mtab" data-t="${t[0]}">${t[1]}</button>`).join("")}</div>`}
    ${fam.length&&!c.isNew&&M.tab!=="fam"?`<div style="padding:10px 22px 0" class="row"><span class="sub">全家成員：</span>${fam.map(x=>`<button class="chip" data-act="switchClient" data-id="${x.id}">${esc(x.name)}${x.relation?"（"+esc(x.relation)+"）":""}</button>`).join("")}</div>`:""}
    <div class="mb">${body}</div></div></div>`;
  applyId();
}
function mFam(){
  const c=M.c;
  if(!c.family)return `<div class="empty"><b>${esc(c.name)} 還沒有加入家庭</b>建立家庭後，可以把配偶、子女等成員放在一起，全家保單一次看、一次出報表。
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn p" data-act="famCreate">🏠 以 ${esc(c.name)} 為戶長建立家庭</button><button class="btn" data-act="famJoin">加入其他家庭</button></div></div>`;
  const mem=famMembers(c.family);const head=mem.find(isHead);
  const tot=mem.reduce((a,x)=>a+annualSum(x),0);
  return `<div class="row" style="margin-bottom:12px"><div><b style="font-size:17px">🏠 ${esc(c.family)}</b><div class="sub">戶長：${head?esc(head.name):"<span style='color:var(--bad)'>尚未指定</span>"}・共 ${mem.length} 人・全家年繳保費 ${fmt(tot)} 元</div></div><span class="sp"></span><button class="btn" data-act="famRename">✎ 修改家庭名稱</button><button class="btn a" data-act="report">📄 全家健檢報表</button></div>
  <div class="famgrid">${mem.map(x=>`<div class="famcard ${x.id===c.id?"me":""} ${isHead(x)?"head":""}">
      <a class="fn" data-act="switchClient" data-id="${x.id}">${esc(x.name)}</a>
      <div class="fr"><span>${avatar(x)} ${esc(relName(x))}</span><b>${age(x.birthday)!==""?age(x.birthday)+"歲":""}</b></div>
      <div class="fs">保單 ${policyGroups((x.policies||[]).filter(active)).length} 張・年繳 ${fmt(annualSum(x))} 元</div>
      <div class="fb"><button class="btn sm ghost" data-act="famMerge" data-id="${x.id}">🔗 合併重複</button><button class="btn sm ghost" data-act="famMove" data-id="${x.id}">🔄 重新歸戶</button><button class="btn sm ghost" style="color:var(--bad)" data-act="famDel" data-id="${x.id}">🗑 刪除</button></div></div>`).join("")}
    <div class="famadd"><button class="btn" data-act="famJoinOther">＋ 加入現有客戶</button><button class="btn" data-act="famNew">＋ 新增客戶</button></div></div>`;
}
function famDialog(title,inner,onOk){const box=document.createElement("div");box.innerHTML=`<div class="mask"><div class="modal sm"><div class="mh"><b>${title}</b><button class="btn ghost x" data-x>✕</button></div><form class="mb" id="famForm">${inner}<div class="row" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn" data-x>取消</button><button class="btn p" type="submit">確定</button></div></form></div></div>`;
  document.getElementById("modalRoot").appendChild(box);box.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>box.remove());
  box.querySelector("#famForm").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target).entries());box.remove();await onOk(d)};return box}
function relSelect(v){return `<label class="sub">在家中身分<select class="inp" name="relation">${REL_OPTS.filter(Boolean).map(o=>`<option ${o===(v==="本人/戶長"?"戶長":v)?"selected":""}>${o}</option>`).join("")}</select></label>`}
/* 合併重複客戶：keep 保留，dup 的保單／紀錄／標籤併入後刪除（同保單號＋商品＋生效日的視為同一筆不重複加） */
function nameSim(a,b){a=String(a||"");b=String(b||"");if(!a||!b)return 0;let n=0;for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]===b[i])n++;return n/Math.max(a.length,b.length)}
function mergePlan(keepId,dupId,keepName){const k=clone(liveC(cById(keepId))),d=clone(liveC(cById(dupId)));if(!k||!d||k.id===d.id)return null;
  const oldNames=[d.name,k.name].filter(Boolean);const nm=keepName||k.name;const fixN=p=>["insured","holder","beneficiary"].forEach(f=>{if(oldNames.includes(p[f]))p[f]=nm});
  /* 只有「保單號碼有填」且 商品＋生效日＋被保人＋保額＋保費 全部一樣才視為同一筆；其餘一律保留，寧可多一筆也不丟資料 */
  const pk=p=>{const no=String(p.policyNo||"").trim();if(!no)return null;return [no,stripCode(p.product||"").replace(/\s/g,""),p.start||"",p.insured||"",p.sumText||"",JSON.stringify(p.cov||{}),String(p.premium??""),p.rider?1:0].join("|")};
  (k.policies||[]).forEach(fixN);const seen=new Set((k.policies||[]).map(pk).filter(Boolean));const added=[],skipped=[];
  (d.policies||[]).forEach(p=>{p=clone(p);if(p.id&&(k.policies||[]).some(q=>q.id===p.id))p.id=uid();fixN(p);const key=pk(p);if(key&&seen.has(key)){skipped.push(p);return}if(key)seen.add(key);(k.policies=k.policies||[]).push(p);added.push(p)});
  const conflicts=[];Object.keys(d).forEach(f=>{if(["id","name","policies","logs","services","tags","family","relation","updated","type","isNew"].includes(f))return;const v=k[f],w=d[f];
    if(v==null||v===""||(Array.isArray(v)&&!v.length))k[f]=w;else if(w!=null&&w!==""&&typeof w!=="object"&&String(w)!==String(v))conflicts.push(f+"："+w)});
  k.tags=[...new Set([...(k.tags||[]),...(d.tags||[])])];k.logs=[...(k.logs||[]),...(d.logs||[])];k.services=[...(k.services||[]),...(d.services||[])];if(d.sent)k.sent=Object.assign({},d.sent,k.sent||{});
  if(!k.family&&d.family){k.family=d.family;k.relation=d.relation}else if(k.family&&d.family===k.family&&isHead(d)&&!isHead(k))k.relation=d.relation;
  k.name=nm;delete k.isNew;const _t=new Date(),_d=_t.getFullYear()+"-"+String(_t.getMonth()+1).padStart(2,"0")+"-"+String(_t.getDate()).padStart(2,"0");
  k.logs.push({id:"l"+uid(),date:_d,type:"其他",content:"合併重複客戶「"+d.name+"」（併入 "+added.length+" 項保單"+(skipped.length?"，略過重複 "+skipped.length+" 項":"")+"）"+(conflicts.length?"；被合併那筆的不同資料："+conflicts.join("、"):"")});
  const idK=String(liveC(cById(keepId)).idNo||"").trim().toUpperCase(),idD=String(d.idNo||"").trim().toUpperCase();const bK=liveC(cById(keepId)).birthday||"",bD=d.birthday||"";
  const warn=[];if(idK&&idD&&idK!==idD)warn.push("身分證字號不同");if(bK&&bD&&bK!==bD)warn.push("生日不同");
  return {k,d,added,skipped,conflicts,warn}}
async function mergeClients(plan){const {k,d}=plan;k.type="client";k.updated=Date.now();fixPua(k);
  const ex=(S.invExclude||[]).some(x=>x.endsWith("|"+d.id))?[...new Set(S.invExclude.map(x=>x.endsWith("|"+d.id)?x.slice(0,-d.id.length)+k.id:x))]:null;
  if(S.mode==="cloud"){const b=FB.fs.batch();b.set(col().doc(k.id),clone(k));b.delete(col().doc(d.id));if(ex)b.set(col().doc("invExclude"),{type:"meta",keys:ex});
    try{await b.commit()}catch(e){toast("合併失敗，資料未變動："+(e&&e.message||e));return false}}
  const i=S.clients.findIndex(x=>x.id===k.id);if(i>=0)S.clients[i]=k;S.clients=S.clients.filter(x=>x.id!==d.id);if(ex)S.invExclude=ex;if(S.mode!=="cloud")lsSave();render();return true}
async function saveMember(x){if(M&&M.c&&x.id===M.c.id){await commitM()}else{await saveClient(clone(x))}}
async function setHeadIfNeeded(fam,newHead){if(!isHead(newHead))return;for(const o of famMembers(fam)){if(o.id!==newHead.id&&isHead(o)){o.relation="其他";await saveMember(o)}}}
function mInfo(){
  const c=M.c;const f=(k,n,t,ph)=>`<label>${n}<input class="inp" name="${k}" type="${t||"text"}" value="${esc(c[k])}" placeholder="${esc(ph||"")}"></label>`;
  const sel=(k,n,opts)=>`<label>${n}<select class="inp" name="${k}">${opts.map(o=>`<option ${(c[k]===o||(o==="戶長"&&c[k]==="本人/戶長"))?"selected":""}>${o}</option>`).join("")}</select></label>`;
  const fams=[...new Set(S.clients.map(x=>x.family).filter(Boolean))];
  return `<form id="infoForm"><div class="form">
    ${f("name","姓名 *","text")}${sel("gender","性別",["","男","女"])}${f("birthday","生日","date")}
    <label><span>身分證字號 <button type="button" class="eye" data-act="toggleId" title="顯示 / 隱藏">👁</button></span><input class="inp secure" id="idInput" name="idNo" value="${esc(c.idNo)}" maxlength="10" placeholder="例：A123456789" style="text-transform:uppercase" autocomplete="off" autocapitalize="characters"></label>
    ${f("phone","手機","tel")}${f("line","LINE","text")}${f("email","Email","email")}
    <label class="w3"><span>通訊地址 ${c.address?`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}" target="_blank" rel="noopener" style="font-weight:400;margin-left:6px">📍 地圖</a>`:""}</span><input class="inp" name="address" value="${esc(c.address)}" placeholder="例：台北市信義區市府路 1 號 5 樓" autocomplete="street-address"></label>
    <label class="w3">戶籍地址<span class="sub" style="font-weight:400">（與通訊地址相同可留空）</span><input class="inp" name="address2" value="${esc(c.address2)}"></label>
    ${f("job","職業","text","例：工程師")}${f("income","年收入（萬）","number")}${sel("stage","客戶階段",STAGES)}
    <div class="sec">家庭（同一個家庭名稱的客戶會整合在一起，方便看全家保單）</div>
    <label>家庭名稱<input class="inp" name="family" list="famlist" value="${esc(c.family)}" placeholder="例：王家"><datalist id="famlist">${fams.map(x=>`<option value="${esc(x)}">`).join("")}</datalist></label>
    ${sel("relation","在家中身分",REL_OPTS)}${f("source","客戶來源","text","例：轉介紹、社群、陌開")}
    <div class="sec">經營追蹤</div>
    ${f("lastContact","上次聯絡","date")}${f("nextFollow","下次追蹤日","date")}${f("followNote","追蹤事項","text","例：送建議書")}
    <label class="w3">標籤（用逗號分隔）<input class="inp" name="tags" value="${esc((c.tags||[]).join(", "))}" placeholder="例：VIP, 新手爸媽, 高資產"></label>
    <label class="w3">備註<textarea class="inp" name="notes" rows="3">${esc(c.notes)}</textarea></label>
  </div><div class="row" style="margin-top:16px">${c.isNew?"":`<button type="button" class="btn d" data-act="delClient">刪除客戶</button>`}<span class="sp"></span><button type="button" class="btn" data-act="close">取消</button><button class="btn p" type="submit">${c.isNew?"建立客戶":"儲存"}</button></div></form>`;
}
function mPol(){
  const c=M.c;if(M.editPol)return polForm(M.editPol);
  const ps=c.policies||[];
  return `<div class="row" style="margin-bottom:6px"><span class="sub">有效保單 ${policyGroups(ps.filter(active)).length} 張（${ps.filter(active).length} 項）・年化保費 ${fmt(annualSum(c))} 元</span><span class="sp"></span><button class="btn" data-act="report">📄 健檢報表</button><button class="btn" data-act="shareRpt">📤 分享健檢</button><button class="btn a" data-act="scanPol">📷 拍照／PDF 匯入</button><button class="btn p" data-act="newPol">＋ 新增</button></div>
  ${ps.length?`<div class="insh"><span>被保險人:</span><b>${esc(c.name)}</b>${c.gender?`<span>${c.gender==="女"?"小姐":"先生"}</span>`:""}${c.birthday?`<span>🎂 ${esc(rocBirth(c.birthday))}</span>`:""}<span class="hint" style="margin-left:auto">點任一列可編輯</span></div>`+byCompany(ps).map(x=>`<div class="cohd">${coBadge(x.co,30)}<b>${esc(x.co)}</b><span class="sub">${policyGroups(x.items.filter(active)).length} 張有效</span></div>`+sheetHtml(c,x.items)).join(""):`<div class="empty"><b>尚無保單</b>按「📷 拍照匯入」拍下保單整理表，系統會自動辨識並填入；也可以按「＋ 新增」手動輸入。</div>`}`;
}
function polForm(p){
  const f=(k,n,t,ph)=>`<label>${n}<input class="inp" name="${k}" type="${t||"text"}" value="${esc(p[k])}" placeholder="${esc(ph||"")}"></label>`;
  const sel=(k,n,opts,vals)=>`<label>${n}<select class="inp" name="${k}">${opts.map((o,i)=>{const v=vals?vals[i]:o;return `<option value="${esc(v)}" ${String(p[k])===String(v)?"selected":""}>${o}</option>`}).join("")}</select></label>`;
  return `<form id="polForm"><h3>${p._new?"新增保單":"編輯保單"}</h3><div class="form">
    ${f("policyNo","保單號碼")}${f("holder","要保人","text","空白＝本人")}<span></span>
    ${payFields(p.payMethod)}
    ${f("company","保險公司","text","例：國泰人壽")}${f("product","商品名稱","text")}${sel("rider","主約 / 附約",["主約","附約"],["0","1"])}
    ${sel("type","險種",PTYPES)}${f("target","對象","text","本人")}${sel("status","狀態",["有效","停效","繳清","終止"])}
    ${f("start","投保日期","date")}${f("payYears","繳費年期（年）","number","例：20")}${sel("freq","繳別",["年繳","半年繳","季繳","月繳","躉繳"],[12,6,3,1,0])}
    ${f("sumText","保額（顯示用）","text","例：95萬、600元、25萬美元")}${f("premium","下期保費","number")}${sel("currency","幣別",["新台幣","美元"],["TWD","USD"])}${f("listPremium","表定保費（每期，可空白）","number")}${f("coverTo","保障至（歲，可空白）","number","空白＝自動判斷")}
    <label class="w3">受益人<textarea class="inp" name="beneficiary" rows="2" placeholder="例：身故:法定繼承人">${esc(p.beneficiary)}</textarea></label>
    <div class="sec">保障額度（被保險人＝${esc(M.c.name||"本客戶")}；沒有的留空）</div>
    ${COV.map(x=>`<label>${x.n}（${x.u}）<input class="inp" type="number" min="0" step="any" name="cov_${x.k}" value="${esc((p.cov||{})[x.k])}"></label>`).join("")}
    <details class="w3" ${p.covd&&Object.keys(p.covd).length?"open":""}><summary style="cursor:pointer;font-weight:700;color:var(--pri);padding:6px 0">詳細保障項目（選填，用於保單健檢報表的保障總覽）</summary>
      ${COVD.map(g=>`<div class="sec" style="margin:6px 0 4px;font-size:13px">${g[0]}</div><div class="form">${g[1].map(i=>`<label>${i[1]}<input class="inp" name="cv_${i[0]}" value="${esc((p.covd||{})[i[0]]||"")}" placeholder="例：1,000元、50萬"></label>`).join("")}</div>`).join("")}
    </details>
    <label class="w3">備註<textarea class="inp" name="note" rows="2">${esc(p.note)}</textarea></label>
  </div><div class="row" style="margin-top:16px">${p._new?"":`<button type="button" class="btn d" data-act="delPol" data-pid="${p.id}">刪除保單</button>`}<span class="sp"></span><button type="button" class="btn" data-act="cancelPol">返回</button><button class="btn p" type="submit">儲存保單</button></div></form>`;
}
/* ===== 健檢報表前的核對：每位客戶第一次（或保單變動後）按健檢時才做，不會全面執行 ===== */
function chkSkip(p){return /豁免/.test(p.product||"")||/產物|產險/.test(polCo(p))||/汽機車|強制險|車體/.test(p.product||"")}
function cathayHas(c,p){const no=String(p.policyNo||"").trim();if(!no)return false;return !!cathayOf(c,(c.policies||[]).filter(q=>String(q.policyNo||"").trim()===no))}
function chkHash(o){const t=JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(h)}
/* 同商品、同保額、報表數字也相同，90 天內別的客戶已對照過就沿用，不重複花 Gemini 額度 */
function chkReuse(p,h){const lim=Date.now()-90*864e5;for(const c of S.clients)for(const x of ((c.finfoCheck||{}).items||[]))if(x.h===h&&x.found&&x.product===p.product&&x.sum===(p.sumText||"")&&(x.t||0)>lim)return clone(x);return null}
/* 不花錢的自動檢查：回傳 [{p,lv:"bad"|"warn",t}] */
function localCheck(c){const out=[],ps=(c.policies||[]).filter(active),seen={};const add=(p,lv,t)=>out.push({p,lv,t});
  ps.forEach(p=>{const no=String(p.policyNo||"").trim();if(no){const k=[no,stripCode(p.product||""),p.sumText||"",p.start||"",p.target||""].join("|");if(seen[k])add(p,"bad","同一張保單號碼重複登錄，保障會被加兩次");seen[k]=1}
    if(chkSkip(p)||cathayHas(c,p))return;const pr=matchProduct(p);
    if(unitClash(p,pr))add(p,"bad","這個商品以「單位」計算，保額欄卻是「"+(p.sumText||"")+"」，請改成幾單位");
    if(!String(p.sumText||"").trim())add(p,"bad","沒有填保額或計畫，保障算不出來");
    if(!p.start)add(p,"warn","沒有投保日期，無法判斷條款版本");
    if(!pr)add(p,"warn","商品庫還沒有這個商品的條款，只顯示保單上填的金額");else if(pr.status!=="已核對")add(p,"warn","商品庫的條款還是草稿，沒有核對過");
    else if((pr.rules||[]).some(r=>r.mode)&&String(p.sumText||"").trim()&&!Object.keys(computeFromProduct(p,pr)).length&&!unitClash(p,pr))add(p,"bad","保額或計畫「"+p.sumText+"」對不到條款，算不出保障");
    if(pr&&pr.status==="已核對"){const g=ruleGaps(pr);if(g.length)add(p,"warn","商品庫可能漏列，請對照條款："+g.join("、"))}
    const v=policyCovdRaw(p);for(const k in v){if(absurdAmt(k,v[k])){add(p,"bad","「"+covName(k)+"」算出 "+v[k]+"，金額不合理，報表已先隱藏這一項");break}}});
  return out}
function covName(k){for(const g of COVD)for(const i of g[1])if(i[0]===k)return g[0]+"／"+i[1];return k}
function chkDone(c){const f=c.finfoCheck;return !!(f&&f.sig===finfoSig(c))}
function preReport(mem,go){const ms=()=>mem.map(x=>cById(x.id)||x);
  if(ms().every(c=>chkDone(c)&&!localCheck(c).some(x=>x.lv==="bad")&&!c.finfoCheck.items.some(x=>x.found&&!x.ok))&&S.products.length)return go(ms());
  const box=document.createElement("div");document.getElementById("modalRoot").appendChild(box);let busy="",stopMsg="";
  const canAI=()=>!!(window.StarkAI&&window.StarkAI.search&&getCfg());
  const draw=()=>{if(!box.isConnected)return;const cs=ms(),todo=cs.filter(c=>!chkDone(c));const lib=S.products.length>0;let nb=0;
    const body=cs.map(c=>{const lc=localCheck(c),f=c.finfoCheck,it=chkDone(c)?f.items||[]:[];const df=it.filter(x=>x.found&&!x.ok),nf=it.filter(x=>!x.found);const bad=lc.filter(x=>x.lv==="bad"),wn=lc.filter(x=>x.lv==="warn");nb+=bad.length+df.length;
      const row=(ic,n,t)=>`<div class="ckr"><span>${ic}</span><div><b>${esc(stripCode(n||""))}</b><div class="sub">${t}</div></div></div>`;
      return `<div class="ckc"><div class="ckh">${esc(c.name)}<span class="sub">${chkDone(c)?"上次核對 "+finfoWhen(f.at):"還沒核對過"}</span></div>${bad.map(x=>row("⛔",x.p.product,esc(x.t))).join("")}${df.map(x=>row("⚠️",x.product,(x.diffs||[]).map(d=>`${esc(d.item)}：報表 ${esc(d.ours||"—")} ／ 查到 ${esc(d.finfo||"—")}`).join("<br>")+(x.note?`<br>${esc(x.note)}`:"")+(x.url?`<br><a href="${esc(x.url)}" target="_blank" rel="noopener">看來源</a>`:""))).join("")}${wn.length+nf.length?`<details><summary class="sub">其他提醒 ${wn.length+nf.length} 項</summary>${wn.map(x=>row("❓",x.p.product,esc(x.t))).join("")}${nf.map(x=>row("❓",x.product,esc(x.note||"網站查不到金額，請以保單為準"))).join("")}</details>`:""}${!bad.length&&!df.length?`<div class="sub" style="padding:4px 0">${chkDone(c)?"✅ 沒有發現錯誤":"基本檢查沒有發現錯誤，還沒跟條款網站核對"}</div>`:""}</div>`}).join("");
    box.innerHTML=`<div class="mask"><div class="modal sm" style="max-width:520px"><div class="mh"><b>🔎 健檢前先核對資料</b><button class="btn ghost x" data-x>✕</button></div><div class="mb">
      ${lib?"":`<div class="ckr"><span>⛔</span><div><b>這台裝置還沒載入商品庫</b><div class="sub">請先關閉這個視窗，按「同意更新」，否則保障會漏掉一大半。</div></div></div>`}
      ${todo.length&&lib?`<div class="sub" style="margin-bottom:8px">第一次看${cs.length>1?"這些客戶":"這位客戶"}的健檢（或保單有變動）。Gemini 會上 Finfo 與條款資料核對每張保單，保單多時約 2～4 分鐘，請不要關閉。</div>`:""}${stopMsg?`<div class="sub" style="color:var(--bad);margin-bottom:8px">${esc(stopMsg)}</div>`:""}${body}</div>
      <div class="mf" style="flex-wrap:wrap;gap:8px"><button class="btn" data-go ${busy?"disabled":""}>${nb||!lib?"仍要看報表（有錯誤）":"看報表"}</button><span class="sp"></span>${todo.length&&lib?`<button class="btn p" data-run ${busy||!canAI()?"disabled":""}>${busy?esc(busy):canAI()?"開始核對":"Gemini 尚未設定"}</button>`:""}</div></div></div>`;
    box.querySelector("[data-x]").onclick=()=>box.remove();box.querySelector("[data-go]").onclick=()=>{box.remove();go(ms())};
    const rb=box.querySelector("[data-run]");if(rb)rb.onclick=run};
  const run=async()=>{if(S.finfoBusy){toast("正在核對另一位客戶，請稍候");return}stopMsg="";const td=ms().filter(c=>!chkDone(c));
    for(const c of td){if(!box.isConnected)return;busy="核對 "+c.name+"…";draw();let ok=false;try{ok=await runFinfoCheck(c,true,t=>{busy="核對 "+c.name+" "+(t||"");const b=box.querySelector("[data-run]");if(b)b.textContent=busy})}catch(e){console.warn("precheck",e)}if(!ok){stopMsg="Gemini 核對沒有完成（額度不足或連線問題），可稍後再試。";break}}
    busy="";draw()};
  draw()}
/* ===== Finfo 對照（單一客戶）：Gemini 上網讀 Finfo 商品頁，比對報表算出的數字；保單沒變動就反灰 ===== */
function finfoSig(c){const t=(c.policies||[]).filter(active).map(p=>[p.product||"",p.sumText||"",p.status||""].join("|")).sort().join("\n");let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(h)}
function finfoWhen(at){const d=new Date(at);return ds(d)+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function finfoBtn(c){const f=c.finfoCheck,busy=S.finfoBusy===c.id,done=!!(f&&f.sig===finfoSig(c));
  return `<button class="btn" data-act="finfoCheck" ${busy||done||S.finfoBusy?"disabled":""} style="${done?"opacity:.55":""}" title="${done?"保單資料沒有變動，不需重新對照":"用 Gemini 到 Finfo 讀取這位客戶每張保單的理賠項目，與報表數字比對"}">${busy?"🔎 Finfo 對照中 "+esc(S.finfoProg||""):done?"✅ 已對照 Finfo":"🔎 Finfo 對照"}</button>`}
function finfoBox(c){const f=c.finfoCheck;if(!f)return "";const changed=f.sig!==finfoSig(c);const it=f.items||[];const bad=it.filter(x=>!x.ok).length;
  return `<div class="hint" style="margin-top:8px">🔎 上次 Finfo 對照：${finfoWhen(f.at)}・${it.length} 項，${bad?`<b style="color:var(--bad)">${bad} 項需確認</b>`:"全部一致"}${changed?`・<b>保單有變動，可重新對照</b>`:""}</div>
  <details style="margin-top:4px"${bad?" open":""}><summary class="sub" style="cursor:pointer">對照明細</summary><table class="tbl" style="margin-top:6px"><tbody>${it.map(x=>`<tr><td style="width:24px">${x.ok?"✅":x.found?"⚠️":"❓"}</td><td class="nm">${esc(stripCode(x.product))}<div class="sub">${esc(x.sum||"")}${x.url?` ・<a href="${esc(x.url)}" target="_blank" rel="noopener">Finfo 頁面</a>`:""}</div></td><td>${x.ok?`<span class="sub">與 Finfo 一致</span>`:(x.diffs||[]).length?(x.diffs||[]).map(d=>`<div class="sub"><b>${esc(d.item)}</b>：報表 ${esc(d.ours||"—")} ／ Finfo ${esc(d.finfo||"—")}</div>`).join(""):`<span class="sub">${esc(x.note||"Finfo 查不到此商品")}</span>`}${x.ok||!x.note||!(x.diffs||[]).length?"":`<div class="sub">${esc(x.note)}</div>`}</td></tr>`).join("")}</tbody></table></details>`}
function finfoPrompt(p,ours){const lab=k=>{for(const g of COVD)for(const i of g[1])if(i[0]===k)return g[0]+"／"+i[1];return k};
  const o=Object.keys(ours).map(k=>`- ${lab(k)}：${ours[k]}`).join("\n")||"（報表目前沒有算出數字）";
  return `你是台灣保險資料查核員。請用 Google 搜尋 Finfo（finfo.tw）上這張保單的商品頁，讀取「理賠項目」在下列保額／計畫下的給付金額；Finfo 看不到金額時，改讀保險公司官方條款。
保險公司：${polCo(p)}
商品名稱：${p.product}
保額欄：${p.sumText||"（空白）"}
投保日期：${p.start||"（空白）"}（請選投保當時適用的版本）
我們報表依條款算出的數字：
${o}
只能依實際搜尋到的內容判斷，看不到金額就寫 found=false，不可憑印象或推測。請逐項比對 Finfo 的理賠項目：金額不同、或 Finfo 有而報表漏掉的主要給付，列進 diffs（文字註記類若意思相同視為一致）。以下都算一致，不要列：報表以「萬」顯示時無條件進位到整數萬（102,306元 顯示 11萬）；報表是範圍而 Finfo 金額落在範圍內；報表是文字說明、意思與 Finfo 相符；名稱不同但金額已含在報表其他項目；報表沒有對應欄位的次要給付。另外特別檢查這幾種常漏的：給付寫「疾病或傷害」時，疾病與意外兩邊都要有；住院第 31 日起加倍；手術療養金；燒燙傷病房；自負額。若 Finfo 找不到這個商品（或版本），found=false。
只回傳一個 JSON：{"found":true,"url":"Finfo 商品頁網址（實際看到的才填）","ok":true,"diffs":[{"item":"項目","ours":"報表數字","finfo":"Finfo 數字"}],"note":"需人判斷之處（40字內）"}`}
async function runFinfoCheck(c0,quiet,onProg){if(S.finfoBusy)return;if(!(window.StarkAI&&window.StarkAI.search&&getCfg())){toast("Gemini 尚未設定（Firebase AI Logic），無法對照");return}
  const c=liveC(cById(c0.id)||c0);const seen=new Set();const ps=(c.policies||[]).filter(active).filter(p=>{if(!p.product||chkSkip(p)||cathayHas(c,p))return false;const k=p.product+"|"+(p.sumText||"");if(seen.has(k))return false;seen.add(k);return true});
  if(!ps.length&&!quiet){toast("這位客戶沒有可對照的有效保單");return}
  let models=["gemini-flash-latest","gemini-3.6-flash","gemini-3.5-flash","gemini-2.5-flash"];const custom=lsGet("stark-ai-model")||"";if(custom)models=[custom].concat(models);
  const redraw=()=>{if(onProg)onProg(S.finfoProg);if(M&&M.c&&M.c.id===c.id&&M.tab==="cov")drawModal()};
  S.finfoBusy=c.id;S.finfoProg="0/"+ps.length;redraw();const items=[];let i=0,stop=false;
  const work=async()=>{while(i<ps.length&&!stop){const n=i,p=ps[i++];const ours=policyCovd(p);const h=chkHash(ours);const hit=chkReuse(p,h);
    if(hit){items.push(Object.assign({},hit,{n}));S.finfoProg=items.length+"/"+ps.length;redraw();continue}
    try{const r=await window.StarkAI.search(getCfg(),models,finfoPrompt(p,ours));const t=String(r.text||"").replace(/```(json)?/g,"");const d=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1));
      items.push({n,h,t:Date.now(),product:p.product,sum:p.sumText||"",url:tlSafe(d.url),found:!!d.found,ok:!!(d.found&&d.ok&&!(d.diffs||[]).length),diffs:(d.diffs||[]).slice(0,8).map(x=>({item:String(x.item||"").slice(0,30),ours:String(x.ours||"").slice(0,40),finfo:String(x.finfo||"").slice(0,60)})),note:String(d.note||"").slice(0,80)})}
    catch(e){const m=String(e&&e.message||e);if(/prepay|credits|billing|quota|429|RESOURCE_EXHAUSTED|PERMISSION|api-not-enabled/i.test(m)){stop=true;toast(scanErr(e))}items.push({n,product:p.product,sum:p.sumText||"",found:false,ok:false,diffs:[],note:"查詢失敗，可稍後重試"})}
    S.finfoProg=items.length+"/"+ps.length;redraw()}};
  try{await Promise.all([1,2,3,4,5].map(work))}finally{S.finfoBusy=null;S.finfoProg=""}
  if(stop&&items.length<ps.length){redraw();toast("Gemini 額度不足或請求過多，Finfo 對照已中斷，未儲存結果");return}
  if(quiet&&ps.length&&items.filter(x=>x.note==="查詢失敗，可稍後重試").length>ps.length/2)return false;
  const fc={at:Date.now(),sig:finfoSig(c),items:items.sort((a,b)=>(a.ok-b.ok)||(a.n-b.n)).map(({n,...x})=>x)};
  const base=clone(cById(c.id)||c);base.finfoCheck=fc;await saveClient(base);if(M&&M.c&&M.c.id===c.id)M.c.finfoCheck=clone(fc);redraw();
  if(quiet)return true;const bad=items.filter(x=>!x.ok).length;toast(bad?`Finfo 對照完成：${bad} 項需確認`:"Finfo 對照完成：全部一致")}
/* ===== 缺口判斷用的 8 大保障額度 =====
   cov() 只加總保單上手填的 cov 欄位，匯入的保單大多是空的；這裡改用健檢報表同一個來源
   rawCov()（國泰明細 → 保單明細 → 商品庫條款），再和手填值取大。給付是區間時取低值。
   v：額度（單位同 COV）；has：有這項給付，或有這個險種但還算不出金額。報表本身仍走原本流程。 */
const COVG_T={"壽險":"life","意外":"acc","重疾/重大傷病":"ci","癌症":"cancer","失能":"dis","長照":"ltc"};
const _cg=new WeakMap();
function covG(c){
  const live=!!(M&&M.c===c),sig=PV+"|"+S.products.length+"|"+LIB.at+"|"+usdRate()+"|"+(c.updated||0),old=_cg.get(c);
  if(!live&&old&&old.sig===sig&&old.ref===S.products)return old.r;
  const ps=(c.policies||[]).filter(active),base=cov(c),H={},A={},cd=c.covDetail||{};
  const amt=k=>{if(k in A)return A[k];let s=0;
    if(cd[k]!=null&&cd[k]!==""){H[k]=1;const r=parseRange(cd[k]);return A[k]=r?r.min:0}
    rawCov(c,ps,k).forEach(x=>{H[k]=1;const r=parseRange(x.t);let n=r?r.min:0;if(!r){const q=noteShort(x.t,x.p);n=q.v!=null?q.v:q.r?q.r.min:0}s+=(num(n)||0)*(x.usd?usdRate():1)});return A[k]=s};
  const mx=(...ks)=>Math.max(...ks.map(amt));
  const g=amt("d_gen"),v={life:g/1e4,acc:Math.max(amt("d_acc")-g,amt("x_accd"),0)/1e4,med:mx("r_misc","r_miscd","r_misc10","r_misc20")/1e4,hosp:amt("i_hosp"),
    ci:mx("c_ci","c_cisp","c_major")/1e4,cancer:mx("k_first","k_severe")/1e4,dis:Math.max(amt("x_month"),amt("x_year")/12)/1e4,ltc:Math.max(amt("l_year"),amt("l_svc"))/12e4};
  const h=(...ks)=>ks.some(k=>H[k]);
  const has={life:h("d_gen"),acc:h("x_accd"),med:h("r_misc","r_miscd","r_misc10","r_misc20"),hosp:h("i_hosp"),ci:h("c_ci","c_cisp","c_major"),cancer:h("k_first","k_severe"),dis:h("x_month","x_year"),ltc:h("l_year","l_svc")};
  ps.forEach(p=>{const k=COVG_T[p.type];if(k)has[k]=true;if(/實支/.test(p.product||""))has.med=true});
  COV.forEach(x=>{v[x.k]=Math.round(Math.max(v[x.k]||0,base[x.k]||0)*10)/10;if(v[x.k]>0)has[x.k]=true});
  const r={v,has};if(!live)_cg.set(c,{sig,ref:S.products,r});return r;
}
function covMiss(c,k){return !covG(c).has[k]}
function covUnk(c,k){const g=covG(c);return !!g.has[k]&&!(g.v[k]>0)}
function fmtC(n){return (Math.round(num(n)*10)/10).toLocaleString("zh-TW")}

/* 保障雷達圖：各項目前額度 ÷ 建議目標，超過 100% 以 100% 畫 */
function covRadar(c,v){
  const cx=170,cy=132,R=88,n=COV.length;
  const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*R*r,cy+Math.sin(a)*R*r]};
  const poly=f=>COV.map((x,i)=>pt(i,f(x,i)).map(z=>z.toFixed(1)).join(",")).join(" ");
  const rs=COV.map(x=>{const t=x.k==="life"?lifeTarget(c):target(x.k);return t>0?Math.max(0,v[x.k]/t):1});
  const ok=rs.filter(r=>r>=1).length;
  return `<div class="cradar"><svg viewBox="0 0 340 264" role="img" aria-label="保障雷達圖，${n} 項中有 ${ok} 項達到建議目標">
    ${[.25,.5,.75,1].map(k=>`<polygon points="${poly(()=>k)}" fill="none" stroke="var(--line)" stroke-width="${k===1?1.6:1}"/>`).join("")}
    ${COV.map((x,i)=>{const p=pt(i,1);return `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="var(--line)"/>`}).join("")}
    <polygon points="${poly((x,i)=>Math.min(1,rs[i]))}" fill="var(--pri2)" fill-opacity=".2" stroke="var(--pri2)" stroke-width="2" stroke-linejoin="round"/>
    ${COV.map((x,i)=>{const p=pt(i,Math.min(1,rs[i])),q=pt(i,1.17),dx=q[0]-cx;return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${rs[i]>=1?"var(--ok)":rs[i]>=.5?"var(--warn)":"var(--bad)"}"/><text x="${q[0].toFixed(1)}" y="${(q[1]+4).toFixed(1)}" font-size="11.5" fill="var(--ink)" text-anchor="${Math.abs(dx)<5?"middle":dx>0?"start":"end"}">${esc(x.n)}</text>`}).join("")}
  </svg><div class="crn"><b>${ok}<small> / ${n}</small></b><span>項達到建議目標</span><span class="hint">外圈＝建議目標，色塊越滿保障越完整</span>${COV.some(x=>covUnk(c,x.k))?`<span class="hint">金額待確認的項目先以 0 畫</span>`:""}</div></div>`;
}
function mCov(){
  const c=M.c;const v=covG(c).v;
  const fam=c.family?S.clients.filter(x=>x.family===c.family):[c];
  const famRows=fam.length>1?`<h3 style="margin-top:22px">🏠 ${esc(c.family)} 全家保單整合</h3><table class="tbl"><thead><tr><th>成員</th><th>保單</th><th>年化保費</th>${["life","med","ci","acc"].map(k=>`<th class="hide-m">${COV.find(x=>x.k===k).n}</th>`).join("")}</tr></thead><tbody>
    ${fam.map(x=>{const xc=x.id===c.id?c:x,xv=covG(xc).v;const xa=x.id===c.id?annualSum(c):annualSum(x);return `<tr><td class="nm">${esc(x.name)}<div class="sub">${esc(x.relation||"")}</div></td><td>${((x.id===c.id?c:x).policies||[]).filter(active).length}</td><td>${fmt(xa)}</td>${["life","med","ci","acc"].map(k=>`<td class="hide-m">${xv[k]>0?fmtC(xv[k]):covUnk(xc,k)?`<span class="sub">待確認</span>`:`<span style="color:var(--bad)">缺</span>`}</td>`).join("")}</tr>`}).join("")}
    <tr><td class="nm">全家合計</td><td></td><td class="nm">${fmt(fam.reduce((a,x)=>a+(x.id===c.id?annualSum(c):annualSum(x)),0))}</td><td colspan="4" class="hide-m"></td></tr></tbody></table>`:"";
  return `<div class="row"><h3 style="margin:0">保障總覽 vs 建議目標</h3><span class="sp"></span><span class="hint">目標可在「設定」調整</span></div>
  ${covRadar(c,v)}
  ${COV.map(x=>{const t=x.k==="life"?lifeTarget(c):target(x.k);const r=t?v[x.k]/t:1;const cls=r>=1?"ok":r>=.5?"mid":"low";
    return `<div class="covrow"><div class="n">${x.n}</div><div class="bar"><i class="${cls}" style="width:${Math.min(100,r*100)}%"></i></div><div class="x">${covUnk(c,x.k)?`<b style="color:var(--ink)">有保單</b>，金額待確認`:`<b style="color:var(--ink)">${fmtC(v[x.k])}</b> / ${fmt(t)} ${x.u}${r<1?` <span style="color:var(--bad)">缺 ${fmtC(t-v[x.k])}</span>`:" ✓"}`}</div></div>`}).join("")}
  <div class="row" style="margin-top:12px"><button class="btn" data-act="copyCov">複製保障摘要給客戶</button><button class="btn" data-act="gotoClaim">→ 理賠情境試算</button><button class="btn a" data-act="report">📄 保單健檢報表</button>${finfoBtn(c)}</div>${finfoBox(c)}${famRows}${mCovDetail()}`;
}
function gcalUrl(title,date,time,details){
  if(!date)return "";const d=date.replace(/-/g,"");
  const mt=String(time||"").match(/^(\d{1,2}):(\d{2})/);
  if(!mt){return "https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Asia%2FTaipei&text="+encodeURIComponent(title)+"&dates="+d+"/"+d+(details?"&details="+encodeURIComponent(details):"");}
  const sh=+mt[1],sm=mt[2];const eh=(sh+1)%24;
  const pad=n=>String(n).padStart(2,"0");
  const start=d+"T"+pad(sh)+sm+"00",end=d+"T"+pad(eh)+sm+"00";
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Asia%2FTaipei&text="+encodeURIComponent(title)+"&dates="+start+"/"+end+(details?"&details="+encodeURIComponent(details):"");}
function mLog(){
  const c=M.c;const ls=(c.logs||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.time||"").localeCompare(a.time||""));
  return `<form id="logForm" class="logform" style="align-items:end">
    <label>日期<input class="inp" type="date" name="date" value="${ds(today())}"></label>
    <label>時間<input class="inp" type="time" name="time" title="填了時間就會幫你加到 Google 日曆"></label>
    <label>方式<select class="inp" name="type">${LOG_TYPES.map(t=>`<option>${t}</option>`).join("")}</select></label>
    <label class="lcfull">內容<input class="inp" name="content" placeholder="例：約下週三下午送建議書" required></label>
    <button class="btn p lcfull" type="submit" style="justify-self:start;padding:11px 28px">新增</button></form>
  <div class="hint" style="margin:-4px 0 8px">填「時間」＝這是約訪／行程，新增後會自動幫你開 Google 日曆新增頁（按儲存即可）。只留日期＝一般聯絡紀錄。</div>
  <div class="row" style="justify-content:space-between;align-items:center;margin:6px 0 12px;gap:8px;flex-wrap:wrap"><span class="hint" style="margin:0">新增紀錄會自動更新「上次聯絡」日期</span>${S.isAdmin?`<a class="btn sm" href="https://calendar.google.com/calendar/u/0/r/search?q=${encodeURIComponent(c.name||"")}" target="_blank" rel="noopener" title="在 Google 日曆搜尋這位客戶的排程">📅 看「${esc(c.name)}」的日曆排程</a>`:""}</div>
  ${ls.length?ls.map(l=>`<div class="li"><div class="when"><b style="font-size:14px">${esc((l.date||"").slice(5).replace("-","/"))}</b><span>${esc(l.time||(l.date||"").slice(0,4))}</span></div><div class="body"><div><span class="tag">${esc(l.type)}</span>${l.time?`<span class="tag o">⏰ ${esc(l.time)}</span> `:""}${esc(l.content)}</div></div><a class="btn sm ghost" href="${gcalUrl(c.name+"｜"+l.content,l.date,l.time,"方式："+l.type)}" target="_blank" rel="noopener" title="加到 Google 日曆">📅</a><button class="btn sm ghost" data-act="delLog" data-lid="${l.id}">✕</button></div>`).join(""):`<div class="empty">還沒有互動紀錄</div>`}`;
}
function mSvc(){
  const c=M.c;const ss=(c.services||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  return `<form id="svcForm" class="form" style="grid-template-columns:140px 130px 110px 1fr auto;align-items:end">
    <label>日期<input class="inp" type="date" name="date" value="${ds(today())}"></label>
    <label>類型<select class="inp" name="type">${SVC_TYPES.map(t=>`<option>${t}</option>`).join("")}</select></label>
    <label>狀態<select class="inp" name="status">${SVC_ST.map(t=>`<option>${t}</option>`).join("")}</select></label>
    <label>說明<input class="inp" name="note" placeholder="例：門診收據 3 張，待補診斷書"></label>
    <button class="btn p" type="submit">新增</button></form>
  <div style="margin-top:14px">${ss.length?ss.map(s=>`<div class="li"><div class="when"><b style="font-size:14px">${esc((s.date||"").slice(5).replace("-","/"))}</b><span>${esc((s.date||"").slice(0,4))}</span></div><div class="body"><div class="t">${esc(s.type)}</div><div class="d">${esc(s.note)}</div></div>
   <select class="inp" style="width:110px" data-act="svcStatus" data-sid="${s.id}">${SVC_ST.map(t=>`<option ${s.status===t?"selected":""}>${t}</option>`).join("")}</select><button class="btn sm ghost" data-act="delSvc" data-sid="${s.id}">✕</button></div>`).join(""):`<div class="empty">沒有服務件</div>`}</div>`;
}
function covSummary(c){
  const v=covG(c).v;const lines=COV.map(x=>{const t=x.k==="life"?lifeTarget(c):target(x.k);if(covUnk(c,x.k))return `・${x.n}：有保單，金額確認中`;return `・${x.n}：${fmtC(v[x.k])} ${x.u}${v[x.k]<t?"（建議 "+fmt(t)+"）":" ✓"}`});
  return `${c.name}您好，幫您整理目前的保障：\n${lines.join("\n")}\n年繳保費合計約 ${fmt(annualSum(c))} 元。\n標示建議額度的項目，我們可以找時間一起看看～\n— ${agentName()}`;
}
function commitM(){const c=M.c;delete c.isNew;return saveClient(clone(c))}

/* ========== 詳細保障項目 ========== */
const COVD=[
 ["身故給付",[["d_gen","一般身故"],["d_acc","意外身故(含一般身故)"],["d_can","癌症身故(含一般身故)"],["d_pv","保單價值(非即時金額)"]]],
 ["生存給付",[["s_ann","年金"],["s_mat","滿期金"]]],
 ["意外醫療",[["a_hosp","住院日額保險金"],["a_disc","出院療養金"],["a_visit","回診金"],["a_icu","每日加護病房"],["a_burn","每日燒燙傷病房"],["a_opd","住院前後門診"],["a_frac","意外骨折"],["a_disl","意外脫臼手術"],["a_er","急診保險金"]]],
 ["疾病醫療",[["i_hosp","住院日額保險金"],["i_disc","出院療養金"],["i_icu","每日加護病房"],["i_opd","住院前後門診"],["i_er","急診保險金"]]],
 ["手術醫療",[["o_proc","特定處置保險金"],["o_dev","特定醫材補助保險金"],["o_opd","門診手術"],["o_opdc","門診手術療養"],["o_in","住院手術"],["o_inc","住院手術療養、慰問"],["o_major","重大手術"],["o_majc","重大手術療養、慰問"],["o_sut","意外創傷縫合處置"]]],
 ["失能給付",[["x_care","失能關懷保險金"],["x_accd","意外傷害失能保險金"],["x_year","失能生活扶助保險金(分期-年)"],["x_month","失能生活扶助保險金(分期-月)"],["x_acc","意外失能生活扶助保險金(分期-月)"]]],
 ["長照給付",[["l_once","長期照顧復健保險金(一次)"],["l_year","長期照顧保險金(分期-年)"],["l_svc","長期照顧服務或長期照顧保險金(分期-年)"],["l_sp","特定疾病生存保險金(類長照)(分期-年)"]]],
 ["實支實付",[["r_room","每日住院限額"],["r_room1","每日住院限額(需扣自負額1千)"],["r_room2","每日住院限額(需扣自負額2千)"],["r_roomd","每日住院限額(已扣自負額)"],["r_misc","醫療及雜費限額"],["r_misc10","醫療及雜費限額(需扣自負額10萬)"],["r_misc20","醫療及雜費限額(需扣自負額20萬)"],["r_miscd","醫療及雜費限額(已扣自負額)"],["r_proc1","特定處置保險金限額(需扣自負額1千)"],["r_opd","門診手術限額"],["r_opd1","門診手術限額(需扣自負額1千)"],["r_opd10","門診手術限額(需扣自負額1萬)"],["r_surg","手術保險金限額(最高倍數)"],["r_inj","傷害醫療限額"]]],
 ["重疾給付",[["c_mild","輕度重大疾病保險金"],["c_psy","重大傷病保險金-慢性精神病"],["c_ci","重大疾病給付"],["c_sp","特定傷病"],["c_cisp","重大疾病暨特定傷病保險金"],["c_major","重大傷病"]]],
 ["癌症醫療",[["k_first","初次罹癌"],["k_early","初期或輕度癌症保險金"],["k_spec","初次罹患特定癌症"],["k_severe","重度癌症保險金"],["k_surg","癌症住院手術"],["k_hosp","住院日額保險金"],["k_disc","出院療養金"],["k_home","在家療養金"],["k_icu","每日加護病房"],["k_opd","門診保險金"],["k_pre","住院前後門診"],["k_er","急診保險金"],["k_care","癌症照護保險金"],["k_chemo","化學治療"],["k_rad","放射線醫療"],["k_cr","化療或放療"],["k_tgt","標靶治療"]]],
 ["其他保障",[["e_burnm","中度燒燙傷保險金"],["e_burns","嚴重燒燙傷保險金"],["e_wl1","水陸交通意外事故第一級失能保險金"],["e_fired","火災意外身故保險金"],["e_fire1","火災意外事故第一級失能保險金"],["e_term","生命末期保險金"],["e_trc8","交通意外住院照護保險金-連續住院8天以上"],["e_trh","交通意外事故住院日額保險金"],["e_cih","重大疾病住院醫療保險金"],["e_spt","特別治療保險金(一次)"],["e_evac","疾病/意外醫療-緊急醫療轉送保險金"],["e_evaca","緊急醫療轉送保險金(意外醫療)"],["e_bday","祝壽金"],["e_airdis","航空意外傷害失能保險金"],["e_bmt","骨髓移植保險金"],["e_ains","意外住院手術保險金"],["e_ainsb","意外住院手術補助保險金"],["e_aopd","意外門診手術保險金"],["e_amaj","意外重大手術慰問保險金"],["e_abone","意外特定筋骨手術保險金"],["e_dwat","意外身故-水上交通意外事故保險金"],["e_dsea","意外身故-海上交通意外事故保險金"],["e_dair","意外身故-航空交通意外事故保險金"],["e_dland","意外身故-陸上交通意外事故保險金"],["e_kcap","癌症醫療保險金給付上限"],["e_wvh","豁免要保人(喪失工作能力/意外/重疾)"],["e_wvi","豁免被保險人(喪失工作能力/意外/重疾)"]]]
];
/* 報表分頁：比照國泰健檢，主表兩頁＋其他保障（只列有資料的列） */
const COVD_PAGES=[["身故給付","生存給付","意外醫療","疾病醫療","手術醫療","失能給付","長照給付"],["實支實付","重疾給付","癌症醫療"],["其他保障"]];
function covdTables(colgroup,thead,cellFn,cols,pageSub,full,only){const out=[];COVD_PAGES.forEach((names,pi)=>{if(only&&!only.includes(pi))return;const sparse=!full&&names.includes("其他保障");
  const gs=names.map(n=>COVD.find(g=>g[0]===n)).filter(Boolean).map(g=>{const its=g[1].map(it=>({it,cells:cols.map(c=>cellFn(c,it[0],it[1]))})).filter(r=>!sparse||r.cells.some(x=>x));return [g[0],its]}).filter(g=>g[1].length);
  if(!gs.length)return;
  out.push(`<table class="rcov${pageSub||""}">${colgroup}${thead}${gs.map(g=>`<tbody class="rgrp">${g[1].map((r,j)=>`<tr>${j===0?`<th rowspan="${g[1].length}" class="rg">${g[0].slice(0,2)}<br>${g[0].slice(2)}</th>`:""}<td class="ri">${r.it[1]}</td>${r.cells.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody><tbody class="gap"><tr><td colspan="${2+cols.length}"></td></tr></tbody>`).join("")}</table>`);out[out.length-1]=Object.assign(new String(out[out.length-1]),{pi})});return out}
function cu(n){return Math.ceil(n-1e-6)}
function wan(n){return n?cu(n).toLocaleString("zh-TW")+"萬":""}
function yuan(n){return n?cu(n).toLocaleString("zh-TW")+"元":""}
function covAuto(c){const v=cov(c);return {d_gen:wan(v.life),d_acc:wan(v.life+v.acc),d_can:wan(v.life),a_hosp:yuan(v.hosp),i_hosp:yuan(v.hosp),r_misc:wan(v.med),c_ci:wan(v.ci),k_first:wan(v.cancer),l_year:wan(v.ltc*12),x_month:wan(v.dis)}}
function parseAmt(t){t=String(t||"").replace(/,/g,"").trim();if(!t||/[~～至]/.test(t))return null;const m=/^([\d.]+)\s*(萬|元)?/.exec(t);if(!m)return null;const n=parseFloat(m[1]);if(!isFinite(n))return null;return m[2]==="萬"?n*10000:n}
function fmtAmt(v){return v>=10000?wan(v/10000):yuan(v)}
function parseRange(t){t=String(t||"").replace(/,/g,"").trim();if(!t)return null;const parts=t.split(/\s*[~～至]\s*/);if(parts.length===2){const a=parseAmt(parts[0]),b=parseAmt(parts[1]);return a!=null&&b!=null?{min:a,max:b}:null}const v=parseAmt(t);return v==null?null:{min:v,max:v}}
function fmtRange(r){return r.min===r.max?fmtAmt(r.min):fmtAmt(r.min)+"~"+fmtAmt(r.max)}
function policyAuto(p){const c=p.cov||{},o={};const v=k=>num(c[k]);
  if(v("life")){o.d_gen=wan(v("life"));o.d_can=wan(v("life"))}if(v("life")||v("acc"))o.d_acc=wan(v("life")+v("acc"));
  if(v("hosp")){o.a_hosp=yuan(v("hosp"));o.i_hosp=yuan(v("hosp"))}if(v("med"))o.r_misc=wan(v("med"));if(v("ci"))o.c_ci=wan(v("ci"));if(v("cancer"))o.k_first=wan(v("cancer"));
  if(v("ltc"))o.l_year=wan(v("ltc")*12);if(v("dis"))o.x_month=wan(v("dis"));return o}
/* 明顯不可能的金額（每日給付超過 5 萬、單項超過 1 億）不顯示在報表，改由健檢前核對提醒 */
function absurdAmt(k,t){if(/^(d|s)_|^e_d/.test(k))return false;const r=parseRange(t);if(!r)return false;return r.max>(/^(a|i|k)_(hosp|disc|icu|burn|opd|home|pre)$|^r_room/.test(k)?50000:1e8)}
function policyCovd(p){const o=policyCovdRaw(p);for(const k in o)if(absurdAmt(k,o[k]))delete o[k];return o}
function policyCovdRaw(p){const o=Object.assign({},p.covd||{});const pr=matchProduct(p);let ruled=false;if(pr&&pr.status==="已核對"){const rc=computeFromProduct(p,pr);ruled=Object.keys(rc).length>0;Object.keys(rc).forEach(k=>{if(!o[k])o[k]=rc[k]})}
  if(!ruled&&!Object.keys(p.covd||{}).length){const au=policyAuto(p);Object.keys(au).forEach(k=>{if(!o[k])o[k]=au[k]})}return o}
function covFromPolicies(c,k){const vals=[];(c.policies||[]).filter(active).forEach(p=>{const t=String(policyCovd(p)[k]||"").trim();if(t)vals.push({t,usd:isUSD(p)})});if(!vals.length)return "";
  let mn=0,mx=0,ok=true;vals.forEach(v=>{const r=parseRange(v.t);if(!r){ok=false;return}const k2=v.usd?usdRate():1;mn+=r.min*k2;mx+=r.max*k2});
  return ok?fmtRange({min:mn,max:mx}):vals.map(v=>v.t).join(" + ")}
/* 國泰健檢逐張保障明細：有匯入且保單狀態未變就用國泰值（整張保單號碼一欄） */
function cathayOf(c,items){if(!c||!c.cathayCov)return null;const no=String((items[0]||{}).policyNo||"").trim().toUpperCase();const cv=no&&c.cathayCov[no];if(!cv)return null;const sn=(c.deathYearsSt||{})[no];if(sn&&sn!==dyStatus(items))return null;return items.some(p=>active(p))?cv:null}
function rawCov(c,ps,k){const raw=[];policyGroups(ps.filter(active)).forEach(g=>{const cv=cathayOf(c,g.items);
    if(cv){const t=String(cv[k]||"").trim();if(t)raw.push({t,usd:/美元/.test(t),src:stripCode((g.items.find(x=>!x.rider)||g.items[0]).product||""),p:g.items.find(x=>!x.rider)||g.items[0]});return}
    g.items.filter(active).forEach(p=>{const t=String(policyCovd(p)[k]||"").trim();if(t)raw.push({t,usd:isUSD(p),src:stripCode(p.product||""),p})})});return raw}
function covPartsPs(ps,k,c){return mergeParts(rawCov(c,ps,k))}
/* 條件型給付文字 → 依條款換成數字或短文字（報表直接顯示，不再用「註」） */
function paidPrem(p,Y){const st=pd(p.start);if(!st)return 0;const f0=fq(p);const ann=annualRaw(p)||(num(p.payYears)>1&&f0?num(p.listPremium)*12/f0:0);if(!ann)return fq(p)===0?num(p.premium):0;const t=today();let y=Y?Y-st.getFullYear()+1:t.getFullYear()-st.getFullYear()+(new Date(t.getFullYear(),st.getMonth(),st.getDate())<=t?1:0);const py=num(p.payYears);y=Math.min(y,py>1?py:20);return Math.max(y,0)*ann}
function noteShort(t,p,Y){t=String(t||"").replace(/\s+/g,"").trim();if(!t)return {t:""};
  const NOADD=/自負額|超過|不予|扣除|以下|未滿|低於|門檻|免賠/;
  /* 增額壽險：繳費期滿後，當年度保額（單利遞增）與總繳保費取大；繳費期間為總繳保費 */
  const inc=t.match(/額單利([\d.]+)[%％]/);if(inc&&p){const st=pd(p.start),b=policyBase(p);if(st&&b){const n0=today();const k=Y?Y-st.getFullYear()+1:n0.getFullYear()-st.getFullYear()+(new Date(n0.getFullYear(),st.getMonth(),st.getDate())<=n0?1:0);const v=Math.round(Math.max(paidPrem(p,Y),k>num(p.payYears)?b*(1+parseFloat(inc[1])/100*k):0));if(v)return {v}}}
  if(/(已繳|所繳|實繳|總繳)保(險)?費/.test(t)&&p){const m=t.match(/([\d.]+)\s*倍/);const pc=t.match(/([\d.]+)\s*[%％]/);const k=m?parseFloat(m[1]):(pc?parseFloat(pc[1])/100:1);const v=Math.round(paidPrem(p,Y)*k);if(v)return {v}}
  if(p&&/保(險)?(金)?額/.test(t)&&!NOADD.test(t)){const base=policyBase(p);const pr=[...t.matchAll(/([\d.]+)\s*[%％]/g)].map(m=>parseFloat(m[1])/100);const mu=t.match(/保(險)?(金)?額[^\d]{0,4}([\d.]+)\s*倍/)||t.match(/([\d.]+)\s*倍[^\d]{0,3}(?:基本)?保(?:險)?(?:金)?額/);const mk=mu?parseFloat(mu[3]||mu[1]):null;
    const ok=base!=null&&base>0&&(isUSD(p)||base>=10000);
    if(ok){if(pr.length>=2&&/[~～至]/.test(t))return {r:{min:base*Math.min(...pr),max:base*Math.max(...pr)}};if(pr.length===1)return {v:base*pr[0]};if(mk)return {v:base*mk}}}
  const amt=t.match(/^[^\d]{0,8}?([\d,.]+)\s*(萬|元)(?![\d倍%％])/);
  if(amt&&!/[×x*]/.test(t)&&!NOADD.test(t)){const n=parseFloat(amt[1].replace(/,/g,""));if(isFinite(n)&&n)return {v:amt[2]==="萬"?n*10000:n}}
  const segs=t.split(/[，。；;：:]/).filter(Boolean);let x=segs.find(g=>/豁免|退還|加倍|給付|理賠|返還/.test(g)&&segs.length>1&&g!==segs[0])||segs[0]||t;
  if(/^豁免(續期)?保(險)?費$/.test(x)&&segs.length>1)x=segs[0];
  x=x.replace(/保單價值準備金/g,"保價金").replace(/基本保險金額|保險金額/g,"保額").replace(/被保險人|要保人/g,"").replace(/保險金/g,"").replace(/之|的/g,"").replace(/^給付/,"").replace(/經(醫師)?診斷確定|經醫師診斷/g,"").replace(/[（(][^）)]*[）)]/g,"");
  if(x.length>16)x=x.slice(0,15)+"…";return {t:x||t.slice(0,15)}}
function noteHtml(p){return p.notes.some(n=>n.t)?`<span class="rck" title="${esc(p.notes.map(n=>n.t).join("、"))}">✓</span>`:""}
function mergeParts(raw){let mn=0,mx=0,has=false;const notes=[];raw.forEach(v=>String(v.t).split(/\s*[+＋]\s*/).forEach(part=>{part=part.trim();if(!part)return;let r=parseRange(part);const k2=v.usd?usdRate():1;if(!r){const sh=noteShort(part,v.p);if(sh.r)r=sh.r;else if(sh.v!=null)r={min:sh.v,max:sh.v};else part=sh.t}if(r){mn+=r.min*k2;mx+=r.max*k2;has=true}else{const ex=notes.find(n=>n.t===part);if(ex){if(v.src&&!ex.src.includes(v.src))ex.src.push(v.src)}else notes.push({t:part,src:v.src?[v.src]:[]})}}));
  return {num:has?fmtRange({min:mn,max:mx}):"",notes}}
/* 重大疾病已依條款改列「重大疾病暨特定傷病」或「重大傷病」時，不再用粗略欄位重複帶出 */
function ciMoved(c,k){return k==="c_ci"&&["c_cisp","c_major"].some(x=>rawCov(c,c.policies||[],x).length)}
function covParts(c,k){let raw=[];const d=(c.covDetail||{})[k];
  if(d!=null&&d!=="")raw=[{t:String(d),usd:false,src:""}];else{raw=rawCov(c,c.policies||[],k);if(!raw.length&&!ciMoved(c,k)){const a=covAuto(c)[k];if(a)raw=[{t:a,usd:false,src:""}]}}
  return mergeParts(raw)}
/* 年金／生存金排程 */
function annuitySchedule(members){const rows=[];members.forEach(c=>(c.policies||[]).filter(active).forEach(p=>{const pr=matchProduct(p);if(!pr||!(pr.annuity||[]).length)return;
  const st=pd(p.start);if(!st)return;const base=policyBase(p);const bd=pd(c.birthday);const usd=isUSD(p);const t=String(p.sumText||"");
  pr.annuity.forEach(a=>{if(a.plan&&!t.includes(a.plan))return;const every=Math.max(1,num(a.every)||1),from=Math.max(1,num(a.from)||1);let to=num(a.to);
    const maxAge=num(a.toAge)||110;let amt=a.unit==="fixed"?num(a.a):(base!=null?base*num(a.a):0);if(!amt)return;
    for(let y=from;y<=(to||200);y+=every){const d=new Date(st.getFullYear()+y,st.getMonth(),st.getDate());const ageAt=bd?Math.floor((d-bd)/(365.2425*864e5)):null;if(!to&&ageAt!=null&&ageAt>maxAge)break;if(!to&&ageAt==null&&y>60)break;
      rows.push({c,p,year:d.getFullYear(),date:d,py:y,age:ageAt,amt,usd,label:a.label||"生存／年金保險金"})}})}));
  return rows.sort((x,y)=>x.date-y.date)}
function covVal(c,k){const d=(c.covDetail||{})[k];if(d!=null&&d!=="")return d;return covFromPolicies(c,k)||covAuto(c)[k]||""}
function mCovDetail(){const c=M.c;const au0=covAuto(c);const au={};COVD_KEYS.forEach(k=>au[k]=covFromPolicies(c,k)||au0[k]||"");
  return `<h3 style="margin-top:22px">詳細保障項目（保單健檢報表用）</h3><div class="hint" style="margin-bottom:8px">這裡填的會優先使用；空白的會用「各保單保障明細」加總，沒有的再用上方 8 大保障估算（灰字）。匯入「保障總覽」頁會自動填入。</div>
  <form id="covdForm">${COVD.map(g=>`<div class="sec" style="margin:8px 0 4px">${g[0]}</div><div class="form">${g[1].map(i=>`<label>${i[1]}<input class="inp" name="${i[0]}" value="${esc((c.covDetail||{})[i[0]]||"")}" placeholder="${esc(au[i[0]]||"")}"></label>`).join("")}</div>`).join("")}
  <div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn p" type="submit">儲存詳細保障</button></div></form>`}
