/* 史塔克CRM｜保單健檢報表、逐年推估（費率表）、報表封面
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";

/* ========== 保單健檢報表 ========== */
function stripCode(n){return String(n||"").replace(/\s*[（(][A-Z0-9_]{1,6}[)）]\s*$/,"")}
function companyLabel(n){n=(n||"").trim();return n?n.replace(/(人壽|產險|保險).*$/,"")+"保單":"保單"}
/* 區間金額（例 1,000元~2,000元）在 ~ 後可換行，避免窄格被截成「…」 */
function rvHtml(v){v=String(v);return v.includes("~")?`<span class="rv rrg">${v.split("~").map(esc).join("~<wbr>")}</span>`:`<span class="rv">${esc(v)}</span>`}
function moneyCur(n,usd){return n||n===0?fmt(n)+(usd?"美元":""):""}
function monthPlan(items){const m=Array(12).fill(0);const t=today();
  items.filter(active).forEach(p=>{const f=fq(p);const st=pd(p.start);if(!f||!st||!num(p.premium))return;const end=paidUpDate(p);if(end&&end<t)return;
    for(let i=0;i<12;i++){if(((i-st.getMonth())%f+12)%f===0)m[i]+=num(p.premium)}});return m}
function rptFoot(no){const p=S.profile;return `<div class="rf"><div class="rdis">本報告由 STARK 系統依客戶提供之各保險公司保單資料整理，非保險公司官方文件，僅供保障規劃參考；實際給付、費率與權益請以各保險公司保單條款及契約內容為準。外幣保單以原幣別列示。</div>
  <div class="rfb"><span class="rno">${no}</span><span class="rbrand"><span class="rlogo">STARK</span><span>顧問 ${esc(p.agent||"")}<br><b>${esc(p.phone||"")}</b></span></span></div></div>`}
function rptHead(title,sub){return `<div class="rh"><span class="ric"></span><span class="rt">${title}</span>${sub?`<span class="rsub">${sub}</span>`:""}<span class="rbox">STARK 家庭保單健檢報告　第 <b class="pgn"></b> 頁/共 <b class="pgt"></b> 頁</span></div>`}
function buildReport(members,opt){opt=opt||{};const SEC=opt.sec||[1,2,4];
  const no="S"+ds(today()).replace(/-/g,"")+String(new Date().getHours()).padStart(2,"0")+String(new Date().getMinutes()).padStart(2,"0");
  const sections=[];
  // 1. 契約內容一覽表
  const allPs=[];members.forEach(c=>(c.policies||[]).forEach(p=>allPs.push(p)));
  const blocks=[];if(SEC.includes(1)){
  byCompany(allPs).forEach(({co})=>{let first=true;
    members.forEach(c=>{const mine=(c.policies||[]).filter(p=>polCo(p)===co);if(!mine.length)return;
      blocks.push(`${first?`<div class="rco">${coBadge(co,30)}<span class="cnm">${esc(co)}</span></div>`:""}<div class="insh"><b>被保險人: ${esc(c.name)}</b>${c.gender?`<span>${c.gender==="女"?"小姐":"先生"}</span>`:""}${c.birthday?`<span>🎂 ${esc(rocBirth(c.birthday))}</span>`:""}<span class="insco">${coBadge(co,16)} ${esc(co)}</span></div>`);first=false;
      policyGroups(mine).forEach(g=>blocks.push(sheetHtml(c,g.items,{report:true})));
    })});
  sections.push({title:"契約內容一覽表-完整版",blocks:blocks.length?blocks:['<div class="empty">尚無保單資料</div>']});}
  // 2. 保障總覽（分類卡片版：每位被保險人一頁）
  if(SEC.includes(2))members.forEach(c=>{const fn=[];
    const cell=(key,label)=>{const p=covParts(c,key);const nt=noteHtml(p);return p.num?esc(p.num):nt};
    const ICON={"疾病醫療":"🩺","意外醫療":"🚑","手術醫療":"🏥","實支實付":"🧾","重疾給付":"❤️‍🩹","癌症醫療":"🎗️","長照給付":"🧑‍🦽","失能給付":"🦯","生存給付":"🌱","身故給付":"🕊️","其他保障":"🛡️"};
    const card=gn=>{const g=COVD.find(x=>x[0]===gn);if(!g)return null;const sparse=gn==="其他保障";
      const rows=g[1].map(it=>({l:it[1],v:cell(it[0],it[1])})).filter(r=>!sparse||r.v);if(!rows.length)return null;
      return {n:rows.length+1.6,html:`<div class="ovc"><div class="ovh"><span class="ovi">${ICON[gn]||"◆"}</span>${gn}</div>${rows.map(r=>`<div class="ovr"><span class="ovl">${esc(r.l)}</span><span class="ovv">${r.v||'<em>--------</em>'}</span></div>`).join("")}</div>`}};
    const hon=c.gender==="女"?"小姐":(c.gender?"先生":"");const a0=age(c.birthday);
    const person={n:6,html:`<div class="ovp"><div class="ovp-av">${esc((c.name||"?").slice(-2))}</div><div class="ovp-nm">${esc(c.name||"")}<small>${hon}</small></div>${c.birthday?`<div class="ovp-bd">🎂 ${esc(rocBirth(c.birthday))}${a0!==""?`｜${a0} 歲`:""}</div>`:""}<div class="ovp-st">有效保單 ${policyGroups((c.policies||[]).filter(active)).length} 張</div></div>`};
    const L=[["疾病醫療","手術醫療","實支實付"],["意外醫療",person,"長照給付","失能給付","生存給付"],["重疾給付","癌症醫療","身故給付"]];
    const cols=L.map(col=>col.map(x=>typeof x==="string"?card(x):x).filter(Boolean));
    const other=card("其他保障");if(other){const h=cols.map(cl=>cl.reduce((a,x)=>a+x.n,0));cols[h.indexOf(Math.min(...h))].push(other)}
    const blocks=[`<div class="ovg">${cols.map(cl=>`<div class="ovcol">${cl.map(x=>x.html).join("")}</div>`).join("")}</div>`];
    sections.push({title:`${esc(c.name)} 的當年度保障總覽`,sub:"",blocks})});
  if(SEC.includes(2)){for(let i=0;i<members.length;i+=5){const cs=members.slice(i,i+5);
    const cell=(c,key)=>{if(!c)return"";const p=covParts(c,key);const nt=noteHtml(p);return p.num?rvHtml(p.num):nt};
    const th=`<thead><tr><th colspan="2" class="rins">被保險人</th>${cs.map(c=>`<th class="rname">${c?esc(c.name):""}</th>`).join("")}</tr></thead>`;
    covdTables(`<colgroup><col style="width:40px"><col style="width:${cs.length>2?150:200}px"><col span="${cs.length}"></colgroup>`,th,cell,cs,"",true,[0,1]).forEach(t=>sections.push({title:"當年度保障總覽-完整版",sub:"",blocks:[String(t)]}))}}
  // 3. 當年度保障明細-完整版／其他保障明細-完整版（比照國泰：每頁 5 張保單）
  if(SEC.includes(3)){const main=[],other=[];
    const head=(us,withName)=>{const m=u=>u?(u.g.items.find(x=>!x.rider)||u.g.items[0]):null;const R=(lab,f,cls)=>`<tr class="${cls||""}"><th colspan="2" class="rhl">${lab}</th>${us.map(u=>`<td class="rhv">${u?f(u,m(u)):""}</td>`).join("")}</tr>`;
      return `<thead>${withName?R("被保險人",u=>esc(u.c.name)):""}${R("保險公司",(u)=>`<span class="con sm">${coBadge(u.co,14)}<span class="cnm">${esc(u.co)}</span></span>`,"rhco")}${R("保單號碼",u=>esc(u.g.no||""))}${R("主約險種",(u,x)=>esc(stripCode(x.product||"")),"rhprod")}${R("繳費年期",(u,x)=>num(x.payYears)?String(num(x.payYears)).padStart(2,"0")+"年":"--")}${R("保額",(u,x)=>esc(sumLabel(x)))}${R("投保日期",(u,x)=>esc(rocDate(x.start)))}</thead>`};
    const CG=`<colgroup><col style="width:40px"><col style="width:150px"><col span="5"></colgroup>`;
    members.forEach(c=>{const units=[];byCompany(c.policies||[]).forEach(({co,items})=>policyGroups(items).forEach(g=>{if(g.items.some(active))units.push({c,co,g})}));
      for(let i=0;i<Math.max(units.length,1);i+=5){const us=units.slice(i,i+5);while(us.length<5)us.push(null);
        const cell=(u,key)=>{if(!u)return"";const p=covPartsPs(u.g.items,key,u.c);const nt=noteHtml(p);return p.num?rvHtml(p.num):nt};
        covdTables(CG,head(us,false),cell,us," rpol",true,[0,1]).forEach(t=>main.push({title:`${esc(c.name)} 的當年度保障明細-完整版`,blocks:[String(t)]}));
        covdTables(CG,head(us,true),cell,us," rpol",true,[2]).forEach(t=>other.push({title:"其他保障明細-完整版",blocks:[String(t)]}))}});
    main.concat(other).forEach(x=>sections.push({title:x.title,sub:"",blocks:x.blocks}))}
  // 4. 逐月保費一覽表
  if(SEC.includes(4)){
  const gs=[];members.forEach(c=>policyGroups(c.policies||[]).forEach(g=>{if(g.items.some(active))gs.push({c,g})}));
  const coOrder=byCompany(allPs).map(x=>x.co);const coOf=g=>polCo(g.items.find(x=>!x.rider)||g.items[0]);gs.sort((a,b)=>coOrder.indexOf(coOf(a.g))-coOrder.indexOf(coOf(b.g)));
  const tw={list:0,ann:0,m:Array(12).fill(0)},us={list:0,ann:0,m:Array(12).fill(0)};
  const colHtml=gs.map(({c,g})=>{const main=g.items.find(x=>!x.rider)||g.items[0];const usd=isUSD(main);const m=monthPlan(g.items);
    const ann=g.items.filter(active).reduce((a,p)=>a+annualRaw(p),0);const lst=g.items.filter(active).reduce((a,p)=>a+(num(p.listPremium)?num(p.listPremium)*(fq(p)?12/fq(p):1):0),0);
    const T=usd?us:tw;T.ann+=ann;T.list+=lst;m.forEach((v,i)=>T.m[i]+=v);
    return {name:c.name,co:polCo(main),no:g.no,prod:stripCode(main.product),py:num(main.payYears)?String(num(main.payYears)).padStart(2,"0")+"年":(fq(main)===0?"--":""),sum:sumLabel(main),start:rocDate(main.start),fr:"主約："+(FREQ[fq(main)]||""),holder:main.holder||c.name,list:lst?moneyCur(lst,usd):"",ann:ann?moneyCur(ann,usd):"",pay:main.payMethod||"",m:m.map(v=>v?moneyCur(v,usd):""),usd}});
  const ROWS=[["保險公司","co"],["保單號碼","no"],["主約險種","prod"],["繳費年期","py"],["保額","sum"],["投保日期","start"],["繳別","fr"],["要保人","holder"],["表定保費","list"],["年繳保費","ann"],["繳費資訊","pay"]];
  const mtbl=(cs,totals)=>`<table class="rmon"><colgroup><col style="width:70px"><col span="6"></colgroup><thead><tr><th></th>${cs.map(x=>`<th class="rname">${x?esc(x.name):""}</th>`).join("")}</tr></thead><tbody>
    ${ROWS.map(r=>`<tr class="${r[1]==="prod"?"rprod":""}"><th>${r[0]}</th>${cs.map(x=>`<td>${x?(r[1]==="co"&&x.co?`<span class="con sm">${coBadge(x.co,16)}<span class="cnm">${esc(x.co)}</span></span>`:esc(x[r[1]])):""}</td>`).join("")}</tr>`).join("")}
    <tr class="rmh"><td colspan="7">💰 逐月保費</td></tr>
    ${Array.from({length:12},(_,i)=>`<tr class="rmr"><th><span class="cal">${i+1} 月</span></th>${cs.map(x=>`<td>${x?esc(x.m[i]):""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const all=colHtml.slice();
  for(let i=0;i<Math.max(all.length,1);i+=6){const cs=all.slice(i,i+6);while(cs.length<6)cs.push(null);sections.push({title:"逐月保費一覽表",blocks:[mtbl(cs)]})}
  const tot=[{name:"合計(僅台幣保單)",co:"",no:"",prod:"",py:"",sum:"",start:"",fr:"",holder:"",list:tw.list?fmt(tw.list):"",ann:fmt(tw.ann),pay:"",m:tw.m.map(v=>v?fmt(v):"")}];
  if(us.ann)tot.push({name:"合計(美元保單)",co:"",no:"",prod:"",py:"",sum:"",start:"",fr:"",holder:"",list:us.list?fmt(us.list)+"美元":"",ann:fmt(us.ann)+"美元",pay:"",m:us.m.map(v=>v?fmt(v)+"美元":"")});
  while(tot.length<6)tot.push(null);sections.push({title:"逐月保費一覽表",sub:"合計",blocks:[mtbl(tot)]});}
  // 5. 年金給付明細
  if(SEC.includes(5)){const rows=annuitySchedule(members);const blocks=[];
    if(!rows.length)blocks.push(`<div class="empty" style="padding:40px 20px"><b>目前沒有可列出的年金／生存金</b>在「商品庫」編輯商品，於「💰 年金／生存金排程」設定每幾年可領、從第幾年起，報表就會依年份列出。</div>`);
    else{const byY={};rows.forEach(r=>{(byY[r.year]=byY[r.year]||[]).push(r)});const ys=Object.keys(byY).map(Number).sort((a,b)=>a-b);
      const sumBy=rs=>{const tw=rs.filter(r=>!r.usd).reduce((a,r)=>a+r.amt,0),us=rs.filter(r=>r.usd).reduce((a,r)=>a+r.amt,0);return [tw?fmt(cu(tw))+"元":"",us?fmt(cu(us))+"美元":""].filter(Boolean).join("＋")};
      blocks.push(`<div class="rann-sum">總計可領 <b>${rows.length}</b> 筆，合計 <b>${esc(sumBy(rows))}</b>（${ys[0]}～${ys[ys.length-1]} 年）</div>`);
      const PER=20;let chunk=[];const flush=()=>{if(!chunk.length)return;blocks.push(`<table class="rann"><colgroup><col style="width:92px"><col style="width:64px"><col style="width:58px"><col style="width:70px"><col><col style="width:120px"></colgroup><thead><tr><th>年度</th><th>保單年度</th><th>年齡</th><th>被保險人</th><th>商品／項目</th><th>金額</th></tr></thead><tbody>${chunk.join("")}</tbody></table>`);chunk=[]};
      ys.forEach(y=>{const rs=byY[y];rs.forEach((r,i)=>chunk.push(`<tr${i===0?' class="ry"':""}>${i===0?`<td rowspan="${rs.length}" class="ryr"><b>${y}</b><small>民國 ${y-1911}</small></td>`:""}<td>第 ${r.py} 年</td><td>${r.age!=null?r.age+" 歲":""}</td><td>${esc(r.c.name)}</td><td>${coBadge(polCo(r.p),14)} ${esc(stripCode(r.p.product||""))}<small>${esc(r.label)}</small></td><td class="ramt">${fmt(cu(r.amt))}${r.usd?" 美元":" 元"}</td></tr>`));
        if(rs.length>1)chunk.push(`<tr class="rysum"><td colspan="5">${y} 年小計</td><td class="ramt">${esc(sumBy(rs))}</td></tr>`);
        if(chunk.length>=PER)flush()});flush()}
    sections.push({title:"年金給付明細",sub:"",blocks})}
  if(SEC.includes(6))yearlyPremSec(members,sections);
  if(SEC.includes(7))deathSec(members,sections);
  if(SEC.includes(8))medPeriodSec(members,sections);
  return {no,sections};
}
/* ========== 逐年／期間推估（比照國泰健檢） ========== */
function ageAtD(c,d){const b=pd(c&&c.birthday);if(!b||!d)return null;let a=d.getFullYear()-b.getFullYear();if(d<new Date(d.getFullYear(),b.getMonth(),b.getDate()))a--;return a}
function startAge(c,p){return ageAtD(c,pd(p.start))}
/* 保障到幾歲：手填優先；終身→110；一年一續附約→75；定期／年期型→投保年齡＋年期；其餘→110 */
function inForce(p){return !p.status||p.status==="有效"||p.status==="繳清"}
function isTerm(p){const n=String(p.product||"");return !/終身/.test(n)&&(/定期|年期|\d+年/.test(n.replace(/繳費/g,""))||!!p.rider)&&num(p.payYears)>1}
function ageY(c,Y){const b=pd(c&&c.birthday);return b?Y-b.getFullYear():null}
/* 保障到幾歲：手填優先；名稱寫「至/到XX歲」「XX歲滿期」；終身→110；一年一續附約→75；定期／年期型→投保年齡＋年期（缺生日回 null＝投保後 N 年）；其餘→110 */
function cathayPeriod(c,p){const no=String(p.policyNo||"").trim().toUpperCase();const mp=c&&c.medPeriods&&c.medPeriods[no];if(!mp)return null;const nn=t=>String(t||"").replace(/[\s()（）\-－]/g,"");const n=nn(stripCode(p.product||""));if(!n)return null;const k=Object.keys(mp).find(k=>k===n||k.startsWith(n)||n.startsWith(k));return k?mp[k]:null}
function covEndAge(c,p){if(num(p.coverTo))return num(p.coverTo);const cp=cathayPeriod(c,p);if(cp)return cp[1];const n=String(p.product||"");const m=n.match(/(?:至|到)\s*(\d{2,3})\s*歲|(\d{2,3})\s*歲\s*(?:滿期|屆滿|期滿)/);if(m)return +(m[1]||m[2]);
  if(/終身/.test(n))return 110;const py=num(p.payYears);if(p.rider&&py<=1&&!/豁免/.test(n)){const rt=rtOf(p);const am=rt&&parseInt(String(rt.ageMax||"").replace(/[^0-9]/g,""),10);return am>=50&&am<=110?am:75}
  if(isTerm(p)){const sa=startAge(c,p);return sa==null?null:Math.min(110,sa+py)}return 110}
function covPeriodText(c,p){const sa=startAge(c,p),ea=covEndAge(c,p);if(ea==null)return `投保後 ${num(p.payYears)} 年`;return sa!=null?`${sa}歲~${ea}歲`:`至 ${ea} 歲`}
function covEndAuto(c,p){const t=p.coverTo;p.coverTo="";const v=covEndAge(c,p);p.coverTo=t;return v}
/* 某一保單項目在西元年 Y 的應繳年繳保費（以保單年度估算；一年一續附約以現行保費續繳至保障屆滿） */
/* ===== 費率表：一年一續醫療附約依保險年齡調整保費 =====
   商品庫 rateTable：{unit,ageMax,tables:[{plan,variant,rows:[{a0,a1,m,f}]}],noClaim:{years:3,ratio:0.5},source,verified}
   推估方式：以客戶現在的下期保費為基準，乘上「目標年度費率 ÷ 現在費率」，自動吸收繳別係數、折扣等差異。 */
function insAgeAt(c,d){const b=pd(c&&c.birthday);if(!b||!d)return null;let m=(d.getFullYear()-b.getFullYear())*12+(d.getMonth()-b.getMonth());if(d.getDate()<b.getDate())m--;if(m<0)return 0;const y=Math.floor(m/12),r=m-y*12;return y+(r>6||(r===6&&d.getDate()!==b.getDate())?1:0)}
function annivIn(p,Y){const st=pd(p.start);if(!st)return null;const md=new Date(Y,st.getMonth()+1,0).getDate();return new Date(Y,st.getMonth(),Math.min(st.getDate(),md))}
function rtOf(p){if(!p||!p.rider||num(p.payYears)>1||/豁免/.test(p.product||""))return null;const x=matchProduct(p);return x&&x.rateTable&&(x.rateTable.tables||[]).length?x.rateTable:null}
function rtTable(rt,p){const ts=rt.tables||[];if(ts.length===1)return ts[0];const nn=t=>String(t||"").toUpperCase().replace(/計[畫劃]數?別?|PLAN|\s|日額|元|,|-|_/g,"");const hay=nn(p.sumText)+" "+nn(p.product);
  const ok=ts.filter(t=>!t.variant||/年繳|^$/.test(t.variant));const pool=ok.length?ok:ts;let best=pool.find(t=>{const k=nn(t.plan);return k&&new RegExp("(^|[^0-9A-Z])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"([^0-9A-Z]|$)").test(hay)});
  if(!best){const amt=num(String(p.sumText||"").replace(/[^0-9]/g,""));if(amt)best=pool.find(t=>num(String(t.plan).replace(/[^0-9]/g,""))===amt)}return best||pool[0]}
function rtRate(c,t,a){if(a==null||!t)return null;const rows=t.rows||[];if(!rows.length)return null;let r=rows.find(x=>a>=x.a0&&a<=x.a1);if(!r&&a<rows[0].a0)r=rows[0];if(!r&&a>rows[rows.length-1].a1)r=rows[rows.length-1];if(!r)return null;return num(c&&c.gender==="女"?r.f:r.m)||num(r.m)||null}
function rtHeld(p,d){const st=pd(p.start);if(!st||!d)return 0;let y=d.getFullYear()-st.getFullYear();if(d.getMonth()<st.getMonth()||(d.getMonth()===st.getMonth()&&d.getDate()<Math.min(st.getDate(),new Date(d.getFullYear(),d.getMonth()+1,0).getDate())))y--;return y}
function rtFactor(rt,p,d){const nc=rt.noClaim;return nc&&rtHeld(p,d)>=(nc.years||3)?(nc.ratio||0.5):1}
/* 一年一續附約在西元年 Y 的年繳保費（有費率表才回數字，否則 null） */
function rtPremY(c,p,Y,ann){const rt=rtOf(p);if(!rt||!pd(c&&c.birthday))return null;const t=rtTable(rt,p);
  const now=today();const st=pd(p.start);let ref=annivIn(p,now.getFullYear());if(ref<now&&fq(p)===12)ref=annivIn(p,now.getFullYear()+1);if(ref>now&&fq(p)!==12)ref=annivIn(p,now.getFullYear()-1);if(ref<st)ref=st;
  const r0=rtRate(c,t,insAgeAt(c,ref))*rtFactor(rt,p,ref);const dY=annivIn(p,Y);const r1=rtRate(c,t,insAgeAt(c,dY))*rtFactor(rt,p,dY);if(!r0||!r1)return null;return Math.round(ann*r1/r0)}
function rtView(x){const rt=x&&x.rateTable;if(!rt||!(rt.tables||[]).length)return "";const ts=rt.tables;const t=ts.find(t=>!t.variant||/年繳/.test(t.variant))||ts[0];
  return `<details style="margin-top:14px;border:1px solid var(--line);border-radius:10px;padding:8px 12px"><summary><b>📈 費率表</b> <span class="sub">${ts.length} 組（${esc(ts.map(t=>t.plan||"不分計畫").slice(0,6).join("、"))}${ts.length>6?"…":""}）・單位 ${esc(rt.unit||"")}${rt.noClaim?`・連續 ${rt.noClaim.years} 年無理賠保費 ×${rt.noClaim.ratio}`:""}${rt.verified?"・✓ Gemini 已核對":""}</span></summary>
  <div class="sub" style="margin:6px 0">${esc(t.plan||"")} ${esc(t.variant||"")}（年繳，元）</div><div style="overflow:auto;max-height:240px"><table class="tbl"><thead><tr><th>保險年齡</th><th>男</th><th>女</th></tr></thead><tbody>${(t.rows||[]).map(r=>`<tr><td>${r.a0===r.a1?r.a0:r.a0+"～"+r.a1}</td><td>${fmt(r.m)}</td><td>${fmt(r.f)}</td></tr>`).join("")}</tbody></table></div>${rt.source?`<div class="hint">來源：${esc(rt.source)}</div>`:""}${rt.notes?`<div class="hint">${esc(rt.notes)}</div>`:""}</details>`}
function premInYear(c,p,grp,Y){if(!active(p))return 0;const st=pd(p.start);if(!st)return 0;const k=Y-st.getFullYear()+1;if(k<1)return 0;const f=fq(p);
  if(!f)return k===1?num(p.premium):0;const ann=annualRaw(p);if(!ann)return 0;const py=num(p.payYears);const n=String(p.product||"");
  if(/豁免/.test(n)&&py<=1){const main=(grp||[]).find(x=>!x.rider);const mpy=main?num(main.payYears):0;const mst=main?pd(main.start):null;if(mpy>1&&mst)return (Y-mst.getFullYear()+1)<=mpy?ann:0;return k<=20?ann:0}
  if(py>1)return k<=py?ann:0;const a=ageY(c,Y);const e=covEndAge(c,p);if(a==null||e==null)return k<=30?ann:0;if(a>e)return 0;const rv=rtPremY(c,p,Y,ann);return rv!=null?rv:ann}
/* 匯入國泰健檢的逐年身故明細：存在客戶上，以保單號碼為 key */
function applyCathayCov(tgt,data,name,nGroups){const cc=data&&data.cathayCov||{};let src=cc[name];const ks=Object.keys(cc);if(!src&&ks.length===1&&nGroups===1)src=cc[ks[0]];if(!src||!Object.keys(src).length)return;
  tgt.cathayCov=Object.assign({},tgt.cathayCov||{},src);tgt.cathayCovAt=ds(today());
  const pick=o=>{o=o||{};return o[name]||(Object.keys(o).length===1&&nGroups===1?o[Object.keys(o)[0]]:null)};const py=pick(data.premYears),mp=pick(data.medPeriods),mr=pick(data.medRows);if(mr&&mr.length)tgt.medRows=mr;
  if(py)tgt.premYears=Object.assign({},tgt.premYears||{},py);if(mp)tgt.medPeriods=Object.assign({},tgt.medPeriods||{},mp);tgt.deathYearsSt=Object.assign({},tgt.deathYearsSt||{});Object.keys(src).forEach(no=>delete tgt.deathYearsSt[no]);tgt._dySnap=1}
function applyDeathYears(tgt,data,name,nGroups){applyCathayCov(tgt,data,name,nGroups);const dy=data&&data.deathYears||{};let src=dy[name];const ks=Object.keys(dy);if(!src&&ks.length===1&&nGroups===1)src=dy[ks[0]];if(!src||!Object.keys(src).length)return;
  tgt.deathYears=Object.assign({},tgt.deathYears||{},src);tgt.deathYearsAt=ds(today());tgt.deathYearsSt=Object.assign({},tgt.deathYearsSt||{});Object.keys(src).forEach(no=>{delete tgt.deathYearsSt[no];tgt._dySnap=1});
  const tot=(data.deathTot||{})[name]||(ks.length===1?(data.deathTot||{})[ks[0]]:null);if(tot&&Object.keys(tot).length){tgt.deathTot=tot;tgt.deathTotNos=Object.keys(src).sort().join(",");tgt.deathFx=data.deathFx||null}else delete tgt.deathTot}
function dyRow(dy,roc){if(dy[roc])return dy[roc];const ks=Object.keys(dy).filter(k=>/^\d+$/.test(k)).map(Number);if(!ks.length)return null;const last=Math.max(...ks);return roc>last?dy[last]:null}
/* 某張保單（同保單號碼一組）在西元年 Y 的身故給付：有國泰逐年明細用國泰值（表後延用最後一年），否則依條款逐年推估 */
function snapDeathStatus(t){if(!t||!t._dySnap)return;delete t._dySnap;t.deathYearsSt=t.deathYearsSt||{};policyGroups(t.policies||[]).forEach(g=>{const no=String(g.no||"").toUpperCase();if(no&&((t.deathYears||{})[no]||(t.cathayCov||{})[no])&&!t.deathYearsSt[no])t.deathYearsSt[no]=dyStatus(g.items)})}
function dyStatus(items){return items.map(p=>(p.product||"")+":"+(p.status||"有效")).sort().join("|")}
/* 已到期子險種的估計保額（用於國泰表 75 歲後扣除） */
function itemDeathEst(p,key,Y){const v=covNum(p,key,Y);if(v)return v;const n=String(p.product||"");const b=policyBase(p);if(b==null)return 0;const k=isUSD(p)?usdRate():1;
  if(key==="d_acc"&&/傷害|意外|交通/.test(n))return b*k;if(/定期壽險|壽險附約|定期保險/.test(n))return b*k;return 0}
/* 某張保單（同保單號碼一組）在西元年 Y 的身故給付：有國泰逐年明細用國泰值；國泰表之後扣掉已到期的子險種；其他依條款逐年推估 */
function deathAt(c,items,Y,j,key){const no=String((items[0]||{}).policyNo||"").trim().toUpperCase();const dy=no&&(c.deathYears||{})[no];
  const snap=(c.deathYearsSt||{})[no];const stOK=!snap||snap===dyStatus(items);
  if(dy&&stOK&&items.some(p=>inForce(p))){const roc=Y-1911;const ks=Object.keys(dy).filter(k=>/^\d+$/.test(k)).map(Number);const first=Math.min(...ks),last=Math.max(...ks);const k2=dy.usd?usdRate():1;
    if(roc>=first&&roc<=last)return ((dy[roc]||[0,0,0])[j]||0)*k2;
    if(roc>last){if(!items.some(p=>inCover(c,p,Y)))return 0;const lastY=last+1911;const gone=items.filter(p=>inCover(c,p,lastY)&&!inCover(c,p,Y)).reduce((a,p)=>a+itemDeathEst(p,key,lastY),0);return Math.max(0,((dy[last]||[0,0,0])[j]||0)*k2-gone)}}
  return items.reduce((a,p)=>a+(inCover(c,p,Y)?covNum(p,key,Y):0),0)}
function covNum(p,key,Y){const t=String(policyCovd(p)[key]||"").trim();if(!t)return 0;let v=0;t.split(/\s*[+＋]\s*/).forEach(x=>{let r=parseRange(x);if(!r){const sh=noteShort(x,p,Y);r=sh.r||(sh.v!=null?{min:sh.v}:null)}if(r)v+=r.min});return v*(isUSD(p)?usdRate():1)}
function inCover(c,p,Y){if(!inForce(p))return false;const st=pd(p.start);if(!st||Y<st.getFullYear())return false;const e=covEndAge(c,p);if(e==null)return (Y-st.getFullYear()+1)<=num(p.payYears);const a=ageY(c,Y);if(a==null)return true;return a<=e}
function yrRange(members){const y0=today().getFullYear();let minAge=200;members.forEach(c=>{const a=age(c.birthday);if(a!==""&&a<minAge)minAge=a});if(minAge===200)minAge=40;const n=Math.max(30,Math.min(100-minAge,70)+1);return Array.from({length:n},(_,i)=>y0+i)}
function chunkRows(rows,per){if(per>=30&&rows.length<=Math.round(per*1.4))return [rows];const o=[];for(let i=0;i<rows.length;i+=per)o.push(rows.slice(i,i+per));return o.length?o:[[]]}
function wanS(v){return v?(v>=10000?cu(v/10000).toLocaleString("zh-TW")+"萬":cu(v).toLocaleString("zh-TW")+"元"):""}
const YR_NOTE=`<div class="rnote">＊有匯入國泰健檢的保單採用國泰逐年保費（含非平準型附約保費）；投資型保單繳費彈性，不列入預估。其他保單以保單年度推估：一年一續附約若商品庫已建費率表，依每年保險年齡套用費率表推估（以現行保費為基準，並依條款套用無理賠保費減免，假設未申請理賠），未建費率表者以現行保費估算；均算至保障屆滿（未填時預設 75 歲）。續保保費以保險公司當時費率為準。外幣依設定匯率換算新台幣加總。保障期間可在各保單「保障至（歲）」修正。</div>`;
function premGroupY(c,items,Y,twd){if(items.some(p=>/變額|投資|萬能/.test(p.product||"")||p.type==="投資型"))return 0;const no=String((items[0]||{}).policyNo||"").trim().toUpperCase();const py=no&&(c.premYears||{})[no];const sn=(c.deathYearsSt||{})[no];
  if(py&&(!sn||sn===dyStatus(items))){const ks=Object.keys(py).filter(k=>/^\d+$/.test(k)).map(Number);const roc=Y-1911;if(roc>=Math.min(...ks)&&roc<=Math.max(...ks))return (py[roc]||0)*(twd&&py.usd?usdRate():1)}
  else if(c.premYears&&Object.keys(c.premYears).length&&c.cathayCov&&c.cathayCov[no]&&(!sn||sn===dyStatus(items))){const roc=Y-1911;const any=Object.values(c.premYears)[0];const ks=Object.keys(any).filter(k=>/^\d+$/.test(k)).map(Number);if(roc<=Math.max(...ks))return 0}
  return items.reduce((b,p)=>b+premInYear(c,p,items,Y)*(twd&&isUSD(p)?usdRate():1),0)}
function yearlyPremSec(members,sections){const Ys=yrRange(members);
  const tot=Ys.map(Y=>members.map(c=>{const gs=policyGroups(c.policies||[]);return gs.reduce((a,g)=>a+premGroupY(c,g.items,Y,true),0)}));
  let last=Ys.length;while(last>1&&tot[last-1].every(v=>!v))last--;const ys=Ys.slice(0,Math.max(last+1,10));
  for(let m=0;m<members.length;m+=4){const ms=members.slice(m,m+4);
    chunkRows(ys.map((Y,i)=>({Y,v:tot[i].slice(m,m+4)})),32).forEach((rows,ci)=>{
      const t=`<table class="ryr"><thead><tr><th rowspan="2">民國</th>${ms.map(c=>`<th colspan="2">${esc(c.name)}</th>`).join("")}<th rowspan="2">合計保費</th></tr><tr>${ms.map(()=>`<th>年齡</th><th>金額</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><td>${r.Y-1911}</td>${ms.map((c,j)=>{const a=ageY(c,r.Y);return `<td class="ra">${a!=null?a:""}</td><td class="rnum">${r.v[j]?fmt(cu(r.v[j])):""}</td>`}).join("")}<td class="rnum"><b>${(t=>t?fmt(t):"")(Math.round(r.v.reduce((a,b)=>a+b,0)))}</b></td></tr>`).join("")}</tbody></table>`;
      sections.push({title:"逐年保費預估表總覽",sub:ci?"（續）":"",blocks:[t,YR_NOTE]})})}
  members.forEach(c=>{const gs=policyGroups(c.policies||[]).filter(g=>g.items.some(active)&&ys.some(Y=>premGroupY(c,g.items,Y,false)));if(!gs.length)return;
    for(let i=0;i<gs.length;i+=6){const cs=gs.slice(i,i+6);
      chunkRows(ys,32).forEach((rows,ci)=>{const head=g=>{const mn=g.items.find(x=>!x.rider)||g.items[0];return `<div class="rpolh">${coBadge(polCo(mn),14)}<small>${esc(g.no||"")}</small></div><div class="rpoln">${esc(stripCode(mn.product||""))}</div><small>${num(mn.payYears)?num(mn.payYears)+"年":""}｜${esc(sumLabel(mn))}｜${rocDate(mn.start)}</small>`};
        const t=`<table class="ryr"><thead><tr><th>民國</th><th>年齡</th>${cs.map(g=>`<th class="rname">${head(g)}</th>`).join("")}</tr></thead><tbody>${rows.map(Y=>`<tr><td>${Y-1911}</td><td class="ra">${(a=>a!=null?a:"")(ageY(c,Y))}</td>${cs.map(g=>{const usd=g.items.some(isUSD);const v=premGroupY(c,g.items,Y,false);return `<td class="rnum">${v?fmt(cu(v))+(usd?" 美元":""):""}</td>`}).join("")}</tr>`).join("")}</tbody></table>`;
        sections.push({title:`${esc(c.name)} 的逐年保費預估表明細`,sub:(gs.length>6?`第 ${i/6+1} 組`:"")+(ci?"（續）":""),blocks:[t,YR_NOTE]})})}})}
function deathSec(members,sections){const Ys=yrRange(members);const K=[["d_gen","疾病"],["d_acc","意外"],["d_can","癌症"]];
  const val=(c,ps,Y,k,whole)=>{const j=K.findIndex(x=>x[0]===k);const gs=policyGroups(ps);const roc=Y-1911;
    if(whole&&c.deathTot&&c.deathTot[roc]&&c.deathTotNos){const set=new Set(c.deathTotNos.split(","));const act=new Set(policyGroups((c.policies||[]).filter(inForce)).map(g=>String(g.no||"").toUpperCase()));
      const pg=policyGroups((c.policies||[]).filter(inForce));const stOK=pg.filter(g=>set.has(String(g.no||"").toUpperCase())).every(g=>{const sn=(c.deathYearsSt||{})[String(g.no).toUpperCase()];return !sn||sn===dyStatus(g.items)});
      if(stOK&&[...set].every(n=>act.has(n))){let fxAdj=0;if(c.deathFx){Object.keys(c.deathYears||{}).forEach(no=>{const dy=c.deathYears[no];if(set.has(no)&&dy.usd&&dy[roc])fxAdj+=(dy[roc][j]||0)*(usdRate()-c.deathFx)})}
        return (c.deathTot[roc][j]||0)+fxAdj+gs.filter(g=>!set.has(String(g.no||"").toUpperCase())).reduce((a,g)=>a+deathAt(c,g.items,Y,j,k),0)}}
    return gs.reduce((a,g)=>a+deathAt(c,g.items,Y,j,k),0)};
  const DN=`<div class="rnote">＊有匯入國泰健檢的保單採用國泰逐年試算值（試算表後延用最後一年）；其他保單依條款逐年推估（所繳保費型依累計保費計算），並依保障期間判斷；增額型、利變型、投資型保單實際金額可能不同，請以保險公司試算為準。區間型給付以最低金額推估；減額繳清件以原保額列示，實際以繳清後保額為準。疾病／意外／癌症身故擇一給付，不可重複計算。</div>`;
  for(let m=0;m<members.length;m+=2){const ms=members.slice(m,m+2);
    chunkRows(Ys,32).forEach((rows,ci)=>{const t=`<table class="ryr"><thead><tr><th rowspan="2">民國</th>${ms.map(c=>`<th colspan="4">${esc(c.name)}</th>`).join("")}</tr><tr>${ms.map(()=>`<th>年齡</th>${K.map(k=>`<th>${k[1]}</th>`).join("")}`).join("")}</tr></thead><tbody>${rows.map(Y=>`<tr><td>${Y-1911}</td>${ms.map(c=>{const ps=c.policies||[];const a=ageY(c,Y);return `<td class="ra">${a!=null?a:""}</td>${K.map(k=>`<td class="rnum">${wanS(val(c,ps,Y,k[0],true))}</td>`).join("")}`}).join("")}</tr>`).join("")}</tbody></table>`;
      sections.push({title:"身故/完全失能保障總覽",sub:ci?"（續）":"",blocks:[t,DN]})})}
  members.forEach(c=>{const gs=policyGroups(c.policies||[]).filter(g=>g.items.some(p=>inForce(p))&&(((c.deathYears||{})[String(g.no||"").toUpperCase()])||g.items.some(p=>inForce(p)&&K.some(k=>covNum(p,k[0])))));if(!gs.length)return;
    for(let i=0;i<gs.length;i+=3){const cs=gs.slice(i,i+3);
      chunkRows(Ys,32).forEach((rows,ci)=>{const head=g=>{const mn=g.items.find(x=>!x.rider)||g.items[0];return `<div class="rpolh">${coBadge(polCo(mn),14)}<small>${esc(g.no||"")}</small></div><div class="rpoln">${esc(stripCode(mn.product||""))}</div>`};
        const t=`<table class="ryr"><thead><tr><th rowspan="2">民國</th><th rowspan="2">年齡</th>${cs.map(g=>`<th colspan="3" class="rname">${head(g)}</th>`).join("")}</tr><tr>${cs.map(()=>K.map(k=>`<th>${k[1]}</th>`).join("")).join("")}</tr></thead><tbody>${rows.map(Y=>`<tr><td>${Y-1911}</td><td class="ra">${(a=>a!=null?a:"")(ageY(c,Y))}</td>${cs.map(g=>K.map(k=>`<td class="rnum">${wanS(val(c,g.items,Y,k[0]))}</td>`).join("")).join("")}</tr>`).join("")}</tbody></table>`;
        sections.push({title:`${esc(c.name)} 的身故/完全失能逐年保障明細`,sub:(gs.length>3?`第 ${i/3+1} 組`:"")+(ci?"（續）":""),blocks:[t,DN]})})}})}
function medRowsHtml(c){const act=new Set(policyGroups((c.policies||[]).filter(inForce)).map(g=>String(g.no||"").toUpperCase()));const rows=(c.medRows||[]).filter(r=>act.has(r.no));if(!rows.length)return null;
  const rd=t=>{const r=parseRange(t);return r?fmtRange(r):t};const blocks=[];const order=[];rows.forEach(r=>{const k=r.cat+"|"+r.item;if(!order.includes(k))order.push(k)});
  order.forEach(k=>{const [cat,item]=k.split("|");const rs=rows.filter(r=>r.cat===cat&&r.item===item);
    blocks.push(`<table class="rper"><thead><tr><th colspan="6" class="rpg"><span>${esc(cat)}</span>${esc(item)}</th></tr><tr><th>公司</th><th>保單號碼</th><th>險種</th><th>繳費年期</th><th>給付金額</th><th>保障期間</th></tr></thead><tbody>${rs.map(r=>`<tr><td><span class="con sm">${coBadge(r.co||"國泰人壽",14)}<span class="cnm">${esc(r.co||"")}</span></span></td><td>${esc(r.no)}</td><td class="rl">${esc(r.prod)}</td><td>${esc(r.py)}</td><td class="rnum">${r.amt.map(a=>`<div>${esc(rd(a))}</div>`).join("")}</td><td>${r.per.map(p=>`<div>${esc(p)}</div>`).join("")}</td></tr>`).join("")}</tbody></table>`)});
  return blocks}
function medPeriodSec(members,sections){const G=["意外醫療","疾病醫療","手術醫療","實支實付","重疾給付","癌症醫療","長照給付"];
  members.forEach(c=>{const mrb=medRowsHtml(c)||[];const cc=new Set(Object.keys(c.cathayCov||{}));const skip=mrb.length?(p=>cc.has(String(p.policyNo||"").trim().toUpperCase())):(()=>false);const blocks=mrb.slice();
    G.forEach(gn=>{const g=COVD.find(x=>x[0]===gn);if(!g)return;g[1].forEach(([k,lab])=>{const rows=[];
      (c.policies||[]).filter(inForce).filter(p=>!skip(p)).forEach(p=>{const v=String(policyCovd(p)[k]||"").trim();if(!v)return;const grp=(c.policies||[]).filter(x=>(x.policyNo||"")===(p.policyNo||""));
        const py=num(p.payYears)>1?num(p.payYears)+"年":(/豁免/.test(p.product||"")?"--":"01年");rows.push(`<tr><td><span class="con sm">${coBadge(polCo(p),14)}<span class="cnm">${esc(polCo(p).replace(/人壽|產險/,""))}</span></span></td><td>${esc(p.policyNo||"")}</td><td class="rl">${esc(stripCode(p.product||""))}</td><td>${py}</td><td class="rnum">${esc(v)}${isUSD(p)?" (美元)":""}</td><td>${esc(covPeriodText(c,p))}${num(p.coverTo)?"":"<small>*</small>"}${p.status==="繳清"?"<small>（繳清）</small>":""}</td></tr>`)});
      if(rows.length)blocks.push(`<table class="rper"><thead><tr><th colspan="6" class="rpg"><span>${gn}</span>${esc(lab)}</th></tr><tr><th>公司</th><th>保單號碼</th><th>險種</th><th>繳費年期</th><th>給付金額</th><th>保障期間</th></tr></thead><tbody>${rows.join("")}</tbody></table>`)})});
    if(!blocks.length)blocks.push('<div class="empty">尚無醫療保障資料</div>');
    if(mrb.length)blocks.push(`<div class="rnote">＊國泰保單依國泰健檢書基本醫療保障期間表；其他公司保單依條款推估。</div>`);blocks.push(`<div class="rnote">＊保障期間標「*」者為系統依商品名稱推估（名稱有「至XX歲」依名稱；終身→110 歲、一年一續附約→75 歲、定期型→投保年齡＋年期），可在保單「保障至（歲）」修正。給付金額依商品庫或保單明細，實際以條款為準。</div>`);
    sections.push({title:`${esc(c.name)} 的基本醫療保障期間表`,sub:"",blocks})})}
/* ========== 報表封面 ========== */
function coverHtml(members,style,no){const P=S.profile||{};const fam=members.length>1;const c0=members[0];
  const famName=fam?(c0.family||((c0.name||"").slice(0,1)+"家")):(c0.name||"");const hon=fam?"":(c0.gender==="女"?"小姐":"先生");
  const bd=x=>{const d=pd(x.birthday);return d?`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`:""};
  const rel=x=>fam?(x.relation==="本人/戶長"||x.relation==="戶長"?"戶長":(x.relation||"成員")):"本人";
  const allPs=[].concat(...members.map(x=>(x.policies||[]).filter(active)));
  const nPol=members.reduce((a,x)=>a+policyGroups((x.policies||[]).filter(active)).length,0);const nCo=new Set(allPs.map(p=>polCo(p))).size;
  const ann=Math.round(members.reduce((a,x)=>a+annualSum(x),0));
  const stats=fam?[[nPol,"張有效保單"],[members.length,"位被保險人"],[nCo,"家保險公司"]]:[[nPol,"張有效保單"],[nCo,"家保險公司"],[fmt(ann),"年繳保費(元)"]];
  const d=today();const date=`${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日`;
  const title=(fam?"家庭":"個人")+"保障健檢報告",sub=fam?"全家保單健檢":`${hon} 的保單健檢`,en=fam?"FAMILY POLICY REVIEW":"PERSONAL POLICY REVIEW";
  const ag=`<div class="cv-ag"><div class="cv-agl"><div class="cv-agk">服務人員</div><div class="cv-agn">${esc(P.agent||"你的名字")}<span>${esc(P.title||"")}</span></div><div class="cv-agc">${esc(P.company||"")}</div>${P.slogan?`<div class="cv-ags">「${esc(P.slogan)}」</div>`:""}</div>
    <div class="cv-agr">${P.phone?`<div>📱 ${esc(P.phone)}</div>`:""}${P.line?`<div>💬 LINE：${esc(P.line)}</div>`:""}${P.email?`<div>✉ ${esc(P.email)}</div>`:""}${P.area?`<div>📍 服務區域：${esc(P.area)}</div>`:""}${!P.phone&&!P.line&&!P.email?`<div style="opacity:.7">請到「設定」填寫電子名片資料</div>`:""}</div></div>`;
  const ms=members.slice(0,8);
  if(style==="B")return `<div class="cv-bar"></div><div class="cv-c1"></div><div class="cv-c2"></div><div class="cv-c3"></div><div class="cv-in"><div class="cv-logo">STARK</div>
    <div class="cv-yr">${d.getFullYear()}</div><h1>${title}</h1><div class="cv-en">${fam?"FAMILY INSURANCE CHECK-UP":"PERSONAL INSURANCE CHECK-UP"}</div><div class="cv-line"></div>
    <div class="cv-for">專屬規劃｜</div><div class="cv-fam">${esc(famName)}<small>${fam?`全家 ${members.length} 人`:esc(sub)}</small></div>
    <div class="cv-tree">${ms.map(x=>`<div class="cv-t"><i>${esc(rel(x).slice(0,2))}</i><div>${esc(x.name)}<span>${bd(x)}</span></div></div>`).join("")}</div>
    <div class="cv-meta">涵蓋 ${nPol} 張有效保單・${nCo} 家保險公司${fam?"":`・年繳保費 ${fmt(ann)} 元`}<br>製表日期 ${date}　報表編號 ${no}</div></div>${ag}`;
  if(style==="C")return `<div class="cv-fr"></div><div class="cv-fr2"></div><div class="cv-in"><div class="cv-logo">STARK</div><div class="cv-kick">${en}</div><h1>保障健檢報告</h1>
    <div class="cv-orn">◆</div><div class="cv-for">謹 為</div><div class="cv-fam">${esc(famName).split("").join(" ")}${hon?`<small> ${hon}</small>`:""}</div><div class="cv-sub">${(fam?"全家保單健檢":"個人保單健檢").split("").join(" ")}</div>
    <div class="cv-mem">${fam?ms.map(x=>`<div class="cv-m"><b>${esc(x.name)}</b><span>${esc(rel(x))}</span></div>`).join(""):stats.map(x=>`<div class="cv-m"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div>
    <div class="cv-meta">${date}　｜　NO. ${no}</div></div>${ag}`;
  return `<div class="cv-top"><div class="cv-logo">STARK</div><div class="cv-kick">STARK INSURANCE CRM</div><h1>${title}</h1></div>
    <div class="cv-who"><div class="cv-whok">${en}</div><div class="cv-whon">${esc(famName)}<small>${esc(sub)}</small></div>
    <div class="cv-mems" style="${fam?"":"grid-template-columns:1fr"}">${ms.map(x=>`<div class="cv-m"><i>${esc((x.name||"").slice(1,2)||(x.name||"").slice(0,1))}</i><div><b>${esc(x.name)}</b><span>${esc(rel(x))}${bd(x)?"・"+bd(x):""}</span></div></div>`).join("")}</div></div>
    <div class="cv-st">${stats.map(s=>`<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("")}</div>
    <div class="cv-meta"><span>製表日期：${date}</span><span>報表編號：${no}</span></div>${ag}`}
function openReport(members,opt){
  const rep=buildReport(members,opt);const ov=document.createElement("div");ov.className="rov";
  const canPdf=!!(window.jspdf&&window.html2canvas);
  ov.innerHTML=`<div class="rbar"><b>保單健檢報表</b><span class="sp"></span>${canPdf?`<button class="btn a" data-pdf>⬇ 下載 / 分享 PDF</button>`:`<span class="hint" style="color:#fff">PDF 下載請用 App 或網頁版</span>`}<button class="btn" data-close>關閉</button></div><div class="rscroll"><div class="rpages"></div></div>`;
  document.body.appendChild(ov);const host=ov.querySelector(".rpages");
  if(opt&&opt.cover){const cp=document.createElement("div");cp.className="a4 cov cv"+opt.cover;cp.innerHTML=coverHtml(members,opt.cover,rep.no);host.appendChild(cp)}
  // paginate
  rep.sections.forEach(sec=>{let pg=null,body=null;const newPage=()=>{pg=document.createElement("div");pg.className="a4";pg.innerHTML=rptHead(sec.title,sec.sub)+`<div class="rbody"></div>`+rptFoot(rep.no);host.appendChild(pg);body=pg.querySelector(".rbody")};
    newPage();sec.blocks.forEach(b=>{const d=document.createElement("div");d.innerHTML=b;body.appendChild(d);if(body.scrollHeight>body.clientHeight+2&&body.children.length>1){body.removeChild(d);newPage();body.appendChild(d)}})});
  /* 滿版：每頁內容依剩餘空間等比縮放（字與表格一起），字型載入後再算一次 */
  const fitPages=()=>host.querySelectorAll(".a4 .rbody").forEach(body=>{if(!body.children.length)return;let fit=body.querySelector(":scope>.rfit");if(!fit){fit=document.createElement("div");fit.className="rfit";while(body.firstChild)fit.appendChild(body.firstChild);body.appendChild(fit)}
    const apply=k=>{fit.style.width=(100/k)+"%";fit.style.transform=k===1?"":`scale(${k})`;return fit.getBoundingClientRect().height};
    apply(1);const avail=body.clientHeight-4;const h0=fit.getBoundingClientRect().height;if(!h0||(h0>=avail*0.97&&h0<=avail))return;
    let lo=0.62,hi=Math.min(1.45,avail/h0+0.05);for(let it=0;it<10;it++){const mid=(lo+hi)/2;if(apply(mid)<=avail)lo=mid;else hi=mid}apply(lo);if(Math.abs(lo-1)<0.02)apply(1)});
  fitPages();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>setTimeout(fitPages,50));
  const pages=[...host.querySelectorAll(".a4")];const npg=pages.filter(p=>p.querySelector(".pgn"));npg.forEach((p,i)=>{p.querySelector(".pgn").textContent=i+1;p.querySelector(".pgt").textContent=npg.length});
  const fit=()=>{const k=Math.min(1,(ov.querySelector(".rscroll").clientWidth-16)/794);host.style.transform=`scale(${k})`;host.style.height=(host.scrollHeight*k)+"px";host.style.marginBottom=(-host.scrollHeight*(1-k))+"px"};
  host.style.transformOrigin="top left";setTimeout(fit,30);window.addEventListener("resize",fit);
  ov.querySelector("[data-close]").onclick=()=>{window.removeEventListener("resize",fit);ov.remove()};
  const pb=ov.querySelector("[data-pdf]");if(pb)pb.onclick=async()=>{pb.disabled=true;pb.textContent="產生中…";
    const tr=host.style.transform;host.style.transform="none";
    try{const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"pt",format:"a4"});
      for(let i=0;i<pages.length;i++){const cv=await window.html2canvas(pages[i],{scale:2,backgroundColor:"#ffffff",useCORS:true,onclone:d=>d.querySelectorAll(".col.rmt").forEach(e=>e.classList.add("err"))});if(i)pdf.addPage();pdf.addImage(cv.toDataURL("image/jpeg",0.92),"JPEG",0,0,595.28,841.89)}
      const fname=`保單健檢_${members[0].name}_${ds(today())}.pdf`;
      const Cap=window.Capacitor,FS=Cap&&Cap.Plugins&&Cap.Plugins.Filesystem,SH=Cap&&Cap.Plugins&&Cap.Plugins.Share;
      if(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform()&&FS&&SH){const b64=pdf.output("datauristring").split(",")[1];const w=await FS.writeFile({path:fname,data:b64,directory:"CACHE"});await SH.share({title:fname,url:w.uri,dialogTitle:"分享保單健檢報表"})}
      else pdf.save(fname);
      toast("PDF 已產生");
    }catch(e){toast("產生 PDF 失敗："+(e.message||e))}
    host.style.transform=tr;pb.disabled=false;pb.textContent="⬇ 下載 / 分享 PDF"};
}
