// Stark業務助理：LINE 卡片（Flex Message）
'use strict';
const { CUR_NAME } = require('./parse');

const INK = '#1F2F4A', TEAL = '#2A8C80', GOLD = '#C9A45C', GREY = '#8A8F98', LIGHT = '#EAF5F2';

const txt = (text, o = {}) => ({ type: 'text', text: String(text), wrap: true, ...o });
const row = (k, v) => ({
  type: 'box', layout: 'baseline', spacing: 'md',
  contents: [txt(k, { color: GREY, size: 'sm', flex: 2 }), txt(v || '—', { color: INK, size: 'sm', flex: 5 })],
});
const btn = (label, data, style = 'secondary', color) => ({
  type: 'button', style, height: 'sm', ...(color ? { color } : {}),
  action: { type: 'postback', label, data, displayText: label },
});
const uriBtn = (label, uri, style = 'link') => ({ type: 'button', style, height: 'sm', action: { type: 'uri', label, uri } });
const header = (title, sub, bg = INK) => ({
  type: 'box', layout: 'vertical', backgroundColor: bg, paddingAll: '16px',
  contents: [txt(title, { color: '#FFFFFF', weight: 'bold', size: 'lg' }), ...(sub ? [txt(sub, { color: '#DDE3EA', size: 'xs' })] : [])],
});
const bubble = (hdr, bodyContents, footerContents) => ({
  type: 'bubble', header: hdr,
  body: { type: 'box', layout: 'vertical', spacing: 'sm', contents: bodyContents },
  ...(footerContents && footerContents.length ? { footer: { type: 'box', layout: 'vertical', spacing: 'sm', contents: footerContents } } : {}),
});
const flex = (altText, contents) => ({ type: 'flex', altText: altText.slice(0, 400), contents });

function carSaved(c, id) {
  return flex(`車險建檔完成：${c.name}`, bubble(header('車險建檔完成', null, '#1E6FBF'),
    [row('姓名', c.name), row('險種', c.type), row('到期日', c.due), row('車牌', c.plate)],
    [btn('刪除', `act=delCar&id=${id}`)]));
}
function birthdaySaved(b, id) {
  return flex(`生日建檔完成：${b.name}`, bubble(header('生日建檔完成', null, TEAL),
    [row('姓名', b.name), row('生日', `${b.year ? b.year + '/' : ''}${b.month}/${b.day}`)],
    [btn('刪除', `act=delBday&id=${id}`)]));
}
function todoSaved(t, id) {
  return flex(`待辦建檔完成：${t.content}`, bubble(header('待辦已記下', null, GOLD),
    [row('內容', t.content), row('日期', t.due || '未定'), row('時間', t.time || '—')],
    [btn('完成', `act=doneTodo&id=${id}`), btn('刪除', `act=delTodo&id=${id}`)]));
}

// 車險清單（提醒／本月／下個月）
function carList(title, items, liffUrl, opts = {}) {
  const body = items.length ? [] : [txt('目前沒有', { color: GREY, size: 'sm' })];
  items.slice(0, 10).forEach((c, i) => {
    if (i) body.push({ type: 'separator', margin: 'md' });
    body.push(txt(`${c.name}・${c.plate}`, { weight: 'bold', color: INK, margin: 'md' }));
    const left = c.left != null ? (c.left < 0 ? `・已過期 ${-c.left} 天` : `・剩 ${c.left} 天`) : '';
    body.push(txt(`${c.type}・${c.due.replace(/-/g, '/')}${left}`, { size: 'sm', color: GREY }));
    if (opts.withDone && !c.done) body.push(btn('標記已完成', `act=doneCar&id=${c.id}`));
  });
  if (items.length > 10) body.push(txt(`還有 ${items.length - 10} 筆，請開名冊看`, { size: 'xs', color: GREY, margin: 'md' }));
  const footer = [];
  if (liffUrl) {
    if (items.length) footer.push(uriBtn('傳送到期提醒', `${liffUrl}?page=send`, 'primary'));
    footer.push(uriBtn('查看車險名冊', `${liffUrl}?page=cars`));
  }
  return flex(`${title} ${items.length} 筆`, bubble(header(title, `${items.length} 筆`, TEAL), body, footer));
}

function birthdayList(title, items, liffUrl) {
  const body = items.length ? [] : [txt('目前沒有', { color: GREY, size: 'sm' })];
  items.slice(0, 15).forEach((b) => {
    const tag = b.left === 0 ? '今天' : (b.left != null ? `${b.left} 天後` : '');
    body.push({ type: 'box', layout: 'baseline', spacing: 'md', margin: 'md', contents: [
      txt(`${b.month}/${b.day}`, { color: TEAL, weight: 'bold', flex: 2, size: 'sm' }),
      txt(b.name, { color: INK, flex: 4, size: 'sm' }),
      txt(tag, { color: GREY, flex: 3, size: 'xs', align: 'end' }),
    ] });
  });
  const footer = liffUrl ? [uriBtn('傳生日祝福', `${liffUrl}?page=bday`, 'primary'), uriBtn('生日名冊', `${liffUrl}?page=bdays`)] : [];
  return flex(`${title} ${items.length} 位`, bubble(header(title, `${items.length} 位`, TEAL), body, footer));
}

function todoList(title, items, liffUrl) {
  const body = items.length ? [] : [txt('目前沒有待辦', { color: GREY, size: 'sm' })];
  items.slice(0, 10).forEach((t, i) => {
    if (i) body.push({ type: 'separator', margin: 'md' });
    body.push(txt(t.content, { weight: 'bold', color: INK, margin: 'md' }));
    body.push(txt(`${t.due || '未定日期'}${t.time ? ' ' + t.time : ''}`, { size: 'sm', color: GREY }));
    body.push(btn('完成', `act=doneTodo&id=${t.id}`));
  });
  const footer = liffUrl ? [uriBtn('全部待辦', `${liffUrl}?page=todos`)] : [];
  return flex(`${title} ${items.length} 件`, bubble(header(title, `${items.length} 件`, GOLD), body, footer));
}

// 匯率卡
function fxCard(fx) {
  const show = ['USD', 'JPY', 'EUR', 'CNY'];
  const rows = [{ type: 'box', layout: 'horizontal', contents: [
    txt('幣別', { size: 'xs', color: GREY, flex: 3 }), txt('銀行買入', { size: 'xs', color: GREY, flex: 3, align: 'end' }), txt('銀行賣出', { size: 'xs', color: GREY, flex: 3, align: 'end' })] }];
  show.forEach((k) => {
    const r = fx.rates[k]; if (!r) return;
    rows.push({ type: 'box', layout: 'horizontal', margin: 'md', contents: [
      txt(CUR_NAME[k], { weight: 'bold', color: INK, flex: 3 }),
      txt(String(r.buy), { color: INK, flex: 3, align: 'end' }), txt(String(r.sell), { color: INK, flex: 3, align: 'end' })] });
  });
  rows.push({ type: 'separator', margin: 'lg' });
  rows.push(txt('台幣換外幣，看「銀行賣出」；外幣換台幣，看「銀行買入」。', { size: 'xs', color: GREY, margin: 'md' }));
  rows.push(txt(`即期匯率・資料來源：臺灣銀行牌告（${fx.time}）`, { size: 'xxs', color: GREY, margin: 'sm' }));
  return flex('匯率查詢', bubble(header('匯率查詢', '臺灣銀行牌告・即期'), rows));
}

// 早報：只放標題、來源和連結（不轉載內文）
function newsCard(items, dateLabel) {
  const body = items.slice(0, 6).map((n, i) => ({
    type: 'box', layout: 'vertical', margin: i ? 'lg' : 'none',
    action: { type: 'uri', label: '看全文', uri: n.link },
    contents: [txt(n.title, { weight: 'bold', color: INK, size: 'sm' }), txt(`— ${n.source || '新聞'}`, { size: 'xxs', color: GREY })],
  }));
  if (!body.length) body.push(txt('今天抓不到新聞，晚點再試', { color: GREY, size: 'sm' }));
  return flex(`${dateLabel} 早報`, bubble(header('每日早報', `${dateLabel}・點標題看全文`, '#3B6FB6'), body));
}

// 拍照辨識結果
function carRecognized(c, pid) {
  const body = [row('姓名', c.name), row('險種', c.type), row('到期日', c.due), row('車牌', c.plate)];
  if (c.kind) body.push(txt(`辨識來源：${c.kind}`, { size: 'xs', color: GREY, margin: 'md' }));
  const footer = [];
  if (c.missing.length) {
    body.push(txt(`看不清楚：${c.missing.join('、')}`, { size: 'sm', color: '#C4463C', margin: 'md', weight: 'bold' }));
    body.push(txt('請直接打一句補上，例如：', { size: 'xs', color: GREY, margin: 'sm' }));
    body.push(txt(`車險 ${c.type || '強制任意'} ${c.name || '姓名'} ${c.plate || '車牌'} ${c.due ? c.due.slice(5).replace('-', '/') : '到期日'}`, { size: 'sm', color: INK, margin: 'sm' }));
  } else {
    footer.push(btn('確認建檔', `act=okCar&id=${pid}`, 'primary', TEAL));
  }
  footer.push(btn('取消', `act=noCar&id=${pid}`));
  return flex('拍照辨識結果', bubble(header('拍照辨識結果', '請核對後再建檔', '#1E6FBF'), body, footer));
}

function textMsg(t) { return { type: 'text', text: t.slice(0, 4900) }; }

const HELP = [
  'Stark業務助理 用法',
  '',
  '車險 強制險 小黃 ABC-1234 1/24',
  '（險種可寫：強制／任意／強制任意）',
  '生日 小美 3/15',
  '待辦 明天 10點 送件資料',
  '匯率提醒 美元 32 以下',
  '也可以直接傳保單或強制險證的照片，自動辨識',
  '',
  '直接打：本月車險、下個月車險、本月生日、待辦、匯率、早報',
  '也可以用下方選單。',
].join('\n');

module.exports = { carRecognized, carSaved, birthdaySaved, todoSaved, carList, birthdayList, todoList, fxCard, newsCard, textMsg, HELP };
