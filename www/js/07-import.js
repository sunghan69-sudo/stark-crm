/* 史塔克CRM｜拍照匯入、批次匯入保單 PDF
   由 index.html 拆出（2026-12-02）。所有檔案共用同一個全域範圍，依 index.html 的順序載入；
   這裡只放「宣告」（函式與常數），會在載入時就執行的程式一律放在 09-boot.js。 */
"use strict";
async function shrink(file){
  try{const bmp=await createImageBitmap(file);const k=Math.min(1,2000/Math.max(bmp.width,bmp.height));const cv=document.createElement("canvas");cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);cv.getContext("2d").drawImage(bmp,0,0,cv.width,cv.height);
    return await new Promise(r=>cv.toBlob(b=>r(b||file),"image/jpeg",0.88))}catch(e){return file}
}
let _pdfjs=null;
function loadPdfJs(){if(_pdfjs)return _pdfjs;_pdfjs=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";sc.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";res(window.pdfjsLib)};sc.onerror=()=>{_pdfjs=null;rej(new Error("PDF 元件載入失敗"))};document.head.appendChild(sc)});return _pdfjs}
/* 國泰「家庭保單健檢規劃書／契約內容一覽表」文字層解析：pages = [[{s,x,y}]] (y 由下往上) */
function parsePolicyReportPages(pages){
  const CO_MAP={"國泰":"國泰人壽","富邦":"富邦人壽","新光":"新光人壽","南山":"南山人壽","全球":"全球人壽","台灣":"台灣人壽","三商":"三商美邦人壽","安聯":"安聯人壽","遠雄":"遠雄人壽","中國":"中國人壽","凱基":"凱基人壽","宏泰":"宏泰人壽","元大":"元大人壽","保誠":"保誠人壽","友邦":"友邦人壽","第一金":"第一金人壽","合庫":"合作金庫人壽","台銀":"台銀人壽","法國巴黎":"法國巴黎人壽","安達":"安達人壽","臺銀":"臺銀人壽"};
  const FREQ={"月繳":1,"月":1,"年繳":12,"年":12,"半年繳":6,"半年":6,"季繳":3,"季":3,"躉繳":0,"躉":0};
  const roc=t=>{const m=String(t).match(/^(\d{2,3})[\/.](\d{1,2})[\/.](\d{1,2})$/);if(!m)return"";const y=+m[1]+1911;return `${y}-${String(m[2]).padStart(2,"0")}-${String(m[3]).padStart(2,"0")}`};
  const typeOf=n=>/豁免/.test(n)?"其他":/變額|投資|萬能/.test(n)?"投資型":/年金|還本|儲蓄|養老/.test(n)?"儲蓄/年金":/防癌|癌/.test(n)?"癌症":/長期照顧|長照|看護/.test(n)?"長照":/失能|殘廢|照護/.test(n)?"失能":/重大|傷病|重疾|疾病/.test(n)?"重疾/重大傷病":/傷害|意外|骨折|骨力|交通/.test(n)?"意外":/醫療|住院|手術|健康/.test(n)?"醫療":/壽險|終身保險|定期保險/.test(n)?"壽險":"其他";
  const out={company:"",policies:[],coverageByInsured:[],parser:"text"};
  let section="",insured="",birth="",pol=null,hx=null;const births={};
  pages.forEach(items=>{
    /* 只讀「契約內容一覽表（完整版）」頁；健檢書其他章節（保障總覽、明細、保費、身故、期間表、精簡版）跳過，避免把總覽數字誤判成保單 */
    {const pt=items.map(i=>String(i.s||"")).join("");if(/當年度保障|保障總覽|保障明細|其他保障|逐月保費|逐年保費|身故\/完全失能|醫療保障期間|個人資料保護法|保險法用詞|契約內容一覽表-精簡版/.test(pt)&&!/契約內容一覽表-完整版/.test(pt)){pol=null;hx=null;return}}
    // 去重、分行
    const sp=[];items.forEach(i=>{const s=String(i.s||"");const tk=s.trim().split(/\s+/);if(tk.length>1&&tk.filter(t=>t.length>1).length>=2&&i.w){const L=s.length;let off=0;s.split(/(\s+)/).forEach(t=>{if(t.trim())sp.push({s:t,x:i.x+i.w*off/L,y:i.y});off+=t.length})}else sp.push(Object.assign({},i,{s:tk.length>1&&tk.every(t=>t.length<=1)?tk.join(""):s}))});items=sp;
    const seen=new Set();const its=items.filter(i=>{const s=String(i.s||"").trim();if(!s)return false;const k=s+"|"+Math.round(i.x)+"|"+Math.round(i.y);if(seen.has(k))return false;seen.add(k);return true}).map(i=>({s:String(i.s).trim(),x:i.x,y:i.y}));
    its.sort((a,b)=>b.y-a.y||a.x-b.x);const lines=[];
    its.forEach(i=>{const L=lines.find(l=>Math.abs(l.y-i.y)<=3.2);if(L){L.items.push(i)}else lines.push({y:i.y,items:[i]})});
    lines.forEach(l=>{l.items.sort((a,b)=>a.x-b.x);l.text=l.items.map(i=>i.s).join(" ")});
    lines.sort((a,b)=>b.y-a.y);
    const rows=[],frags=[];
    lines.forEach(l=>{const t=l.text;
      if(/契約內容一覽表|家庭保單健檢|表列資料僅供參考|^顧問|^S\d{10,}|^\d{8,10}$|頁\/共/.test(t))return;
      let m=t.match(/^(\S{2,4})保單$/);if(m){section=CO_MAP[m[1]]||(m[1]==="其他"?"":m[1]+"人壽");return}
      if(/被保險人\s*[:：]/.test(t)){const ns=l.items.filter(i=>!/被保險人|先生|小姐|女士|^\d/.test(i.s));insured=(ns[0]&&ns[0].s.replace(/[:：]/g,""))||insured;const b=l.items.find(i=>/^\d{2,3}\.\d{1,2}\.\d{1,2}$/.test(i.s));if(b)births[insured]=roc(b.s);return}
      if(/保\s*單\s*號\s*碼/.test(t)){const no=l.items.find(i=>/^[A-Za-z0-9-]{6,}$/.test(i.s));const hi=l.items.findIndex(i=>i.s==="要保人");
        const holder=hi>=0&&l.items[hi+1]?l.items[hi+1].s:"";
        let pm="";const rest=l.items.filter((i,k)=>k>hi+1&&!/^職$|^第.類$|末四碼|^\d{3,4}$/.test(i.s)).map(i=>i.s).join(" ");
        const pmm=rest.replace(/\s+/g,"").match(/(自繳件|[^()（）]*?[（(][^()（）]*件[)）])/);if(pmm)pm=pmm[1].replace(/\(/g,"（").replace(/\)/g,"）");
        pol={policyNo:no?no.s.replace(/l/g,"I").toUpperCase():"",holder,payMethod:pm,insured,company:section,items:[]};out.policies.push(pol);hx=null;return}
      if(/繳費年期/.test(t)&&/投保日期/.test(t)){const fx=re=>{const i=l.items.find(i=>re.test(i.s));return i?i.x:null};
        hx={py:fx(/^繳費年期$/),date:fx(/^投保日期$/),sum:fx(/^保額$/),prem:fx(/^(下期)?保費$/),freq:fx(/^繳別$/),ben:fx(/受益人$/)};
        const co=l.items.find(i=>/(人壽|產物|產險|保險)$/.test(i.s)&&i.x<hx.py);if(co&&pol)pol.company=co.s;return}
      if(!pol||!hx)return;
      const reg=i=>i.x<hx.py-3?"prod":(i.x>=hx.freq+21?"ben":(i.x>=hx.sum-32&&i.x<hx.prem-4?"sum":"mid"));
      const parts={prod:[],ben:[],sum:[],mid:[]};l.items.forEach(i=>parts[reg(i)].push(i));
      const dateI=l.items.find(i=>/^\d{2,3}\/\d{1,2}\/\d{1,2}$/.test(i.s));
      if(dateI){const all=l.items.filter(i=>i.x>=hx.py-3&&!(i.x>=hx.freq+21));
        const py=all.find(i=>/^(\d+)(年|歲)$|^--$/.test(i.s)&&i.x<dateI.x);const tg=all.find(i=>i.x>(py?py.x:hx.py-3)&&i.x<dateI.x&&i!==py);
        const pr=all.find(i=>/[\d,.]+\s*(元|美元)$/.test(i.s)&&i.x>=hx.prem-15&&i.x<hx.freq-2);
        const fq=all.find(i=>FREQ[i.s]!=null&&i.x>=hx.freq-12);
        const sm=all.filter(i=>i.x>dateI.x+10&&(!pr||i.x<pr.x)&&i!==pr);
        rows.push({pol,y:l.y,prod:parts.prod.map(i=>({s:i.s,y:l.y,x:i.x})),ben:parts.ben.map(i=>({s:i.s,y:l.y,x:i.x})),sum:sm.map(i=>({s:i.s,y:l.y})),py:py?py.s:"",target:tg?tg.s:"本人",start:roc(dateI.s),prem:pr?pr.s:"",freq:fq?fq.s:""});
      }else{["prod","ben","sum"].forEach(k=>parts[k].forEach(i=>frags.push({pol,k,s:i.s,y:l.y,x:i.x})));}
    });
    frags.forEach(f=>{let best=null,bd=1e9;rows.forEach(r=>{if(r.pol!==f.pol)return;const d=Math.abs(r.y-f.y)+(f.k==="prod"&&r.prod.length&&/\)$/.test(r.prod[r.prod.length-1].s)?50:0);if(d<bd){bd=d;best=r}});if(best&&bd<40)best[f.k].push({s:f.s,y:f.y,x:f.x})});
    rows.forEach(r=>{const j=(a,sep)=>a.sort((x,y)=>y.y-x.y||(x.x||0)-(y.x||0)).map(x=>x.s).join(sep);
      const name=j(r.prod,"").replace(/\s+/g,"");const sumText=j(r.sum,"");const usd=/美元|USD/i.test(r.prem+sumText);
      const pyN=r.py==="--"?"":parseInt(r.py)||"";
      r.pol.items.push({insured:r.pol.insured,product:name,rider:false,payYears:pyN,payTo:/歲$/.test(r.py)?"歲":"",target:r.target,start:r.start,sumText,premium:Number(String(r.prem).replace(/[^\d.]/g,""))||0,currency:usd?"USD":"TWD",freq:r.freq,beneficiary:j(r.ben,"\n"),type:typeOf(name),cov:{},covd:{},listPremium:""})});
  });
  // 主附約：同一張保單只有一個主約
  out.policies=out.policies.filter(p=>p.items.length);
  out.policies.forEach(p=>{let main=false;p.items.forEach(it=>{const rid=/附約|附加條款|豁免/.test(it.product)||/_\)$/.test(it.product);if(!rid&&!main){it.rider=false;main=true}else it.rider=true});
    if(!out.company&&p.company)out.company=p.company});
  out.births=births;out.insured=(out.policies[0]||{}).insured||"";
  try{out.cathayCov=parseCathayCovPages(pages,COVD)}catch(e){out.cathayCov={}}
  try{out.premYears=parsePremYearPages(pages);out.medPeriods=parseMedPeriodPages(pages);out.medRows=parseMedRows(pages)}catch(e){out.premYears={};out.medPeriods={};out.medRows={}}
  try{const r=parseDeathYearPages(pages);out.deathYears=r.deathYears;out.deathTot=r.tot;out.deathFx=r.fx}catch(e){out.deathYears={};out.deathTot={}}
  return out}
/* 國泰健檢「身故/完全失能逐年保障明細」解析 → {被保險人:{保單號碼:{民國年:[疾病,意外,癌症]}}}，另回傳 tot 合計欄供驗證 */
/* 國泰健檢「當年度保障明細-完整版」「其他保障明細-完整版」解析 → {被保險人:{保單號碼:{covdKey:原文}}} */
function parseCathayCovPages(pages,COVD){const out={};
  const norm=t=>String(t||"").replace(/\*?非即時金額/g,"").replace(/要保險人/g,"要保人").replace(/失活/g,"生活").replace(/[\s*()（）\-－、,，/／]/g,"");
  const KEYS=[];COVD.forEach(g=>g[1].forEach(([k,l])=>KEYS.push({k,n:norm(l)})));
  pages.forEach(raw=>{const its=[];raw.forEach(i=>{const s=String(i.s||"");if(!s.trim())return;const w=i.w||0,L=s.length||1;let off=0;s.split(/(\s+)/).forEach(t=>{if(t.trim()){const x=i.x+w*off/L,tw=w*t.length/L;its.push({s:t.trim(),x,y:i.y,c:x+tw/2})}off+=t.length})});
    const title=its.find(i=>/(當年度保障明細|其他保障明細)-完整版/.test(i.s));if(!title)return;
    const nm=(title.s.match(/^(\S+?)\s*的當年度/)||[])[1]||(its.filter(i=>Math.abs(i.y-title.y)<6&&i.x<title.x).sort((a,b)=>b.x-a.x)[0]||{}).s||"";
    const noLbl=its.find(i=>i.s==="保單號碼");if(!noLbl)return;
    const cols=its.filter(i=>Math.abs(i.y-noLbl.y)<4&&/^[A-Za-z0-9]{6,}$/.test(i.s)).sort((a,b)=>a.x-b.x).map(i=>({no:i.s.replace(/l/g,"I").toUpperCase(),c:i.c,who:nm}));
    if(!cols.length)return;
    /* 其他保障明細：被保險人姓名列在「保險公司」上方 */
    const coLbl=its.find(i=>i.s==="保險公司"&&i.x<60);if(coLbl){its.filter(i=>i.y>coLbl.y+4&&i.y<coLbl.y+24&&i.x>150).forEach(n=>{let b=null,bd=1e9;cols.forEach(c=>{const d=Math.abs(c.c-n.c);if(d<bd){bd=d;b=c}});if(b&&bd<40)b.who=n.s})}
    const minC=Math.min(...cols.map(c=>c.c))-40;
    const dateLbl=its.find(i=>i.s==="投保日期"&&i.x<60);const topY=dateLbl?dateLbl.y-4:noLbl.y-80;
    const labels=its.filter(i=>i.x>=45&&i.x<minC&&i.y<topY).sort((a,b)=>b.y-a.y);
    /* 組合（可能折行的）項目名稱 → 依序對應 key */
    const rows=[];let ptr=-1,pend=null;
    const find=(n,from)=>{for(let j=Math.max(0,from);j<KEYS.length;j++)if(KEYS[j].n===n)return j;return -1};
    labels.forEach(l=>{const ln=norm(l.s);
      if(pend){const j=find(pend.n+ln,ptr+1);if(j>=0){rows.push({k:KEYS[j].k,y:pend.y});ptr=j;pend=null;return}pend=null}
      let j=find(ln,ptr+1);if(j<0&&ptr<0)j=find(ln,0);
      if(j>=0){rows.push({k:KEYS[j].k,y:l.y});ptr=j;return}
      if(KEYS.some((K,q)=>q>ptr&&K.n.startsWith(ln)))pend={n:ln,y:l.y}});
    rows.forEach((r,ri)=>{const top=r.y+6,bot=ri+1<rows.length?rows[ri+1].y+6:r.y-12;
      its.filter(i=>i.x>=minC&&i.y<top&&i.y>=bot&&!/^(＊|\*|顧問|S\d{8,})/.test(i.s)).forEach(v=>{let b=null,bd=1e9;cols.forEach(c=>{const d=Math.abs(c.c-v.c);if(d<bd){bd=d;b=c}});if(!b||bd>42)return;
        const W=(out[b.who]=out[b.who]||{});const P=(W[b.no]=W[b.no]||{});P[r.k]=P[r.k]?P[r.k]+v.s:v.s})})});
  return out}
/* 國泰健檢「逐年保費預估表明細」→ {被保險人:{保單號碼:{usd?,民國年:保費}}}；「基本醫療保障期間表」→ {被保險人:{保單號碼:{商品名:[起歲,迄歲]}}} */
function cathaySplit(raw){const its=[];raw.forEach(i=>{const s=String(i.s||"");if(!s.trim())return;const w=i.w||0,L=s.length||1;let off=0;s.split(/(\s+)/).forEach(t=>{if(t.trim()){const x=i.x+w*off/L,tw=w*t.length/L;its.push({s:t.trim(),x,y:i.y,c:x+tw/2})}off+=t.length})});return its}
function parsePremYearPages(pages){const out={};
  pages.forEach(raw=>{const its=cathaySplit(raw);const title=its.find(i=>/的逐年保費預估表明細/.test(i.s));if(!title)return;
    const who=(title.s.match(/^(\S+?)\s*的逐年/)||[])[1]||(its.filter(i=>Math.abs(i.y-title.y)<6&&i.x<title.x).sort((a,b)=>b.x-a.x)[0]||{}).s||"";
    const noLbl=its.find(i=>i.s==="保單號碼");if(!noLbl)return;
    const cols=its.filter(i=>Math.abs(i.y-noLbl.y)<4&&/^[A-Za-z0-9]{6,}$/.test(i.s)).map(i=>({no:i.s.replace(/l/g,"I").toUpperCase(),c:i.c}));if(!cols.length)return;
    its.filter(i=>/^1\d{2}$/.test(i.s)&&i.x<50).forEach(r=>{its.filter(i=>Math.abs(i.y-r.y)<3&&i.x>80).forEach(v=>{const m=v.s.replace(/,/g,"").match(/^([\d.]+)(美元)?$/);if(!m)return;
      let b=null,bd=1e9;cols.forEach(c=>{const d=Math.abs(c.c-v.c);if(d<bd){bd=d;b=c}});if(!b||bd>36)return;const W=(out[who]=out[who]||{});const P=(W[b.no]=W[b.no]||{});if(m[2])P.usd=true;P[+r.s]=parseFloat(m[1])})})});
  return out}
function parseMedPeriodPages(pages){const out={};const nn=t=>String(t||"").replace(/[\s()（）\-－]/g,"");
  pages.forEach(raw=>{const its=cathaySplit(raw);const title=its.find(i=>/的基本醫療保障期間表/.test(i.s));if(!title)return;
    const who=(title.s.match(/^(\S+?)\s*的基本/)||[])[1]||(its.filter(i=>Math.abs(i.y-title.y)<6&&i.x<title.x).sort((a,b)=>b.x-a.x)[0]||{}).s||"";
    const hdr=its.find(i=>i.s==="險種");const per=its.find(i=>i.s==="保障期間");const yr=its.find(i=>i.s==="繳費年期");if(!hdr||!per||!yr)return;
    its.filter(i=>/^[A-Za-z0-9]{6,}$/.test(i.s)&&i.x<hdr.x-20&&i.x>60).forEach(a=>{
      const band=its.filter(i=>Math.abs(i.y-a.y)<=9);
      const name=nn(band.filter(i=>i.x>=a.x+a.s.length*4&&i.x<yr.x-5).sort((p,q)=>q.y-p.y||p.x-q.x).map(i=>i.s).join(""));
      const ages=band.filter(i=>/^\d+歲~\d+歲$/.test(i.s)).map(i=>i.s.match(/\d+/g).map(Number));if(!name||!ages.length)return;
      const no=a.s.replace(/l/g,"I").toUpperCase();const W=(out[who]=out[who]||{});const P=(W[no]=W[no]||{});const st=Math.min(...ages.map(x=>x[0])),en=Math.max(...ages.map(x=>x[1]));
      P[name]=P[name]?[Math.min(P[name][0],st),Math.max(P[name][1],en)]:[st,en]})});
  return out}
/* 基本醫療保障期間表整列（比照國泰呈現）→ {被保險人:[{cat,item,co,no,prod,py,amt:[...],per:[...]}]} */
function parseMedRows(pages){const out={};const CO={"國泰人壽":1};
  pages.forEach(raw=>{const its=cathaySplit(raw);const title=its.find(i=>/的基本醫療保障期間表/.test(i.s));if(!title)return;
    const who=(title.s.match(/^(\S+?)\s*的基本/)||[])[1]||(its.filter(i=>Math.abs(i.y-title.y)<6&&i.x<title.x).sort((a,b)=>b.x-a.x)[0]||{}).s||"";
    const L=(out[who]=out[who]||[]);
    const heads=its.filter(i=>i.s==="公司"&&i.x<60).map(h=>{const cats=its.filter(i=>i.y>h.y+15&&i.y<h.y+45&&i.x<300).sort((a,b)=>a.x-b.x);return {y:h.y,cat:(cats[0]||{}).s||"",item:(cats.slice(1).map(c=>c.s).join(""))}}).sort((a,b)=>b.y-a.y);
    const hdr=its.find(i=>i.s==="險種"),yr=its.find(i=>i.s==="繳費年期"),am=its.find(i=>i.s==="給付金額"),pe=its.find(i=>i.s==="保障期間");if(!hdr||!yr||!am||!pe)return;
    its.filter(i=>/^[A-Za-z0-9]{6,}$/.test(i.s)&&i.x<hdr.x-20&&i.x>60).sort((a,b)=>b.y-a.y).forEach(a=>{const h=heads.filter(h=>h.y>a.y).sort((p,q)=>p.y-q.y)[0];if(!h)return;
      const band=its.filter(i=>Math.abs(i.y-a.y)<=9);const co=band.find(i=>i.x<a.x-5);
      const prod=band.filter(i=>i.x>=a.x+a.s.length*4&&i.x<yr.x-5).sort((p,q)=>q.y-p.y||p.x-q.x).map(i=>i.s).join("");
      const py=(band.find(i=>Math.abs(i.c-yr.c)<25&&/年|--/.test(i.s))||{}).s||"";
      const amt=band.filter(i=>i.x>=am.x-40&&i.x<pe.x-15).sort((p,q)=>q.y-p.y).map(i=>i.s);
      const per=band.filter(i=>/歲~\d+歲$/.test(i.s)).sort((p,q)=>q.y-p.y).map(i=>i.s);
      L.push({cat:h.cat,item:h.item,co:co?co.s:"",no:a.s.replace(/l/g,"I").toUpperCase(),prod,py,amt,per})})});
  return out}
function parseDeathYearPages(pages){const out={},tot={};
  const amt=s=>{s=String(s).replace(/,/g,"");const m=s.match(/^([\d.]+)(萬|元|美元)?$/);if(!m)return null;const n=parseFloat(m[1]);return m[2]==="萬"?n*10000:n};
  pages.forEach(raw=>{const its=[];raw.forEach(i=>{const s=String(i.s||"");if(!s.trim())return;const w=i.w||0,L=s.length||1;let off=0;s.split(/(\s+)/).forEach(t=>{if(t.trim()){const x=i.x+w*off/L,tw=w*t.length/L;its.push({s:t.trim(),x,y:i.y,c:x+tw/2})}off+=t.length})});
    const title=its.find(i=>/的身故\/完全失能逐年保障明細/.test(i.s));if(!title)return;
    let who=(title.s.match(/^(\S+?)\s*的身故/)||[])[1];if(!who){const nm=its.filter(i=>Math.abs(i.y-title.y)<6&&i.x<title.x).sort((a,b)=>b.x-a.x)[0];who=nm?nm.s:""}
    const noLbl=its.find(i=>i.s==="保單號碼");if(!noLbl)return;
    const nos=its.filter(i=>Math.abs(i.y-noLbl.y)<4&&/^[A-Za-z0-9]{6,}$/.test(i.s)).sort((a,b)=>a.x-b.x).map(i=>({no:i.s.replace(/l/g,"I").toUpperCase(),c:i.c}));
    const hd=its.filter(i=>/^(疾病|意外|癌症)$/.test(i.s));if(!hd.length)return;const hy=hd[0].y;
    const cols=hd.filter(i=>Math.abs(i.y-hy)<4).sort((a,b)=>a.x-b.x);
    const trip=[];for(let k=0;k+2<cols.length;k+=3)trip.push(cols.slice(k,k+3));
    /* 每組三欄對應保單：依保單號碼中心最近；沒有對應的那組（合計）放 tot */
    const owner=trip.map(t=>{const mc=(t[0].c+t[2].c)/2;let best=null,bd=1e9;nos.forEach(n=>{const d=Math.abs(n.c-mc);if(d<bd){bd=d;best=n}});return best&&bd<45?best.no:"__tot"});
    const sumLbl=its.find(i=>i.s==="保額"&&i.x<60);const usdNo=new Set();if(sumLbl)its.filter(i=>Math.abs(i.y-sumLbl.y)<4&&/美元/.test(i.s)).forEach(u=>{let best=null,bd=1e9;nos.forEach(n=>{const d=Math.abs(n.c-u.c);if(d<bd){bd=d;best=n}});if(best)usdNo.add(best.no)});
    const sub=[];trip.forEach((t,ti)=>t.forEach((h,j)=>sub.push({c:h.c,ti,j})));
    const rowsY=its.filter(i=>/^1\d{2}$/.test(i.s)&&i.x<50).map(i=>({y:i.y,roc:+i.s}));
    rowsY.forEach(r=>{const cells=its.filter(i=>Math.abs(i.y-r.y)<3&&i.x>80);
      cells.forEach(cl=>{const v=amt(cl.s);if(v==null)return;let best=null,bd=1e9;sub.forEach(s=>{const d=Math.abs(s.c-cl.c);if(d<bd){bd=d;best=s}});if(!best||bd>22)return;
        const no=owner[best.ti];let tgt;if(no==="__tot")tgt=(tot[who]=tot[who]||{});else{const W=(out[who]=out[who]||{});tgt=(W[no]=W[no]||{});if(usdNo.has(no))tgt.usd=true}
        (tgt[r.roc]=tgt[r.roc]||[0,0,0])[best.j]=v})})});
  let fx=null;try{const all=pages.map(p=>p.map(i=>i.s).join("")).join("");const m=all.match(/美元\s*[(（]?\s*USD\s*[)）]?\s*([\d.]+)\s*新臺幣/);if(m)fx=parseFloat(m[1])}catch(e){}
  return {deathYears:out,tot,fx}}
async function pdfTextPages(file){const lib=await loadPdfJs();const doc=await lib.getDocument({data:await file.arrayBuffer()}).promise;const pages=[];
  for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();pages.push(tc.items.map(it=>({s:it.str,x:it.transform[4],y:it.transform[5],w:it.width})))}return pages}
async function tryTextParse(files){if(!files.length||files.some(x=>!x.pdf))return null;let pages=[];
  try{for(const x of files)pages=pages.concat(await pdfTextPages(x.f))}catch(e){return null}
  const txt=pages.map(p=>p.map(i=>i.s).join("")).join("");if(!/保\s*單\s*號\s*碼/.test(txt)||!/投保日期/.test(txt))return null;
  const d=parsePolicyReportPages(pages);return d.policies.length?d:null}
/* 一張保單只能有一個主約：附約依名稱判斷，多出來的主約拆成獨立保單（保單號碼待確認） */
function enforceOneMain(data){const extra=[];(data.policies||[]).forEach(pp=>{let main=false;(pp.items||[]).forEach(it=>{if(looksRider(it.product))it.rider=true;
    if(!it.rider){if(!main){main=true}else{extra.push({policyNo:"",holder:pp.holder,payMethod:pp.payMethod,insured:it.insured||pp.insured,company:pp.company,_warn:pp.policyNo,items:[Object.assign(it,{note:(it.note?it.note+"\n":"")+`⚠ 原辨識在保單號碼 ${pp.policyNo||"（空白）"} 底下，但該保單已有主約，請確認保單號碼`})]});it._moved=true}}});
    pp.items=(pp.items||[]).filter(it=>!it._moved)});
  (data.policies||[]).forEach(pp=>(pp.items||[]).forEach(it=>{const t=String(it.product||"")+" "+String(it.sumText||"");if(it.currency==="USD"&&!/美元|USD|美金/i.test(t)&&/[萬元]/.test(String(it.sumText||"")))it.currency="TWD"}));
  data.policies=(data.policies||[]).concat(extra);return extra.length}
async function pdfToImages(file){const lib=await loadPdfJs();const doc=await lib.getDocument({data:await file.arrayBuffer()}).promise;const out=[];
  for(let i=1;i<=Math.min(doc.numPages,6);i++){const pg=await doc.getPage(i);const vp=pg.getViewport({scale:2});const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;out.push(await new Promise(r=>cv.toBlob(r,"image/jpeg",0.88)))}
  return out}
async function aiExtract(blobs,PROMPT){PROMPT=PROMPT||SCAN_PROMPT;
  if(window.StarkAI&&typeof getCfg==="function"&&getCfg()){
    let models=["gemini-flash-latest","gemini-3.6-flash","gemini-3.5-flash","gemini-2.5-flash"];
    const custom=(typeof lsGet==="function"&&lsGet("stark-ai-model"))||"";if(custom)models=[custom].concat(models);
    const r=await window.StarkAI.extract(getCfg(),models,PROMPT,blobs);
    const t=r.text.trim().replace(/^```(json)?/,"").replace(/```$/,"");return JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1));
  }
  const sample=window.claude&&window.claude.use?await window.claude.use("sample"):null;
  if(sample)return await sample.json(PROMPT,blobs.length?{images:blobs,modelTier:"default"}:{modelTier:"default"});
  throw new Error("這個版本無法使用拍照辨識");
}
function scanErr(e){const m=String((e&&((e.code||"")+" "+(e.message||"")))||e);
  if(/not_granted/.test(m))return "你沒有允許使用 Claude 辨識";
  if(/prepayment|prepay|credits are depleted/i.test(m))return "Google AI 預付額度不足：請到 Google AI Studio（ai.studio/projects）為 stark-crm 專案儲值後再試";
  if(/api-not-enabled|has not been used|SERVICE_DISABLED/i.test(m))return "Firebase 尚未開啟 AI Logic（Gemini Developer API），或剛開啟還在生效中，請等 2～5 分鐘再試";
  if(/billing/i.test(m))return "Google 帳單設定尚未完成，請確認 Firebase 已升級 Blaze 並綁定帳單";
  if(/rate_limited|429|quota|RESOURCE_EXHAUSTED/i.test(m))return "辨識次數暫時用完了，請稍後再試";
  if(/API has not been used|disabled|PERMISSION_DENIED|403|firebasevertexai|AI Logic/i.test(m))return "Firebase 尚未開啟 AI Logic（Gemini Developer API），請照說明開啟後再試";
  if(/JSON|Unexpected token|invalid_json/i.test(m))return "照片內容沒辦法整理成保單，請拍清楚一點或換一張";
  if(/network|Failed to fetch/i.test(m))return "網路連線失敗";
  return "辨識失敗："+m.slice(0,160)}
function openScan(){
  const box=document.createElement("div");document.getElementById("modalRoot").appendChild(box);
  let files=[],data=null,flat=[],groups=[],syncMode=false;
  const close=()=>box.remove();
  const draw=(state,msg)=>{
    let body="";
    if(state==="pick"||state==="busy")body=`<div class="scanbox"><div style="font-size:34px">📷</div><b>拍照，或選擇保單 PDF 檔</b><div class="hint" style="margin:6px 0 12px">可以一次選多個檔案（照片或 PDF）；PDF 原檔辨識最準，照片越清楚、越正越好</div>
      <label class="btn a" style="cursor:pointer">選擇照片 / PDF<input type="file" accept="image/*,application/pdf,.pdf" multiple id="scanFile" style="display:none"></label>
      <div class="thumbs">${files.map(f=>f.pdf?`<div style="width:90px;height:90px;border:1px solid var(--line);border-radius:8px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;padding:4px;overflow:hidden"><span style="font-size:28px">📄</span>${esc(f.f.name.slice(0,18))}</div>`:`<img src="${f.url}">`).join("")}</div></div>
      ${state==="busy"?`<div class="banner" style="margin-top:12px">🔍 AI 辨識中，約 10～40 秒，請稍候…</div>`:""}${msg?`<div class="banner err" style="margin-top:12px">${esc(msg)}</div>`:""}
      <div class="hint" style="margin-top:10px">照片／PDF 只用來辨識，不會存進系統。辨識結果會先讓你確認，勾選後才會匯入。</div>`;
    if(state==="review"){
      const mem=M.c.family?famMembers(M.c.family):[M.c];
      body=`${data&&data.parser==="text"?`<div class="banner" style="background:#eef7f8;border-color:#c8e3e7;color:#0b6370">📄 已直接讀取 PDF 原文（不經 AI），保單號碼、主附約、幣別都照原檔，共 ${(data.policies||[]).length} 張保單。</div>`:""}${data&&data._moved?`<div class="banner err">⚠ 有 ${data._moved} 項被辨識成同一張保單的第二個主約，已拆成獨立一列，保單號碼請匯入後確認。</div>`:""}
      <label class="repopt" style="margin-bottom:10px"><input type="checkbox" id="syncMode" ${syncMode?"checked":""}><span><b>以這份檔案為準，修正舊資料</b><small>同商品＋同投保日期的舊資料會改成檔案上的保單號碼、幣別、主附約；重複的合併成一筆；檔案上這幾張保單號碼底下多出來的舊項目會移除。保障明細、備註會保留。</small></span></label>
      <div class="banner" style="background:#eef6ff;border-color:#c9def5;color:#1f4f80">共辨識 ${groups.length} 位被保險人、${flat.length} 項保單。系統已依姓名對應到${M.c.family?"「"+esc(M.c.family)+"」的成員":"客戶"}，請確認每位要匯入到誰。</div>
      ${groups.map((g,gi)=>`<div class="scangrp"><div class="sgh"><span>被保險人:</span><b style="background:#ffe2b8;padding:2px 10px;font-size:16px">${esc(g.name||"（未辨識）")}</b><span class="sub">${g.items.length} 項</span><span class="sp"></span>
        <label class="sub">匯入到 <select class="inp scantarget" data-g="${gi}" style="width:auto;display:inline-block">
          ${mem.map(x=>`<option value="${x.id}" ${g.target===x.id?"selected":""}>${esc(x.name)}（${esc(relName(x))}${x.id===M.c.id?"・目前客戶":""}）</option>`).join("")}
          ${S.clients.filter(x=>!mem.some(m=>m.id===x.id)&&x.name===g.name).map(x=>`<option value="${x.id}" ${g.target===x.id?"selected":""}>${esc(x.name)}（${x.family?esc(x.family):"未分家庭"}）</option>`).join("")}
          <option value="__new" ${g.target==="__new"?"selected":""}>＋ 新增「${esc(g.name||"新成員")}」為家庭成員</option><option value="__skip" ${g.target==="__skip"?"selected":""}>不匯入</option></select></label></div>
        ${sheetHtml(M.c,g.items,{check:true})}${g.cov?`<div class="hint">＋ 保障總覽明細 ${Object.keys(g.cov).length} 項</div>`:""}</div>`).join("")}
      <div class="hint">辨識結果可能有誤，匯入後點該列即可修改。同保單號碼＋同商品名稱的舊資料會被更新。</div>`;
    }
    box.innerHTML=`<div class="mask"><div class="modal" style="max-width:980px"><div class="mh"><b>📷 拍照／PDF 匯入保單</b><button class="btn ghost x" data-x>✕</button></div><div class="mb">${body}</div>
      <div class="mf">${state==="review"?`<button class="btn" data-again>重新選照片</button><button class="btn p" data-import>匯入勾選的保單</button>`:`<button class="btn" data-x>取消</button><button class="btn p" data-go ${files.length&&state!=="busy"?"":"disabled"}>${state==="busy"?"辨識中…":"開始辨識"}</button>`}</div></div></div>`;
    box.querySelectorAll("[data-x]").forEach(b=>b.onclick=close);
    const fi=box.querySelector("#scanFile");if(fi)fi.onchange=()=>{files=[...fi.files].slice(0,6).map(f=>{const pdf=f.type==="application/pdf"||/\.pdf$/i.test(f.name);return {f,pdf,url:pdf?"":URL.createObjectURL(f)}});draw("pick")};
    const go=box.querySelector("[data-go]");if(go)go.onclick=async()=>{
      draw("busy");
      try{const blobs=[];const direct=!!(window.StarkAI&&typeof getCfg==="function"&&getCfg());const textOnly=files.every(x=>x.pdf);for(const x of files){if(textOnly&&!direct)break;if(x.pdf){if(direct)blobs.push(x.f.type==="application/pdf"?x.f:new Blob([x.f],{type:"application/pdf"}));else for(const b of await pdfToImages(x.f))blobs.push(b)}else blobs.push(await shrink(x.f))}
        data=await tryTextParse(files);if(!data){if(textOnly&&!direct&&!blobs.length)for(const x of files)for(const b of await pdfToImages(x.f))blobs.push(b);data=await aiExtract(blobs)}syncMode=data.parser==="text";const moved=enforceOneMain(data);data._moved=moved;
        flat=[];(data.policies||[]).forEach(pp=>(pp.items||[]).forEach(it=>{flat.push(Object.assign({},it,{_i:flat.length,id:"tmp"+flat.length,policyNo:pp.policyNo||"",holder:pp.holder||"",payMethod:pp.payMethod||"",company:pp.company||data.company||"",freq:({"年":12,"年繳":12,"半年":6,"半年繳":6,"季":3,"季繳":3,"月":1,"月繳":1,"躉繳":0,"躉":0})[it.freq]??12,status:"有效"}))}));
        flat.forEach((it,i)=>{const pp=(data.policies||[]).find(q=>(q.items||[]).length&&q.policyNo===it.policyNo)||{};it.insured=String(it.insured||pp.insured||data.insured||"").trim()});holderToMain(flat);
        const covs=Array.isArray(data.coverageByInsured)?data.coverageByInsured.slice():[];if(data.coverage&&typeof data.coverage==="object"&&Object.keys(data.coverage).length)covs.push({insured:data.insured||"",coverage:data.coverage});
        const gm={};groups=[];const addG=n=>{if(!gm[n]){gm[n]={name:n,items:[],cov:null};groups.push(gm[n])}return gm[n]};
        flat.forEach(it=>addG(it.insured).items.push(it));covs.forEach(cv=>{if(cv&&cv.coverage&&Object.keys(cv.coverage).length){const g=addG(String(cv.insured||"").trim());g.cov=Object.assign(g.cov||{},cv.coverage)}});
        if(!groups.length)throw new Error("JSON: 沒有找到保單");
        const mem=M.c.family?famMembers(M.c.family):[M.c];
        groups.forEach(g=>{const m=mem.find(x=>x.name===g.name)||S.clients.find(x=>x.name===g.name);g.target=m?m.id:((groups.length===1||!g.name)?M.c.id:"__new")});
        draw("review");
      }catch(e){draw("pick",scanErr(e))}
    };
    const ag=box.querySelector("[data-again]");if(ag)ag.onclick=()=>{files=[];draw("pick")};
    const im=box.querySelector("[data-import]");if(im)im.onclick=async()=>{
      const on=new Set([...box.querySelectorAll(".scanchk")].filter(x=>x.checked).map(x=>+x.dataset.i));
      box.querySelectorAll(".scantype").forEach(sel=>{flat[+sel.dataset.i].type=sel.value});
      box.querySelectorAll(".scantarget").forEach(sel=>{groups[+sel.dataset.g].target=sel.value});
      if(!on.size&&!groups.some(g=>g.cov&&g.target!=="__skip")){toast("沒有勾選任何保單");return}
      const sm=box.querySelector("#syncMode");syncMode=!!(sm&&sm.checked);
      let added=0,upd=0,cd=0,rm=0;const touched=new Map();const names=[];
      const ensureFam=async()=>{if(!M.c.family){M.c.family=M.c.name+"家";M.c.relation=M.c.relation||"戶長"}};
      for(const g of groups){if(g.target==="__skip")continue;let tgt;
        if(g.target==="__new"){await ensureFam();tgt={id:uid(),type:"client",name:g.name||"新成員",family:M.c.family,relation:"其他",stage:"已成交",tags:[],policies:[],logs:[],services:[]};}
        else tgt=g.target===M.c.id?M.c:(touched.get(g.target)||clone(cById(g.target)));
        if(!tgt)continue;touched.set(tgt.id,tgt);tgt.policies=tgt.policies||[];names.push(tgt.name);
        if(!tgt.birthday&&data.births&&data.births[g.name])tgt.birthday=data.births[g.name];
        applyDeathYears(tgt,data,g.name,groups.length);
        const used=new Set();const fileNos=new Set(g.items.filter(it=>on.has(it._i)&&it.policyNo).map(it=>it.policyNo));
        g.items.filter(it=>on.has(it._i)).forEach(it=>{const cov={};Object.keys(it.cov||{}).forEach(k=>{if(COV.some(x=>x.k===k)&&num(it.cov[k])>0)cov[k]=num(it.cov[k])});
        const np={company:it.company||data.company||"",product:it.product||"",type:PTYPES.includes(it.type)?it.type:"其他",policyNo:it.policyNo,holder:it.holder,payMethod:it.payMethod,rider:!!it.rider,target:it.target||"本人",start:/^\d{4}-\d{2}-\d{2}$/.test(it.start||"")?it.start:"",payYears:num(it.payYears)||"",freq:it.freq,premium:it.premium===""||it.premium==null?"":num(it.premium),sumText:it.sumText||"",beneficiary:it.beneficiary||"",status:"有效",cov,note:"",currency:it.currency==="USD"?"USD":"TWD",listPremium:it.listPremium===""||it.listPremium==null?"":num(it.listPremium),covd:(()=>{const o={};Object.keys(it.covd||{}).forEach(k=>{const v=String(it.covd[k]||"").trim();if(v&&COVD_KEYS.includes(k))o[k]=v});return o})()};
        if(it.payTo)np.payTo=it.payTo;if(it.note)np.note=it.note;
        if(syncMode){const k=polKey(np);const same=tgt.policies.filter(p=>!used.has(p.id)&&polKey(p)===k);
          if(same.length){const ex=same[0];const keep={cov:Object.keys(np.cov).length?np.cov:ex.cov,covd:Object.keys(np.covd).length?np.covd:ex.covd,note:np.note||ex.note,type:ex.type&&ex.type!=="其他"?ex.type:np.type};
            Object.assign(ex,np,keep);used.add(ex.id);upd++;const dup=new Set(same.slice(1).map(p=>p.id));if(dup.size){tgt.policies=tgt.policies.filter(p=>!dup.has(p.id));rm+=dup.size}}
          else{const n=Object.assign({id:"p"+uid()},np);tgt.policies.push(n);used.add(n.id);added++}
          return}
        const ex=tgt.policies.find(p=>p.policyNo&&p.policyNo===np.policyNo&&p.product===np.product);
        if(ex){Object.assign(ex,np);upd++}else{tgt.policies.push(Object.assign({id:"p"+uid()},np));added++}});
        if(syncMode){const before=tgt.policies.length;tgt.policies=tgt.policies.filter(p=>used.has(p.id)||!fileNos.has(String(p.policyNo||"").trim()));rm+=before-tgt.policies.length}
        if(g.cov){tgt.covDetail=tgt.covDetail||{};Object.keys(g.cov).forEach(k=>{const v=String(g.cov[k]||"").trim();if(v&&COVD_KEYS.includes(k)){tgt.covDetail[k]=v;cd++}})}
      }
      for(const t of touched.values())snapDeathStatus(t);
      for(const [id,t] of touched){if(id!==M.c.id)await saveClient(t)}
      await commitM();close();M.tab=M.c.family&&touched.size>1?"fam":"pol";drawModal();
      toast(`已匯入 ${added} 筆${upd?`、更新 ${upd} 筆`:""}${rm?`、移除重複／錯置 ${rm} 筆`:""}${cd?`、保障明細 ${cd} 項`:""}｜${[...new Set(names)].join("、")}`);
    };
  };
  draw("pick");
}


/* ========== 批次匯入保單 PDF（整個資料夾一次匯入，依檔名「某某(家庭)」分家庭） ========== */
let _jszip=null;function loadJsZip(){if(_jszip)return _jszip;_jszip=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";sc.onload=()=>res(window.JSZip);sc.onerror=()=>{_jszip=null;rej(new Error("ZIP 元件載入失敗"))};document.head.appendChild(sc)});return _jszip}
async function expandBulkFiles(list){const out=[];for(const f of list){if(/\.zip$/i.test(f.name)){const Z=await loadJsZip();const z=await Z.loadAsync(f);for(const n of Object.keys(z.files)){const e=z.files[n];if(!e.dir&&/\.pdf$/i.test(n)&&!/__MACOSX/.test(n)){const b=await e.async("blob");out.push(new File([b],n.split("/").pop(),{type:"application/pdf"}))}}}else if(/\.pdf$/i.test(f.name)||f.type==="application/pdf")out.push(f)}return out}
function bulkHeadName(fn){const m=String(fn||"").replace(/\.pdf$/i,"").match(/^(.+?)[（(](家庭|個人)[)）]/);return m?m[1].trim():""}
function bulkNp(it,data){const cov={};Object.keys(it.cov||{}).forEach(k=>{if(COV.some(x=>x.k===k)&&num(it.cov[k])>0)cov[k]=num(it.cov[k])});
  const np={company:it.company||data.company||"",product:it.product||"",type:PTYPES.includes(it.type)?it.type:"其他",policyNo:it.policyNo,holder:it.holder,payMethod:it.payMethod,rider:!!it.rider,target:it.target||"本人",start:/^\d{4}-\d{2}-\d{2}$/.test(it.start||"")?it.start:"",payYears:num(it.payYears)||"",freq:it.freq,premium:it.premium===""||it.premium==null?"":num(it.premium),sumText:it.sumText||"",beneficiary:it.beneficiary||"",status:"有效",cov,note:"",currency:it.currency==="USD"?"USD":"TWD",listPremium:it.listPremium===""||it.listPremium==null?"":num(it.listPremium),covd:(()=>{const o={};Object.keys(it.covd||{}).forEach(k=>{const v=String(it.covd[k]||"").trim();if(v&&COVD_KEYS.includes(k))o[k]=v});return o})()};
  if(it.payTo)np.payTo=it.payTo;if(it.note)np.note=it.note;return np}
async function bulkImportOne(file,stat){
  const pages=await pdfTextPages(file);const txt=pages.map(p=>p.map(i=>i.s).join("")).join("");
  if(!/保\s*單\s*號\s*碼/.test(txt)||!/投保日期/.test(txt))throw new Error("不是保單明細格式");
  const data=parsePolicyReportPages(pages);if(!data.policies.length)throw new Error("讀不到保單");enforceOneMain(data);
  const flat=[];data.policies.forEach(pp=>(pp.items||[]).forEach(it=>flat.push(Object.assign({},it,{policyNo:pp.policyNo||"",holder:pp.holder||"",payMethod:pp.payMethod||"",company:pp.company||data.company||"",insured:String(it.insured||pp.insured||data.insured||"").trim(),freq:({"年":12,"年繳":12,"半年":6,"半年繳":6,"季":3,"季繳":3,"月":1,"月繳":1,"躉繳":0,"躉":0})[it.freq]??12}))));
  holderToMain(flat);const groups={};flat.forEach(it=>{(groups[it.insured]=groups[it.insured]||{items:[],cov:null}).items.push(it)});
  const covs=Array.isArray(data.coverageByInsured)?data.coverageByInsured.slice():[];if(data.coverage&&Object.keys(data.coverage).length)covs.push({insured:data.insured||"",coverage:data.coverage});
  covs.forEach(cv=>{if(cv&&cv.coverage&&Object.keys(cv.coverage).length){const n=String(cv.insured||"").trim();const g=groups[n]=groups[n]||{items:[],cov:null};g.cov=Object.assign(g.cov||{},cv.coverage)}});
  const names=Object.keys(groups).filter(Boolean);let head=bulkHeadName(file.name);if(!head)head=names[0]||"";if(!head)throw new Error("沒有姓名");
  let hc=S.clients.find(c=>c.name===head&&isHead(c))||S.clients.find(c=>c.name===head);
  const fam=(hc&&hc.family)||head+"家";const touched=new Map();
  const get=n=>{if(touched.has(n))return touched.get(n);let c=S.clients.find(x=>x.family===fam&&x.name===n)||(n===head?hc:null)||S.clients.find(x=>x.name===n&&!x.family);
    if(c)c=clone(c);else{c={id:uid(),type:"client",name:n,relation:n===head?"戶長":"其他",stage:"已成交",tags:[],policies:[],logs:[],services:[]};stat.newC++}
    if(!c.family)c.family=fam;if(n===head&&!c.relation)c.relation="戶長";c.policies=c.policies||[];touched.set(n,c);return c};
  get(head);
  for(const n of Object.keys(groups)){const g=groups[n];const tgt=get(n||head);if(!tgt.birthday&&data.births&&data.births[n])tgt.birthday=data.births[n];applyDeathYears(tgt,data,n,Object.keys(groups).length);
    const used=new Set();const fileNos=new Set(g.items.filter(it=>it.policyNo).map(it=>it.policyNo));
    g.items.forEach(it=>{const np=bulkNp(it,data);const k=polKey(np);const same=tgt.policies.filter(p=>!used.has(p.id)&&polKey(p)===k);
      if(same.length){const ex=same[0];const keep={cov:Object.keys(np.cov).length?np.cov:ex.cov,covd:Object.keys(np.covd).length?np.covd:ex.covd,note:np.note||ex.note,type:ex.type&&ex.type!=="其他"?ex.type:np.type};Object.assign(ex,np,keep);used.add(ex.id);stat.upd++;const dup=new Set(same.slice(1).map(p=>p.id));if(dup.size)tgt.policies=tgt.policies.filter(p=>!dup.has(p.id))}
      else{const x=Object.assign({id:"p"+uid()},np);tgt.policies.push(x);used.add(x.id);stat.add++}});
    tgt.policies=tgt.policies.filter(p=>used.has(p.id)||!fileNos.has(String(p.policyNo||"").trim()));
    if(g.cov){tgt.covDetail=tgt.covDetail||{};Object.keys(g.cov).forEach(k=>{const v=String(g.cov[k]||"").trim();if(v&&COVD_KEYS.includes(k))tgt.covDetail[k]=v})}}
  for(const c of touched.values()){snapDeathStatus(c);await saveClient(c)}
  return {fam,members:[...touched.keys()],n:flat.length}}
async function runBulkPdf(list,onp){const files=await expandBulkFiles(list);const stat={add:0,upd:0,newC:0,ok:0,fail:[]};const log=[];
  for(let i=0;i<files.length;i++){const f=files[i];onp&&onp(i,files.length,f.name);try{const r=await bulkImportOne(f,stat);stat.ok++;log.push("✓ "+r.fam+"："+r.members.join("、")+"（"+r.n+" 項）")}catch(e){stat.fail.push(f.name);log.push("✗ "+f.name+"："+(e.message||e))}}
  onp&&onp(files.length,files.length,"");return {stat,log,total:files.length}}
function openBulkPdf(){const box=document.createElement("div");document.getElementById("modalRoot").appendChild(box);
  const close=()=>{box.remove();render()};
  box.innerHTML=`<div class="mask"><div class="modal" style="max-width:720px"><div class="mh"><b>📂 批次匯入保單 PDF</b><button class="btn ghost x" data-x>✕</button></div><div class="mb" id="bkBody">
    <div class="banner" style="background:#eef7f8;border-color:#c8e3e7;color:#0b6370">一次選取整個資料夾的保單明細 PDF（可多選，或直接選雲端下載的 .zip）。系統依檔名「<b>王小明(家庭)</b>」建立／對應家庭，被保險人自動成為家庭成員；同一張保單會以檔案為準更新，不會重複。</div>
    <input type="file" id="bkFile" multiple accept="application/pdf,.pdf,.zip" class="inp" style="margin-top:10px"><div class="hint" id="bkInfo"></div></div>
    <div class="mf"><button class="btn" data-x>關閉</button><button class="btn p" id="bkGo" disabled>開始匯入</button></div></div></div>`;
  box.querySelectorAll("[data-x]").forEach(b=>b.onclick=close);const fi=box.querySelector("#bkFile"),go=box.querySelector("#bkGo");
  fi.onchange=()=>{box.querySelector("#bkInfo").textContent=`已選 ${fi.files.length} 個檔案`;go.disabled=!fi.files.length};
  go.onclick=async()=>{go.disabled=true;const body=box.querySelector("#bkBody");
    const r=await runBulkPdf([...fi.files],(i,n,nm)=>{body.innerHTML=`<div class="banner">處理中 ${i}/${n}… ${esc(nm)}</div><div style="height:8px;background:#e5eef0;border-radius:4px"><div style="height:8px;width:${n?Math.round(i/n*100):0}%;background:#0f7c8a;border-radius:4px"></div></div>`});
    body.innerHTML=`<div class="banner" style="background:#eef7f8;border-color:#c8e3e7;color:#0b6370">完成：${r.stat.ok}/${r.total} 個檔案，新增保單 ${r.stat.add} 筆、更新 ${r.stat.upd} 筆、新建客戶 ${r.stat.newC} 位${r.stat.fail.length?`，<b style="color:#b33">${r.stat.fail.length} 個失敗</b>（可改用客戶頁的「拍照／PDF 匯入」以 AI 辨識）`:""}。</div><div style="max-height:46vh;overflow:auto;font-size:13px;line-height:1.7">${r.log.map(esc).join("<br>")}</div>`;
    toast(`批次匯入完成：${r.stat.ok} 個檔案`)};
}
