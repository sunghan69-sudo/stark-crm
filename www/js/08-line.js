/* 史塔克CRM｜LINE 對話整理：上傳 LINE 匯出的聊天紀錄（.txt），交給 Gemini 整理成摘要、待辦、追蹤日，
   存進對應客戶的「聯絡紀錄」並更新上次聯絡／下次追蹤。原始對話只在這台裝置解析，不存進系統。
   本檔只放宣告；事件綁定由 09-boot.js 呼叫 lcBind()。 */
"use strict";
let LC={files:[],days:30,busy:false};

/* ---------- 解析 LINE 匯出檔（電腦版、Android、iPhone，中英文） ---------- */
function lcParse(text,fname){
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
      const parts=m[5].split("\t");let who="",body="";if(parts.length>=2){who=parts[0].trim();body=parts.slice(1).join(" ")}else{body=parts[0]}
      body=body.replace(/^"|"$/g,"");msgs.push({d:date,t:String(hh).padStart(2,"0")+":"+m[3],who,body});continue}
    if(msgs.length)msgs[msgs.length-1].body+="\n"+ln.replace(/"$/,"")}
  const senders={};msgs.forEach(x=>{if(x.who)senders[x.who]=(senders[x.who]||0)+1});
  return {title:title.trim(),group,msgs,senders}}

/* 猜「我」是誰：設定裡的業務員姓名 → 上次選過的 → 不是對話名稱的那個人 */
function lcGuessMe(chats){const all={};chats.forEach(c=>Object.keys(c.senders).forEach(n=>all[n]=(all[n]||0)+c.senders[n]));
  const names=Object.keys(all);const ag=String((S.profile&&S.profile.agent)||"").trim();const last=lsGet("stark-lc-me")||"";
  if(last&&names.includes(last))return last;
  if(ag){const f=names.find(n=>n===ag||n.includes(ag)||ag.includes(n));if(f)return f}
  const notTitle=names.filter(n=>!chats.some(c=>c.title===n));
  const pool=notTitle.length?notTitle:names;
  if(chats.length>1){const both=pool.filter(n=>chats.filter(c=>c.senders[n]).length===chats.length);if(both.length)return both[0]}
  return pool.sort((a,b)=>all[b]-all[a])[0]||""}

function lcNorm(s){return String(s||"").replace(/[\s​　·・．.\-_~～()（）\[\]【】|｜]/g,"").replace(/[\u{1F000}-\u{1FFFF}☀-➿]/gu,"").toLowerCase()}
function lcMatch(title){const t=lcNorm(title);if(!t)return "";const cs=S.clients||[];
  let c=cs.find(x=>lcNorm(x.name)===t)||cs.find(x=>x.line&&lcNorm(x.line)===t);if(c)return c.id;
  const hits=cs.filter(x=>{const n=lcNorm(x.name);return n.length>=2&&(t.includes(n)||n.includes(t))});
  return hits.length===1?hits[0].id:""}

function lcSlice(ch){const days=+LC.days||0;let ms=ch.msgs;
  if(days>0&&ms.length){const last=pd(ms[ms.length-1].d)||today();const from=new Date(last);from.setDate(from.getDate()-days+1);const f=ds(from);ms=ms.filter(x=>x.d>=f)}
  let txt="",cut=false;const out=[];for(let i=ms.length-1;i>=0;i--){const x=ms[i];const l=`${x.d} ${x.t} ${x.who===ch.me?"【我】":x.who||"（系統）"}：${x.body}`;
    if(txt.length+l.length>120000){cut=true;break}txt=l+"\n"+txt;out.unshift(x)}
  return {ms:out,txt,cut}}

const LC_PROMPT=`你是台灣保險業務員的助理。下面是業務員（標示【我】）跟一位客戶或一個群組的 LINE 對話。請整理成業務員明天一早要看的重點，只回傳一個 JSON 物件：
{"summary":"2～4 句話，這段期間聊了什麼、目前進度","needs":["客戶的需求、擔心、家庭或工作變化（沒有就空陣列）"],"insurance":["提到的保單、商品、理賠、保費、健檢等保險相關事項"],"pending":[{"task":"還沒完成的事，一句話","owner":"我 或 客戶","due":"YYYY-MM-DD（對話有提到日期才填，否則空字串）"}],"unanswered":"客戶最後問了但【我】還沒回的事；都回了就空字串","nextFollow":"建議下次聯絡日 YYYY-MM-DD（依對話約定；沒有約定就空字串）","followNote":"下次聯絡要做什麼，15 字內","tags":["最多 3 個短標籤，例如 想加保、理賠中、轉介紹"]}
規則：
1. 只根據對話內容，不要猜測或補充對話沒有的資訊；日期以對話中的日期為準換算。
2. 身分證字號、帳號、卡號、密碼等敏感資料不要寫進任何欄位。
3. 貼圖、照片、通話紀錄只當作有互動，不用描述。
4. 用繁體中文。`;

async function lcAnalyze(ch){
  if(!(window.StarkAI&&typeof getCfg==="function"&&getCfg()))throw new Error("Gemini 尚未設定（Firebase AI Logic）");
  const sl=lcSlice(ch);if(!sl.ms.length)throw new Error("這段期間沒有對話");
  let models=["gemini-flash-latest","gemini-3.6-flash","gemini-3.5-flash","gemini-2.5-flash"];const custom=lsGet("stark-ai-model")||"";if(custom)models=[custom].concat(models);
  const head=`對話名稱：${ch.title}${ch.group?"（群組）":""}\n今天：${ds(today())}\n對話期間：${sl.ms[0].d} ～ ${sl.ms[sl.ms.length-1].d}${sl.cut?"（太長，只取最近的部分）":""}\n\n`;
  const r=await window.StarkAI.extract(getCfg(),models,LC_PROMPT+"\n\n"+head+sl.txt,[]);
  const t=r.text.trim().replace(/^```(json)?/,"").replace(/```$/,"");const j=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1));
  const last=sl.ms[sl.ms.length-1];const lastOther=[...sl.ms].reverse().find(x=>x.who&&x.who!==ch.me);
  return {summary:String(j.summary||""),needs:[].concat(j.needs||[]).map(String),insurance:[].concat(j.insurance||[]).map(String),
    pending:[].concat(j.pending||[]).filter(p=>p&&p.task).map(p=>({task:String(p.task),owner:/客戶/.test(p.owner)?"客戶":"我",due:/^\d{4}-\d{2}-\d{2}$/.test(p.due||"")?p.due:""})),
    unanswered:String(j.unanswered||""),waiting:!!(last&&last.who&&last.who!==ch.me),
    nextFollow:/^\d{4}-\d{2}-\d{2}$/.test(j.nextFollow||"")?j.nextFollow:"",followNote:String(j.followNote||"").slice(0,40),tags:[].concat(j.tags||[]).map(String).slice(0,3),
    from:sl.ms[0].d,to:last.d,lastAt:last.d+" "+last.t,lastWho:last.who===ch.me?"我":(last.who||""),lastBody:String(last.body||"").slice(0,60),lastOtherAt:lastOther?lastOther.d+" "+lastOther.t:"",n:sl.ms.length,model:r.model}}

/* ---------- 畫面 ---------- */
function lcFileCard(f,i){const ch=f.ch,r=f.res;const sl=ch?lcSlice(ch):null;
  const opts=`<option value="">（不存進客戶）</option><option value="__new"${f.cid==="__new"?" selected":""}>＋ 新增客戶「${esc(ch.title)}」</option>`+(S.clients||[]).slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),"zh-Hant")).map(c=>`<option value="${c.id}"${f.cid===c.id?" selected":""}>${esc(c.name)}</option>`).join("");
  let body="";
  if(f.err)body=`<div class="banner err" style="margin-top:10px">${esc(f.err)}</div>`;
  if(f.busy)body=`<div class="banner" style="margin-top:10px">🔍 Gemini 整理中，約 10～30 秒…</div>`;
  if(r){const li=a=>a.length?`<ul style="margin:4px 0 0 18px;padding:0">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:`<span class="hint">無</span>`;
    body=`<div style="margin-top:12px;display:grid;gap:10px">
      ${r.waiting||r.unanswered?`<div class="banner" style="background:#fff4e5;border-color:#f7d9a8;color:#8a4b00">⏳ ${r.unanswered?esc("還沒回："+r.unanswered):"最後一則是對方傳的（"+esc(r.lastAt)+"），還沒回覆"}</div>`:""}
      <div><b>重點</b><div style="margin-top:4px;line-height:1.7">${esc(r.summary)}</div></div>
      <div><b>客戶需求／狀況</b>${li(r.needs)}</div>
      <div><b>保險相關</b>${li(r.insurance)}</div>
      <div><b>待辦</b>${r.pending.length?`<ul style="margin:4px 0 0 18px;padding:0">${r.pending.map(p=>`<li>${p.owner==="客戶"?"〔等客戶〕":"〔我〕"}${esc(p.task)}${p.due?` <span class="hint">（${esc(p.due)}）</span>`:""}</li>`).join("")}</ul>`:`<span class="hint">無</span>`}</div>
      ${r.tags.length?`<div class="chips" style="margin:0">${r.tags.map(t=>`<span class="btn sm" style="cursor:default">#${esc(t)}</span>`).join("")}</div>`:""}
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:end">
        <label style="display:grid;gap:4px;font-size:13px">存到客戶<select class="inp" data-lcsel="${i}">${opts}</select></label>
        <label style="display:grid;gap:4px;font-size:13px">下次追蹤<input class="inp" type="date" data-lcnf="${i}" value="${esc(f.nf!=null?f.nf:r.nextFollow)}"></label>
        <label style="display:grid;gap:4px;font-size:13px;flex:1;min-width:160px">追蹤事項<input class="inp" data-lcfn="${i}" value="${esc(f.fn!=null?f.fn:r.followNote)}"></label>
        <button class="btn p" data-act="lcSave" data-i="${i}"${f.saved?" disabled":""}>${f.saved?"✓ 已存入":"存入客戶"}</button>
      </div></div>`}
  return `<div class="card" style="margin-bottom:12px">
    <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div><b style="font-size:16px">💬 ${esc(ch.title||f.name)}</b>${ch.group?` <span class="hint">群組</span>`:""}
        <div class="hint" style="margin:2px 0 0">${sl&&sl.ms.length?`${esc(sl.ms[0].d)} ～ ${esc(sl.ms[sl.ms.length-1].d)}・${sl.ms.length} 則${sl.cut?"（太長，只取最近的部分）":""}`:"這段期間沒有對話"}・${esc(f.name)}</div></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;align-items:end"><label style="display:grid;gap:2px;font-size:12px">我是<select class="inp" data-lcme="${i}" style="padding:5px 8px">${Object.keys(ch.senders).map(n=>`<option${n===ch.me?" selected":""}>${esc(n)}</option>`).join("")}</select></label>${!r&&!f.busy?`<label style="display:grid;gap:2px;font-size:12px">客戶<select class="inp" data-lcsel="${i}" style="padding:5px 8px">${opts}</select></label>`:""}
        <button class="btn${r?"":" a"} sm" data-act="lcRun" data-i="${i}"${f.busy||!(sl&&sl.ms.length)?" disabled":""}>${r?"重新整理":"✨ 整理"}</button>
        <button class="btn ghost sm" data-act="lcDrop" data-i="${i}" title="移除">✕</button></div>
    </div>${body}</div>`}

function lcRecent(){const list=(S.clients||[]).filter(c=>c.lineDigest&&c.lineDigest.to).sort((a,b)=>String(b.lineDigest.lastAt||"").localeCompare(String(a.lineDigest.lastAt||"")));
  if(!list.length)return "";
  const w=list.filter(c=>c.lineDigest.waiting||c.lineDigest.unanswered||(c.lineDigest.pending||[]).some(p=>p.owner==="我"));
  return `<h2 style="font-size:17px;margin:22px 0 10px">最近整理過的 LINE 對話</h2>
  ${w.length?`<div class="hint" style="margin:-4px 0 10px">⏳ 有 ${w.length} 位還有沒回的訊息或待辦</div>`:""}
  <div style="display:grid;gap:8px">${list.slice(0,30).map(c=>{const d=c.lineDigest;const mine=(d.pending||[]).filter(p=>p.owner==="我");
    return `<div class="card" style="padding:12px 14px;cursor:pointer" data-act="lcOpen" data-cid="${c.id}">
      <div class="row" style="justify-content:space-between;gap:8px"><b>${esc(c.name)}</b><span class="hint" style="margin:0">最後訊息 ${esc(d.lastAt||d.to)}</span></div>
      ${d.waiting||d.unanswered?`<div style="color:#8a4b00;font-size:13px;margin-top:4px">⏳ ${esc(d.unanswered||"對方最後傳了訊息，還沒回")}</div>`:""}
      <div style="font-size:14px;margin-top:4px;line-height:1.6">${esc(d.summary)}</div>
      ${mine.length?`<div class="hint" style="margin:4px 0 0">我的待辦：${mine.map(p=>esc(p.task)+(p.due?"（"+esc(p.due)+"）":"")).join("；")}</div>`:""}
    </div>`}).join("")}</div>`}

function vLine(){const has=LC.files.length;
  return `<div class="top"><h1>LINE 對話整理</h1></div>
  <div class="card">
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">
      <label class="btn p" style="cursor:pointer">📂 選擇 LINE 聊天紀錄（.txt，可多選）<input type="file" id="lcFile" accept=".txt,text/plain" multiple style="display:none"></label>
      <label style="display:flex;gap:6px;align-items:center;font-size:14px">整理範圍<select class="inp" id="lcDays" style="padding:6px 8px">${[[7,"最近 7 天"],[30,"最近 30 天"],[90,"最近 90 天"],[0,"全部"]].map(([v,n])=>`<option value="${v}"${+LC.days===v?" selected":""}>${n}</option>`).join("")}</select></label>
      ${has?`<button class="btn a" data-act="lcRunAll"${LC.busy?" disabled":""}>✨ 全部整理</button><button class="btn ghost" data-act="lcClear">清空</button>`:""}
    </div>
    <details style="margin-top:12px"><summary class="hint" style="cursor:pointer;margin:0">怎麼匯出 LINE 聊天紀錄？</summary>
      <div style="font-size:14px;line-height:1.8;margin-top:6px">
        <b>電腦版 LINE：</b>打開聊天室 → 右上角「≡」→「儲存聊天」→ 存成 .txt<br>
        <b>手機 LINE：</b>打開聊天室 → 右上角「≡」→「設定」→「傳送聊天記錄」→ 存到檔案或傳到自己的信箱，再到這裡選取<br>
        一位客戶一個檔案；可以一次選很多個。</div></details>
    <div class="hint" style="margin:10px 0 0">🔒 聊天紀錄只在這台裝置讀取，送給 Gemini 整理後只保存摘要和待辦，<b>原始對話不會存進系統</b>。</div>
  </div>
  <div style="margin-top:14px">${LC.files.map(lcFileCard).join("")}</div>
  ${lcRecent()}`}

/* ---------- 動作 ---------- */
async function lcLoadFiles(fl){const arr=[...fl];if(!arr.length)return;let bad=0;
  for(const f of arr){try{const txt=await f.text();const ch=lcParse(txt,f.name);if(!ch.msgs.length){bad++;continue}
    if(LC.files.some(x=>x.name===f.name&&x.ch.msgs.length===ch.msgs.length))continue;
    ch.me=lcGuessMe([ch]);LC.files.push({name:f.name,ch,cid:lcMatch(ch.title),res:null})}catch(e){bad++}}
  if(bad)toast(bad+" 個檔案看不懂，請確認是 LINE 匯出的 .txt");render()}
async function lcRun(i){const f=LC.files[i];if(!f||f.busy)return;f.busy=true;f.err="";render();
  try{f.res=await lcAnalyze(f.ch);f.nf=null;f.fn=null;f.saved=false}catch(e){f.err=typeof scanErr==="function"?scanErr(e):String(e&&e.message||e)}
  f.busy=false;render()}
async function lcRunAll(){if(LC.busy)return;LC.busy=true;render();
  for(let i=0;i<LC.files.length;i++){if(!LC.files[i].res)await lcRun(i)}
  LC.busy=false;render();toast("整理完成")}
async function lcSave(i){const f=LC.files[i],r=f&&f.res;if(!r)return;
  const nf=f.nf!=null?f.nf:r.nextFollow,fn=f.fn!=null?f.fn:r.followNote;
  if(!f.cid){toast("請先選擇要存到哪位客戶");return}
  let c;if(f.cid==="__new"){c={id:uid(),type:"client",name:f.ch.title,stage:"潛在",source:"LINE",tags:[],policies:[],logs:[],services:[]}}else{c=clone(cById(f.cid)||{});if(!c.id){toast("找不到這位客戶");return}}
  const lines=[`【LINE 整理 ${r.from}～${r.to}】${r.summary}`];
  if(r.needs.length)lines.push("需求："+r.needs.join("；"));
  if(r.insurance.length)lines.push("保險："+r.insurance.join("；"));
  if(r.pending.length)lines.push("待辦："+r.pending.map(p=>(p.owner==="客戶"?"〔等客戶〕":"")+p.task+(p.due?"（"+p.due+"）":"")).join("；"));
  if(r.unanswered)lines.push("還沒回："+r.unanswered);
  c.logs=(c.logs||[]).filter(l=>!(l.lcKey&&l.lcKey===f.ch.title+"|"+r.from+"|"+r.to));
  c.logs.push({id:"l"+uid(),date:r.to,time:"",type:"LINE",content:lines.join("\n"),lcKey:f.ch.title+"|"+r.from+"|"+r.to});
  if(!c.lastContact||r.to>c.lastContact)c.lastContact=r.to;
  if(nf){c.nextFollow=nf;c.followNote=fn||c.followNote||""}
  c.tags=[...new Set([...(c.tags||[]),...r.tags])];
  c.lineDigest={at:Date.now(),title:f.ch.title,from:r.from,to:r.to,lastAt:r.lastAt,summary:r.summary,pending:r.pending,unanswered:r.unanswered,waiting:r.waiting};
  try{await saveClient(c);f.cid=c.id;f.saved=true;toast("已存入「"+c.name+"」的聯絡紀錄")}catch(e){toast("儲存失敗："+String(e&&e.message||e).slice(0,80))}
  render()}

function lcBind(){
  document.addEventListener("change",e=>{const t=e.target;
    if(t.id==="lcFile"&&t.files){lcLoadFiles(t.files);t.value="";return}
    if(t.id==="lcDays"){LC.days=+t.value;render();return}
    if(t.dataset&&t.dataset.lcme!=null){const f=LC.files[+t.dataset.lcme];if(f){f.ch.me=t.value;lsSet("stark-lc-me",t.value);f.res=null;f.saved=false;render()}return}
    if(t.dataset&&t.dataset.lcsel!=null){const f=LC.files[+t.dataset.lcsel];if(f){f.cid=t.value;f.saved=false}return}
    if(t.dataset&&t.dataset.lcnf!=null){const f=LC.files[+t.dataset.lcnf];if(f)f.nf=t.value;return}});
  document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.lcfn!=null){const f=LC.files[+t.dataset.lcfn];if(f)f.fn=t.value}});
  document.addEventListener("click",e=>{const el=e.target.closest("[data-act]");if(!el||!/^lc/.test(el.dataset.act))return;const a=el.dataset.act,i=+el.dataset.i;
    if(a==="lcRun")lcRun(i);else if(a==="lcRunAll")lcRunAll();else if(a==="lcSave")lcSave(i);
    else if(a==="lcDrop"||a==="lcClear"){if(LC.busy||LC.files.some(f=>f.busy)){toast("整理中，請等完成再移除");return}if(a==="lcDrop")LC.files.splice(i,1);else LC.files=[];render()}
    else if(a==="lcOpen")openClient(el.dataset.cid,"log")});
}
