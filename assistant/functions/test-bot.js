// 機器人指令測試（用記憶體假資料庫，不連 Firebase）：node test-bot.js
'use strict';
process.env.STARK_TEST = '1';
const assert = require('assert');
const admin = require('firebase-admin');

// ---- 迷你假 Firestore ----
const store = new Map(); let seq = 0;
const newId = () => 'id' + String(++seq).padStart(12, '0');
function docRef(path) {
  return {
    id: path.split('/').pop(), path,
    collection: (n) => colRef(`${path}/${n}`),
    async get() { const d = store.get(path); return { exists: !!d, id: path.split('/').pop(), data: () => (d ? { ...d } : undefined), ref: docRef(path) }; },
    async set(v, o) { store.set(path, o && o.merge ? deepMerge(store.get(path) || {}, v) : { ...v }); },
    async update(v) { if (!store.has(path)) throw new Error('no doc'); const cur = { ...store.get(path) }; for (const [k, x] of Object.entries(v)) { if (x === DEL) delete cur[k]; else cur[k] = x; } store.set(path, cur); },
    async delete() { store.delete(path); },
    get parent() { const p = path.split('/'); return { parent: docRef(p.slice(0, -2).join('/')) }; },
  };
}
const DEL = { __del: true };
function deepMerge(a, b) { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) && !v.__del && o[k] && typeof o[k] === 'object' ? deepMerge(o[k], v) : v; return o; }
function colRef(path, filters = []) {
  const docs = () => [...store.keys()].filter((k) => k.startsWith(path + '/') && k.slice(path.length + 1).indexOf('/') < 0)
    .map((k) => ({ id: k.split('/').pop(), data: () => ({ ...store.get(k) }), ref: docRef(k) }))
    .filter((d) => filters.every(([f, v]) => d.data()[f] === v));
  return {
    doc: (id) => docRef(`${path}/${id || newId()}`),
    async add(v) { const r = docRef(`${path}/${newId()}`); await r.set(v); return r; },
    where: (f, op, v) => colRef(path, [...filters, [f, v]]),
    limit() { return this; }, select() { return this; },
    async get() { const d = docs(); return { docs: d, empty: !d.length }; },
    count() { return { get: async () => ({ data: () => ({ count: docs().length }) }) }; },
  };
}
const fakeDb = { runTransaction: async (fn) => fn({ get: (r) => r.get(), set: (r, v, o) => r.set(v, o), delete: (r) => r.delete() }), collection: (n) => colRef(n), batch: () => ({ set: (r, v) => r.set(v), commit: async () => {} }) };
const fsFn = () => fakeDb;
fsFn.FieldValue = { serverTimestamp: () => 'TS', delete: () => DEL };
admin.initializeApp = () => {}; Object.defineProperty(admin, 'firestore', { value: fsFn });

const { __test: T } = require('./index.js');
const U = 'Uuser000000000000000000000000001';
let n = 0; const ok = async (name, fn) => { await fn(); n++; console.log('✓', name); };
const altOf = (m) => m.altText || m.text;

(async () => {
  await ok('建檔：車險', async () => {
    const m = await T.handleText(U, '車險 強制任意 小華 家裡的汽車 12/24');
    assert.strictEqual(m.type, 'flex'); assert.match(altOf(m), /車險建檔完成：小華/);
  });
  await ok('建檔：錯誤格式回說明', async () => assert.match(altOf(await T.handleText(U, '車險 小華')), /格式/));
  await ok('建檔：生日、待辦', async () => {
    assert.match(altOf(await T.handleText(U, '生日 小美 12/10')), /生日建檔完成/);
    assert.match(altOf(await T.handleText(U, '待辦 今天 下午3點 送件')), /待辦建檔完成/);
  });
  await ok('本月車險有小華、下個月沒有', async () => {
    const m = await T.handleText(U, '本月車險'); assert.match(altOf(m), /本月車險 1 筆/);
    assert.match(JSON.stringify(m), /家裡的汽車/);
    assert.match(altOf(await T.handleText(U, '下個月車險')), /0 筆/);
  });
  await ok('本月生日、待辦清單', async () => {
    assert.match(altOf(await T.handleText(U, '本月生日')), /1 位/);
    assert.match(altOf(await T.handleText(U, '待辦')), /1 件/);
  });
  await ok('按鈕：標記完成後不再出現', async () => {
    const id = [...store.keys()].find((k) => k.includes('/cars/')).split('/').pop();
    assert.match(altOf(await T.handlePostback(U, `act=doneCar&id=${id}`)), /已標記完成/);
    assert.match(altOf(await T.handleText(U, '本月車險')), /0 筆/);
  });
  await ok('按鈕：別人的或亂填的 id 不會出錯', async () => {
    assert.match(altOf(await T.handlePostback(U, 'act=delCar&id=../../x')), /失效/);
    assert.match(altOf(await T.handlePostback(U, 'act=delCar&id=id999999999999')), /不在/);
  });
  await ok('匯率提醒設定', async () => assert.match(altOf(await T.handleText(U, '匯率提醒 美元 32 以下')), /跌到 32 以下/));
  await ok('看不懂的話', async () => assert.match(altOf(await T.handleText(U, '你好')), /說明/));
  await ok('綁定 CRM 後生日合併（重複的只算一次）', async () => {
    await docRef(`assistant/${U}`).set({ active: true, crmUid: 'crmA' }, { merge: true });
    await docRef('members/crmA').set({ active: true });
    await docRef('users/crmA/items/c1').set({ type: 'client', name: '王大明', birthday: '1980-12-20' });
    await docRef('users/crmA/items/c2').set({ type: 'client', name: '小美', birthday: '1990-12-10' }); // 跟自己建的重複
    await docRef('users/crmA/items/p1').set({ type: 'product', name: '某商品' });
    const m = await T.handleText(U, '本月生日'); const j = JSON.stringify(m);
    assert.match(altOf(m), /2 位/); assert.match(j, /王大明/); assert.doesNotMatch(j, /某商品/);
  });
  await ok('CRM 帳號停用就不讀', async () => {
    await docRef('members/crmA').set({ active: false });
    assert.match(altOf(await T.handleText(U, '本月生日')), /1 位/);
  });
  await ok('各人資料分開', async () => {
    const V = 'Uother00000000000000000000000002';
    assert.match(altOf(await T.handleText(V, '車險名冊')), /0 筆/);
    assert.match(altOf(await T.handleText(V, '待辦')), /0 件/);
  });
  await ok('拍照辨識：確認建檔、取消、重按', async () => {
    await docRef(`assistant/${U}/pending/pendingAAAAAA01`).set({ name: '小黃', plate: 'ABC-1234', type: '強制險', due: '2027-01-24', at: Date.now() });
    assert.match(altOf(await T.handlePostback(U, 'act=okCar&id=pendingAAAAAA01')), /車險建檔完成：小黃/);
    assert.match(altOf(await T.handlePostback(U, 'act=okCar&id=pendingAAAAAA01')), /處理過/);
    await docRef(`assistant/${U}/pending/pendingAAAAAA02`).set({ name: '小綠', plate: 'X', type: null, due: null, at: Date.now() });
    assert.match(altOf(await T.handlePostback(U, 'act=okCar&id=pendingAAAAAA02')), /不完整/);
  });
  console.log(`\n全部 ${n} 項通過`);
})().catch((e) => { console.error('✗', e); process.exit(1); });
