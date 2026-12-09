// 解析器測試：node test.js
'use strict';
const assert = require('assert');
const P = require('./parse');
const S = require('./sources');
const F = require('./flex');

const now = new Date('2026-12-09T02:00:00Z'); // 台灣 12/9 上午 10 點
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('✓', name); };

ok('車險：基本', () => {
  const r = P.parseCar('車險 強制險 小黃 ABC-1234 1/24', now);
  assert.deepStrictEqual(r.car, { name: '小黃', type: '強制險', plate: 'ABC-1234', due: '2027-01-24' });
});
ok('車險：強制任意、車牌有中文與空格', () => {
  const r = P.parseCar('車險 強制任意 小華 家裡的汽車 12/24', now);
  assert.strictEqual(r.car.type, '強制險＋任意險'); assert.strictEqual(r.car.plate, '家裡的汽車'); assert.strictEqual(r.car.due, '2026-12-24');
});
ok('車險：今天以前算明年、今天算今天', () => {
  assert.strictEqual(P.parseCar('車險 任意 柏豪 AXC-1111 12/1', now).car.due, '2027-12-01');
  assert.strictEqual(P.parseCar('車險 任意 柏豪 AXC-1111 12/9', now).car.due, '2026-12-09');
});
ok('車險：完整年份', () => assert.strictEqual(P.parseCar('車險 任意 A B 2027/3/5', now).car.due, '2027-03-05'));
ok('車險：錯誤', () => {
  assert.ok(P.parseCar('車險 甲種 小黃 ABC 1/24', now).error);
  assert.ok(P.parseCar('車險 強制 小黃 ABC 13/40', now).error);
  assert.ok(P.parseCar('車險 強制 小黃', now).error);
});
ok('生日', () => {
  assert.deepStrictEqual(P.parseBirthday('生日 小美 3/15').birthday, { name: '小美', month: 3, day: 15, year: null });
  assert.ok(P.parseBirthday('生日 阿明 1985/2/29').error); // 1985 沒有 2/29
  assert.ok(P.parseBirthday('生日 阿明 2/29').birthday);
});
ok('待辦：明天 10點', () => assert.deepStrictEqual(P.parseTodo('待辦 明天 10點 送件資料', now).todo, { content: '送件資料', due: '2026-12-10', time: '10:00' }));
ok('待辦：下午3點半、日期', () => assert.deepStrictEqual(P.parseTodo('待辦 12/20 下午3點半 拜訪王先生', now).todo, { content: '拜訪王先生', due: '2026-12-20', time: '15:30' }));
ok('待辦：只有時間 → 今天', () => assert.deepStrictEqual(P.parseTodo('待辦 14:00 開會', now).todo, { content: '開會', due: '2026-12-09', time: '14:00' }));
ok('待辦：沒日期', () => assert.deepStrictEqual(P.parseTodo('待辦 整理名片', now).todo, { content: '整理名片', due: null, time: null }));
ok('待辦：數字開頭的內容不誤判', () => assert.strictEqual(P.parseTodo('待辦 3本書要還', now).todo.content, '3本書要還'));
ok('跨年：12/31 的明天', () => assert.strictEqual(P.parseTodo('待辦 明天 拜年', new Date('2026-12-31T02:00:00Z')).todo.due, '2027-01-01'));
ok('台灣時區：UTC 晚上 = 台灣隔天', () => assert.strictEqual(P.todayStr(new Date('2026-12-09T17:00:00Z')), '2026-12-10'));

ok('臺銀 CSV', () => {
  const csv = '幣別,匯率,現金,即期,遠期10天,遠期30天,遠期60天,遠期90天,遠期120天,遠期150天,遠期180天,匯率,現金,即期,遠期10天,遠期30天,遠期60天,遠期90天,遠期120天,遠期150天,遠期180天\n' +
    'USD,本行買入,32.47,32.825,32.78,32.7,32.6,32.5,32.4,32.3,32.2,本行賣出,33.14,32.975,32.93,32.85,32.75,32.65,32.55,32.45,32.35\n' +
    'JPY,本行買入,0.1975,0.2046,0,0,0,0,0,0,0,本行賣出,0.2103,0.2096,0,0,0,0,0,0,0\n';
  const r = S.parseBotCsv(csv);
  assert.deepStrictEqual(r.USD, { buy: 32.825, sell: 32.975 }); assert.deepStrictEqual(r.JPY, { buy: 0.2046, sell: 0.2096 });
});
ok('RSS', () => {
  const xml = '<rss><channel><item><title>颱風 外圍環流 - 中央社 CNA</title><link>https://news.google.com/x</link><source url="https://cna.com.tw">中央社 CNA</source></item><item><title>沒連結</title><link>javascript:alert(1)</link></item></channel></rss>';
  const r = S.parseRss(xml);
  assert.strictEqual(r.length, 1); assert.strictEqual(r[0].title, '颱風 外圍環流'); assert.strictEqual(r[0].source, '中央社 CNA');
});
ok('卡片大小在 LINE 上限內', () => {
  const cars = Array.from({ length: 30 }, (_, i) => ({ id: 'abcdefghij' + i, name: '測試' + i, plate: 'ABC-' + i, type: '強制險', due: '2026-12-24', left: 15 }));
  const m = F.carList('車險名冊', cars, 'https://liff.line.me/x', { withDone: true });
  assert.ok(JSON.stringify(m).length < 30000);
});
const V = require('./vision');
ok('拍照辨識：整理結果', () => {
  const r = V.normalize({ name: '小黃', plate: 'abc 1234', types: ['強制', '任意'], due: '2027-1-24', kind: '強制險證' });
  assert.deepStrictEqual([r.name, r.plate, r.type, r.due, r.missing.length], ['小黃', 'ABC1234', '強制險＋任意險', '2027-01-24', 0]);
  const r2 = V.normalize({ name: '', plate: 'ABC-1234', types: [], due: '', kind: '行照' });
  assert.deepStrictEqual(r2.missing, ['姓名', '險種', '到期日']);
});
ok('拍照辨識卡片', () => {
  const m = F.carRecognized({ name: '小黃', plate: 'ABC-1234', type: '強制險', due: '2027-01-24', kind: '保單', missing: [] }, 'abcdefghij12');
  assert.match(JSON.stringify(m), /okCar/);
  const m2 = F.carRecognized({ name: '', plate: 'ABC-1234', type: null, due: '', kind: '行照', missing: ['姓名', '險種', '到期日'] }, 'abcdefghij12');
  assert.doesNotMatch(JSON.stringify(m2), /okCar/);
});
ok('拍照辨識：擋身分證字號', () => { const r = V.normalize({ name: '小黃 A123456789', plate: 'ABC-1234', types: ['強制'], due: '2027-01-24', kind: '' }); assert.strictEqual(r.name, '小黃'); });
console.log(`\n全部 ${n} 項通過`);
