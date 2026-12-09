// Stark業務助理（LINE 官方帳號後端）
// 資料放在 Firestore 的 assistant/{LINE userId} 底下，每個人只看得到自己的資料。
// 前端（瀏覽器）不能直接讀寫 assistant/**，一律經過這裡的程式並驗證 LINE 身分。
'use strict';
const crypto = require('crypto');
const { onRequest } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret, defineString } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');
const P = require('./parse');
const F = require('./flex');
const S = require('./sources');
const V = require('./vision');

admin.initializeApp();
const db = admin.firestore();

const LINE_CHANNEL_SECRET = defineSecret('ASSIST_LINE_CHANNEL_SECRET');
const LINE_ACCESS_TOKEN = defineSecret('ASSIST_LINE_ACCESS_TOKEN');
const INVITE_CODE = defineSecret('ASSIST_INVITE_CODE');
const LOGIN_CHANNEL_ID = defineString('ASSIST_LOGIN_CHANNEL_ID', { default: '' });
const LIFF_ID = defineString('ASSIST_LIFF_ID', { default: '' });
const REGION = 'asia-east1';
const MAX_ITEMS = 2000; // 每人每種資料上限，防濫用

const liffUrl = () => (LIFF_ID.value() ? `https://liff.line.me/${LIFF_ID.value()}` : '');
const userRef = (uid) => db.collection('assistant').doc(uid);
const col = (uid, name) => userRef(uid).collection(name);

// ---------- LINE API ----------
async function lineApi(path, body) {
  const res = await fetch(`https://api.line.me/v2/bot/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${LINE_ACCESS_TOKEN.value()}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) logger.warn('LINE API', path, res.status, (await res.text()).slice(0, 300));
  return res.ok;
}
const reply = (token, messages) => lineApi('message/reply', { replyToken: token, messages: [].concat(messages).slice(0, 5) });
const push = (to, messages) => lineApi('message/push', { to, messages: [].concat(messages).slice(0, 5) });

function verifySignature(rawBody, signature) {
  if (!signature) return false;
  const mac = crypto.createHmac('sha256', LINE_CHANNEL_SECRET.value()).update(rawBody).digest();
  const sig = Buffer.from(signature, 'base64');
  return sig.length === mac.length && crypto.timingSafeEqual(sig, mac);
}

// ---------- 資料查詢 ----------
async function listAll(uid, name) {
  const snap = await col(uid, name).limit(MAX_ITEMS).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
// 已綁定 STARK CRM 的人：把 CRM 客戶的生日一起拿來（唯讀，只取姓名和生日）
async function crmBirthdays(uid) {
  const u = (await userRef(uid).get()).data() || {};
  if (!u.crmUid) return [];
  const m = await db.collection('members').doc(u.crmUid).get();
  if (!m.exists || m.data().active !== true) return []; // CRM 帳號被停用就不讀
  const cacheRef = userRef(uid).collection('cache').doc('crmBirthdays');
  const c = await cacheRef.get();
  if (c.exists && c.data().crmUid === u.crmUid && Date.now() - c.data().at < 12 * 3600e3) return c.data().items;
  const items = await readCrmBirthdays(u.crmUid);
  await cacheRef.set({ crmUid: u.crmUid, at: Date.now(), items }); // 快取 12 小時，省 CRM 讀取次數
  return items;
}
async function readCrmBirthdays(crmUid) {
  const u = { crmUid };
  const snap = await db.collection('users').doc(u.crmUid).collection('items').where('type', '==', 'client').select('name', 'birthday').limit(5000).get();
  const out = [];
  snap.docs.forEach((d) => {
    const x = d.data(); const mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(x.birthday || '');
    if (mm && x.name) out.push({ id: 'crm_' + d.id, name: String(x.name).slice(0, 20), year: +mm[1], month: +mm[2], day: +mm[3], src: 'crm' });
  });
  return out;
}
async function allBirthdays(uid) {
  const [own, crm] = await Promise.all([listAll(uid, 'birthdays'), crmBirthdays(uid).catch((e) => { logger.warn('crm read', e); return []; })]);
  const seen = new Set(own.map((b) => `${b.name}|${b.month}|${b.day}`));
  return own.concat(crm.filter((b) => !seen.has(`${b.name}|${b.month}|${b.day}`)));
}
async function openItems(uid, name) {
  const snap = await col(uid, name).where('done', '==', false).limit(MAX_ITEMS).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
async function addItem(uid, name, data) {
  const cnt = (await col(uid, name).count().get()).data().count;
  if (cnt >= MAX_ITEMS) throw new Error('資料已達上限');
  const ref = await col(uid, name).add({ ...data, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  return ref.id;
}

function carsWithLeft(cars, now) {
  const t = P.todayStr(now);
  return cars.map((c) => ({ ...c, left: P.daysBetween(t, c.due) })).sort((a, b) => a.due.localeCompare(b.due));
}
function carsInMonth(cars, offset, now) {
  const t = P.today(now);
  const d = new Date(Date.UTC(t.y, t.m - 1 + offset, 1));
  const key = `${d.getUTCFullYear()}-${P.pad(d.getUTCMonth() + 1)}`;
  return carsWithLeft(cars, now).filter((c) => c.due.startsWith(key));
}
function bdaysWithLeft(bdays, now) {
  const t = P.today(now); const ts = P.todayStr(now);
  return bdays.map((b) => {
    let y = t.y;
    if (b.month < t.m || (b.month === t.m && b.day < t.d)) y += 1;
    const d = (b.month === 2 && b.day === 29 && !(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))) ? 28 : b.day;
    return { ...b, left: P.daysBetween(ts, P.ymd(y, b.month, d)) };
  }).sort((a, b) => a.left - b.left);
}

async function getFx() {
  const ref = db.collection('assistantCache').doc('fx');
  const snap = await ref.get();
  if (snap.exists && Date.now() - snap.data().at < 10 * 60e3) return snap.data();
  const fx = await S.fetchFx();
  const data = { ...fx, at: Date.now() };
  await ref.set(data);
  return data;
}
async function getNews() {
  const ref = db.collection('assistantCache').doc('news');
  const snap = await ref.get();
  if (snap.exists && Date.now() - snap.data().at < 60 * 60e3) return snap.data().items;
  const items = await S.fetchNews();
  await ref.set({ items, at: Date.now() });
  return items;
}
const dateLabel = (now = new Date()) => { const t = P.today(now); const w = '日一二三四五六'[new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay()]; return `${t.m}/${t.d}（${w}）`; };

// ---------- 開通 ----------
async function ensureMember(uid) {
  const snap = await userRef(uid).get();
  return snap.exists && snap.data().active === true;
}

// ---------- 文字指令 ----------
async function handleText(uid, text) {
  const s = text.trim();
  const now = new Date();
  if (/^(說明|help|用法|\?|？)$/i.test(s)) return F.textMsg(F.HELP);
  if (s.startsWith('車險 ')) {
    const r = P.parseCar(s, now); if (r.error) return F.textMsg(r.error);
    const id = await addItem(uid, 'cars', { ...r.car, done: false }); return F.carSaved(r.car, id);
  }
  if (s.startsWith('生日 ')) {
    const r = P.parseBirthday(s); if (r.error) return F.textMsg(r.error);
    const id = await addItem(uid, 'birthdays', r.birthday); return F.birthdaySaved(r.birthday, id);
  }
  if (s.startsWith('待辦 ')) {
    const r = P.parseTodo(s, now); if (r.error) return F.textMsg(r.error);
    const id = await addItem(uid, 'todos', { ...r.todo, done: false }); return F.todoSaved(r.todo, id);
  }
  let m = s.match(/^匯率提醒\s+(\S+)\s+([\d.]+)\s*(以下|以上)?$/);
  if (m) {
    const cur = P.CUR[m[1]] || (/^[A-Z]{3}$/.test(m[1]) ? m[1] : null);
    const target = parseFloat(m[2]);
    if (!cur || !(target > 0)) return F.textMsg('格式：匯率提醒 美元 32 以下');
    const cond = m[3] || '以下';
    await addItem(uid, 'fxAlerts', { cur, side: 'sell', target, cond, active: true, lastHit: null });
    return F.textMsg(`好，${P.CUR_NAME[cur] || cur}（台幣換外幣，看銀行賣出）${cond === '以下' ? '跌到' : '漲到'} ${target} ${cond}時通知你。\n銀行營業時間每 30 分鐘檢查一次。`);
  }
  if (s === '本月車險' || s === '下個月車險') {
    const cars = (await listAll(uid, 'cars')).filter((c) => !c.done);
    return F.carList(s, carsInMonth(cars, s === '本月車險' ? 0 : 1, now), liffUrl(), { withDone: true });
  }
  if (s === '車險名冊' || s === '車險') {
    const cars = carsWithLeft((await listAll(uid, 'cars')).filter((c) => !c.done), now);
    return F.carList('車險名冊', cars, liffUrl(), { withDone: true });
  }
  if (s === '本月生日') {
    const t = P.today(now);
    const list = bdaysWithLeft(await allBirthdays(uid), now).filter((b) => b.month === t.m).sort((a, b) => a.day - b.day);
    return F.birthdayList(`${t.m} 月生日`, list, liffUrl());
  }
  if (s === '生日名冊') {
    return F.birthdayList('生日名冊（近期優先）', bdaysWithLeft(await allBirthdays(uid), now), liffUrl());
  }
  if (s === '待辦' || s === '待辦事項') {
    const todos = (await listAll(uid, 'todos')).filter((t) => !t.done)
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '').localeCompare(b.time || ''));
    return F.todoList('待辦事項', todos, liffUrl());
  }
  if (s === '匯率') {
    try { return F.fxCard(await getFx()); } catch (e) { logger.warn(e); return F.textMsg('匯率暫時抓不到，等一下再試'); }
  }
  if (s === '早報') {
    try { return F.newsCard(await getNews(), dateLabel(now)); } catch (e) { logger.warn(e); return F.textMsg('新聞暫時抓不到，等一下再試'); }
  }
  if (s === '開啟早報' || s === '關閉早報') {
    await userRef(uid).set({ settings: { newsOn: s === '開啟早報' } }, { merge: true });
    return F.textMsg(s === '開啟早報' ? '好，每天早上 8 點的提醒會附上早報。' : '好，早報關掉了，想看隨時打「早報」。');
  }
  return F.textMsg('我看不懂這句，打「說明」看用法。');
}

async function handlePostback(uid, data) {
  const q = new URLSearchParams(data);
  const id = q.get('id'); const act = q.get('act');
  if (!id || !/^[A-Za-z0-9]{10,40}$/.test(id)) return F.textMsg('這個按鈕已失效');
  if (act === 'okCar' || act === 'noCar') {
    const pref = col(uid, 'pending').doc(id);
    // 用交易讀取並刪除，連按兩下也只會建一筆
    const p = await db.runTransaction(async (tx) => {
      const ps = await tx.get(pref);
      if (!ps.exists) return null;
      tx.delete(pref);
      return ps.data();
    });
    if (!p) return F.textMsg('這張辨識結果已經處理過或過期了');
    if (act === 'noCar') return F.textMsg('好，已取消');
    if (Date.now() - (p.at || 0) > PENDING_TTL) return F.textMsg('這張辨識結果已過期，請重新傳照片');
    if (!p.type || !p.due || !p.name || !p.plate) return F.textMsg('資料不完整，請用文字補建');
    const car = { name: p.name, type: p.type, plate: p.plate, due: p.due };
    const cid = await addItem(uid, 'cars', { ...car, done: false, source: 'photo' });
    return F.carSaved(car, cid);
  }
  const map = { delCar: ['cars', 'del'], doneCar: ['cars', 'done'], delBday: ['birthdays', 'del'], delTodo: ['todos', 'del'], doneTodo: ['todos', 'done'] };
  const hit = map[act]; if (!hit) return F.textMsg('這個按鈕已失效');
  const ref = col(uid, hit[0]).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return F.textMsg('這筆資料已經不在了');
  if (hit[1] === 'del') { await ref.delete(); return F.textMsg('已刪除'); }
  await ref.update({ done: true, doneAt: admin.firestore.FieldValue.serverTimestamp() });
  return F.textMsg('已標記完成');
}

// ---------- 拍照辨識 ----------
const MAX_PHOTO = 10 * 1024 * 1024;
const PENDING_TTL = 24 * 3600e3;
async function handleImage(uid, messageId) {
  // 每人每天最多 50 張（用交易計數，連傳多張也不會超過）
  const today = P.todayStr();
  const uref = userRef(uid);
  const allowed = await db.runTransaction(async (tx) => {
    const u = (await tx.get(uref)).data() || {};
    const used = u.photoDay === today ? (u.photoCount || 0) : 0;
    if (used >= 50) return false;
    tx.set(uref, { photoDay: today, photoCount: used + 1 }, { merge: true });
    return true;
  });
  if (!allowed) return F.textMsg('今天辨識的照片已達 50 張上限，明天再試');
  const res = await fetch(`https://api-data.line.me/v2/bot/message/${encodeURIComponent(messageId)}/content`, { headers: { Authorization: `Bearer ${LINE_ACCESS_TOKEN.value()}` }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) return F.textMsg('照片下載失敗，請再傳一次');
  const mime = (res.headers.get('content-type') || '').split(';')[0];
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mime)) return F.textMsg('請傳照片（JPG 或 PNG）');
  if (+res.headers.get('content-length') > MAX_PHOTO) return F.textMsg('照片太大了，請傳 10MB 以下的照片');
  // 邊下載邊算大小，超過就停（照片只在記憶體裡辨識，不存檔）
  const chunks = []; let size = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_PHOTO) { await reader.cancel(); return F.textMsg('照片太大了，請傳 10MB 以下的照片'); }
    chunks.push(value);
  }
  const buf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  let c;
  try { c = await V.readCarPhoto(buf, mime); } catch (e) { logger.warn('vision failed', e.message); return F.textMsg('照片辨識失敗，請拍清楚一點再傳一次，或直接用文字建檔'); }
  if (!c.name && !c.plate && !c.due) return F.textMsg('這張照片看不出車險資料，請拍保單、強制險證或續保通知');
  // 清掉超過 24 小時沒處理的辨識結果（不讓姓名車牌一直留著）
  const old = await col(uid, 'pending').where('at', '<', Date.now() - PENDING_TTL).limit(50).get();
  await Promise.all(old.docs.map((d) => d.ref.delete()));
  const pref = await col(uid, 'pending').add({ name: c.name, plate: c.plate, type: c.type || null, due: c.due || null, at: Date.now() });
  return F.carRecognized(c, pref.id);
}

// ---------- Webhook ----------
exports.assistantWebhook = onRequest({ region: REGION, secrets: [LINE_CHANNEL_SECRET, LINE_ACCESS_TOKEN, INVITE_CODE], maxInstances: 5, timeoutSeconds: 60, memory: '512MiB' }, async (req, res) => {
  if (req.method !== 'POST' || !verifySignature(req.rawBody, req.get('x-line-signature'))) { res.status(403).send('forbidden'); return; }
  // Cloud Functions v2 送出回應後會限制 CPU，所以先處理完所有事件再回 200
  const events = (req.body && req.body.events) || [];
  for (const ev of events) {
    try {
      const uid = ev.source && ev.source.userId;
      if (!uid || ev.source.type !== 'user') continue; // 只在一對一聊天使用
      if (ev.type === 'follow') {
        await reply(ev.replyToken, F.textMsg('歡迎使用 Stark業務助理！\n請先輸入開通碼：開通 你的開通碼'));
        continue;
      }
      const member = await ensureMember(uid);
      if (ev.type === 'message' && ev.message.type === 'text') {
        const t = ev.message.text.trim();
        // 「開通 碼」或還沒開通的人直接打碼都可以
        const m = t.match(/^開通\s*(\S+)$/) || (!member && /^[A-Za-z0-9_\-]{4,40}$/.test(t) ? [t, t] : null);
        if (m) {
          const u = (await userRef(uid).get()).data() || {};
          if (u.lockedUntil && u.lockedUntil > Date.now()) { await reply(ev.replyToken, F.textMsg('輸入錯誤太多次，請 15 分鐘後再試。')); continue; }
          const a = Buffer.from(m[1], 'utf8'), b = Buffer.from(INVITE_CODE.value(), 'utf8');
          const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
          if (!ok) {
            const fails = (u.failCount || 0) + 1;
            await userRef(uid).set(fails >= 5 ? { failCount: 0, lockedUntil: Date.now() + 15 * 60e3 } : { failCount: fails }, { merge: true });
          }
          if (ok) {
            await userRef(uid).set({ active: true, failCount: 0, activatedAt: admin.firestore.FieldValue.serverTimestamp(), settings: { remindDays: 30, newsOn: false } }, { merge: true });
            await reply(ev.replyToken, F.textMsg('開通成功！\n\n' + F.HELP));
          } else {
            await reply(ev.replyToken, F.textMsg('開通碼不對，請跟老蔡確認。'));
          }
          continue;
        }
        if (!member) { await reply(ev.replyToken, F.textMsg('請先輸入開通碼（直接打開通碼就可以）')); continue; }
        await reply(ev.replyToken, await handleText(uid, t));
      } else if (ev.type === 'message' && ev.message.type === 'image' && member) {
        await reply(ev.replyToken, await handleImage(uid, ev.message.id));
      } else if (ev.type === 'postback' && member) {
        await reply(ev.replyToken, await handlePostback(uid, ev.postback.data || ''));
      }
    } catch (e) {
      logger.error('event failed', e);
      if (ev.replyToken) await reply(ev.replyToken, F.textMsg('出了一點問題，請再試一次。')).catch(() => {});
    }
  }
  res.status(200).send('ok');
});

// ---------- 每天 8:00 推播（有東西才推，省推播額度） ----------
// 車險只在到期前「提醒天數、14、7、3、1、0 天」和過期當週的第 1、3 天推，不要天天推同一張
const carMilestone = (left, days) => [days, 14, 7, 3, 1, 0, -1, -3].includes(left) && left <= days;
exports.assistantDaily = onSchedule({ region: REGION, schedule: '0 8 * * *', timeZone: 'Asia/Taipei', secrets: [LINE_ACCESS_TOKEN], timeoutSeconds: 300 }, async () => {
  const now = new Date();
  const users = await db.collection('assistant').where('active', '==', true).get();
  let news = null;
  for (const u of users.docs) {
    try {
      const uid = u.id; const st = u.data().settings || {};
      const days = Math.min(Math.max(+st.remindDays || 30, 1), 90);
      const msgs = [];
      const cars = carsWithLeft(await openItems(uid, 'cars'), now).filter((c) => carMilestone(c.left, days));
      if (cars.length) msgs.push(F.carList('車險到期提醒', cars, liffUrl(), { withDone: true }));
      const bd = bdaysWithLeft(await allBirthdays(uid), now).filter((b) => b.left === 0 || b.left === 3);
      if (bd.length) msgs.push(F.birthdayList('生日提醒（今天／3 天後）', bd, liffUrl()));
      const ts = P.todayStr(now);
      const todos = (await openItems(uid, 'todos')).filter((t) => t.due && t.due <= ts);
      if (todos.length) msgs.push(F.todoList('今天的待辦', todos, liffUrl()));
      if (st.newsOn) {
        if (!news) news = await getNews().catch(() => []);
        if (news.length) msgs.push(F.newsCard(news, dateLabel(now)));
      }
      if (msgs.length) await push(uid, msgs); // 一次推最多 5 則卡片，只算一次推播
    } catch (e) { logger.error('daily failed', u.id, e); }
  }
});

// ---------- 匯率到價（銀行營業時間每 30 分鐘） ----------
exports.assistantFxWatch = onSchedule({ region: REGION, schedule: '*/30 9-16 * * 1-5', timeZone: 'Asia/Taipei', secrets: [LINE_ACCESS_TOKEN], timeoutSeconds: 120 }, async () => {
  const users = await db.collection('assistant').where('active', '==', true).get();
  const alerts = [];
  for (const u of users.docs) {
    const snap = await col(u.id, 'fxAlerts').where('active', '==', true).get();
    snap.docs.forEach((d) => alerts.push(d));
  }
  if (!alerts.length) return;
  const fx = await getFx();
  const ts = P.todayStr();
  const byUser = new Map(); // 同一個人同時有好幾個到價，合成一則，只扣一次推播額度
  for (const a of alerts) {
    const d = a.data(); const r = fx.rates[d.cur]; if (!r) continue;
    if (d.lastHit === ts) continue; // 一天最多通知一次
    const price = d.side === 'buy' ? r.buy : r.sell;
    const hit = d.cond === '以上' ? price >= d.target : price <= d.target;
    if (!hit) continue;
    const uid = a.ref.parent.parent.id;
    if (!byUser.has(uid)) byUser.set(uid, []);
    byUser.get(uid).push({ a, line: `${P.CUR_NAME[d.cur] || d.cur} 銀行${d.side === 'buy' ? '買入' : '賣出'} ${price}，已${d.cond === '以上' ? '漲到' : '跌到'}你設的 ${d.target} ${d.cond}` });
  }
  for (const [uid, hits] of byUser) {
    const sent = await push(uid, F.textMsg(`匯率到價提醒\n${hits.map((h) => h.line).join('\n')}\n（臺灣銀行牌告即期，${fx.time}）`));
    if (sent) for (const h of hits) await h.a.ref.update({ lastHit: ts });
  }
});

// ---------- 管理頁 API（LIFF 用） ----------
async function verifyIdToken(idToken) {
  const res = await fetch('https://api.line.me/oauth2/v2.1/verify', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ id_token: idToken, client_id: LOGIN_CHANNEL_ID.value() }),
  });
  if (!res.ok) return null;
  const j = await res.json();
  return j.sub || null;
}
const KINDS = {
  cars: (b) => {
    const type = P.parseCarType(String(b.type || ''));
    if (!type || !/^\d{4}-\d{2}-\d{2}$/.test(b.due || '')) return null;
    return { name: String(b.name || '').slice(0, 20), type, plate: String(b.plate || '').slice(0, 30), due: b.due, done: !!b.done };
  },
  birthdays: (b) => {
    const month = +b.month, day = +b.day;
    if (!(month >= 1 && month <= 12 && day >= 1 && day <= 31)) return null;
    return { name: String(b.name || '').slice(0, 20), month, day, year: b.year ? +b.year : null };
  },
  todos: (b) => {
    if (!b.content) return null;
    return { content: String(b.content).slice(0, 100), due: /^\d{4}-\d{2}-\d{2}$/.test(b.due || '') ? b.due : null, time: /^\d{2}:\d{2}$/.test(b.time || '') ? b.time : null, done: !!b.done };
  },
  fxAlerts: (b) => {
    const target = parseFloat(b.target);
    if (!P.CUR_NAME[b.cur] || !(target > 0)) return null;
    return { cur: b.cur, side: b.side === 'buy' ? 'buy' : 'sell', target, cond: b.cond === '以上' ? '以上' : '以下', active: b.active !== false, lastHit: null };
  },
};

exports.assistantApi = onRequest({ region: REGION, maxInstances: 5 }, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).send(''); return; }
  try {
    const auth = req.get('authorization') || '';
    const uid = auth.startsWith('Bearer ') ? await verifyIdToken(auth.slice(7)) : null;
    if (!uid) { res.status(401).json({ error: '請從 LINE 打開' }); return; }
    if (!(await ensureMember(uid))) { res.status(403).json({ error: '請先在聊天室輸入開通碼' }); return; }
    const { op, kind, id, data } = req.body || {};
    if (op === 'me') {
      const u = (await userRef(uid).get()).data() || {};
      res.json({ settings: u.settings || {}, crmEmail: u.crmUid ? (u.crmEmail || '已綁定') : null }); return;
    }
    if (op === 'linkCrm') {
      // 用 CRM 帳號登入後拿到的 Firebase ID token 證明帳號是他本人的
      let dec;
      try { dec = await admin.auth().verifyIdToken(String((data && data.firebaseIdToken) || '')); } catch (e) { res.status(400).json({ error: 'CRM 登入驗證失敗' }); return; }
      const m = await db.collection('members').doc(dec.uid).get();
      if (!m.exists || m.data().active !== true) { res.status(403).json({ error: '這個 CRM 帳號還沒開通或已停用' }); return; }
      const taken = await db.collection('assistant').where('crmUid', '==', dec.uid).limit(2).get();
      if (taken.docs.some((d) => d.id !== uid)) { res.status(409).json({ error: '這個 CRM 帳號已經綁在另一個 LINE 上，請先從那邊解除綁定' }); return; }
      await userRef(uid).set({ crmUid: dec.uid, crmEmail: dec.email || '', crmLinkedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      await userRef(uid).collection('cache').doc('crmBirthdays').delete().catch(() => {});
      res.json({ ok: true, email: dec.email || '' }); return;
    }
    if (op === 'unlinkCrm') {
      await userRef(uid).update({ crmUid: admin.firestore.FieldValue.delete(), crmEmail: admin.firestore.FieldValue.delete() });
      await userRef(uid).collection('cache').doc('crmBirthdays').delete().catch(() => {});
      res.json({ ok: true }); return;
    }
    if (op === 'settings') {
      const remindDays = Math.min(Math.max(parseInt(data && data.remindDays, 10) || 30, 1), 90);
      const tpl = {};
      ['friendly', 'brief', 'formal'].forEach((k) => { if (data && typeof data.templates?.[k] === 'string') tpl[k] = data.templates[k].slice(0, 500); });
      await userRef(uid).set({ settings: { remindDays, newsOn: !!(data && data.newsOn), templates: tpl } }, { merge: true });
      res.json({ ok: true }); return;
    }
    if (!KINDS[kind]) { res.status(400).json({ error: 'bad kind' }); return; }
    if (op === 'list') { res.json({ items: kind === 'birthdays' ? await allBirthdays(uid) : await listAll(uid, kind) }); return; }
    if (op === 'save') {
      const clean = KINDS[kind](data || {}); if (!clean) { res.status(400).json({ error: '資料格式不對' }); return; }
      if (id) {
        if (!/^[A-Za-z0-9]{10,40}$/.test(id)) { res.status(400).json({ error: 'bad id' }); return; }
        const ref = col(uid, kind).doc(id);
        if (!(await ref.get()).exists) { res.status(404).json({ error: '這筆資料已經不在了' }); return; }
        await ref.update({ ...clean, updatedAt: admin.firestore.FieldValue.serverTimestamp() }); res.json({ id }); return;
      }
      res.json({ id: await addItem(uid, kind, clean) }); return;
    }
    if (op === 'delete' && /^[A-Za-z0-9]{10,40}$/.test(id || '')) { await col(uid, kind).doc(id).delete(); res.json({ ok: true }); return; }
    if (op === 'import' && kind === 'cars' && Array.isArray(data)) {
      const have = (await col(uid, 'cars').count().get()).data().count;
      if (have + Math.min(data.length, 300) > MAX_ITEMS) { res.status(400).json({ error: `超過上限 ${MAX_ITEMS} 筆` }); return; }
      let n = 0; const batch = db.batch();
      for (const row of data.slice(0, 300)) {
        const clean = KINDS.cars(row); if (!clean) continue;
        batch.set(col(uid, 'cars').doc(), { ...clean, createdAt: admin.firestore.FieldValue.serverTimestamp() }); n++;
      }
      await batch.commit(); res.json({ imported: n }); return;
    }
    res.status(400).json({ error: 'bad op' });
  } catch (e) {
    logger.error('api failed', e);
    res.status(500).json({ error: '伺服器出錯' });
  }
});

// 本機測試用（部署時不會匯出）
if (process.env.STARK_TEST) module.exports.__test = { handleText, handlePostback, handleImage, carsInMonth, carsWithLeft, bdaysWithLeft, verifySignature };
