// Stark業務助理：把一句話拆成資料（固定格式，不用 AI）
'use strict';

const TZ_OFFSET = 8; // 台灣 UTC+8

// 取得台灣時間的「今天」（年、月、日）
function today(now = new Date()) {
  const t = new Date(now.getTime() + TZ_OFFSET * 3600e3);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
const pad = (n) => String(n).padStart(2, '0');
const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
function validDate(y, m, d) {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
// 兩個 YYYY-MM-DD 相差幾天
function daysBetween(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400e3);
}
function todayStr(now) { const t = today(now); return ymd(t.y, t.m, t.d); }

// 「1/24」「2027/1/24」「1-24」→ 下一次出現的日期（已過就算明年）
function parseFutureDate(s, now) {
  let m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
  if (m) {
    const [y, mo, d] = [+m[1], +m[2], +m[3]];
    return validDate(y, mo, d) ? ymd(y, mo, d) : null;
  }
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})$/);
  if (!m) return null;
  const t = today(now);
  const mo = +m[1], d = +m[2];
  let y = t.y;
  if (!validDate(y, mo, d) && !(mo === 2 && d === 29)) return null;
  if (mo < t.m || (mo === t.m && d < t.d)) y += 1;
  if (!validDate(y, mo, d)) return null;
  return ymd(y, mo, d);
}

// 險種
function parseCarType(tok) {
  const s = tok.replace(/[＋+、,，\s]/g, '');
  const hasC = /強制/.test(s);
  const hasO = /任意/.test(s);
  if (hasC && hasO) return '強制險＋任意險';
  if (hasC) return '強制險';
  if (hasO) return '任意險';
  return null;
}

// 車險 強制險 小黃 ABC-1234 1/24
function parseCar(text, now) {
  const m = text.trim().match(/^車險\s+(\S+)\s+(\S+)\s+(.+?)\s+(\S+)$/);
  if (!m) return { error: '格式：車險 險種 姓名 車牌 到期日\n例：車險 強制險 小黃 ABC-1234 1/24' };
  const type = parseCarType(m[1]);
  if (!type) return { error: '看不懂險種，請寫「強制」「任意」或「強制任意」' };
  const due = parseFutureDate(m[4], now);
  if (!due) return { error: '到期日看不懂，請寫成 1/24 或 2027/1/24' };
  const name = m[2].slice(0, 20);
  const plate = m[3].trim().slice(0, 30);
  return { car: { name, type, plate, due } };
}

// 生日 小美 3/15（或 1985/3/15）
function parseBirthday(text) {
  const m = text.trim().match(/^生日\s+(\S+)\s+(?:(\d{4})[\/\-.])?(\d{1,2})[\/\-.](\d{1,2})$/);
  if (!m) return { error: '格式：生日 姓名 月/日\n例：生日 小美 3/15' };
  const y = m[2] ? +m[2] : null, mo = +m[3], d = +m[4];
  if (!validDate(y || 2000, mo, d)) return { error: '日期看不懂，請寫成 3/15' };
  return { birthday: { name: m[1].slice(0, 20), month: mo, day: d, year: y } };
}

// 待辦 明天 10點 送件資料
// 日期可寫：今天／明天／後天／12/20；時間可寫：10點、10:30、下午3點
function parseTodo(text, now) {
  let rest = text.trim().replace(/^待辦\s*/, '');
  if (!rest) return { error: '格式：待辦 [日期] [時間] 內容\n例：待辦 明天 10點 送件資料' };
  const t = today(now);
  let due = null, time = null;
  const rel = { '今天': 0, '明天': 1, '後天': 2 };
  let m = rest.match(/^(今天|明天|後天)\s*/);
  if (m) {
    const dt = new Date(Date.UTC(t.y, t.m - 1, t.d + rel[m[1]]));
    due = ymd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    rest = rest.slice(m[0].length);
  } else if ((m = rest.match(/^(\d{4}[\/\-.]\d{1,2}[\/\-.]\d{1,2}|\d{1,2}[\/\-.]\d{1,2})\s+/))) {
    due = parseFutureDate(m[1], now);
    if (due) rest = rest.slice(m[0].length);
  }
  m = rest.match(/^(早上|上午|中午|下午|晚上)?\s*(\d{1,2})(?:[:：](\d{2})|點(半)?|時)\s*/);
  if (m) {
    let h = +m[2]; const min = m[3] ? +m[3] : (m[4] ? 30 : 0);
    if ((m[1] === '下午' || m[1] === '晚上') && h < 12) h += 12;
    if (m[1] === '中午' && h < 11) h += 12;
    if (h < 24 && min < 60) { time = `${pad(h)}:${pad(min)}`; rest = rest.slice(m[0].length); }
  }
  const content = rest.trim().slice(0, 100);
  if (!content) return { error: '待辦內容是空的' };
  if (time && !due) due = todayStr(now);
  return { todo: { content, due, time } };
}

// 匯率到價：匯率提醒 美元 32 以下
const CUR = { '美元': 'USD', '美金': 'USD', '日圓': 'JPY', '日幣': 'JPY', '日元': 'JPY', '歐元': 'EUR', '人民幣': 'CNY', '港幣': 'HKD', '英鎊': 'GBP', '澳幣': 'AUD', '韓元': 'KRW' };
const CUR_NAME = { USD: '美元', JPY: '日圓', EUR: '歐元', CNY: '人民幣', HKD: '港幣', GBP: '英鎊', AUD: '澳幣', KRW: '韓元' };

module.exports = { today, todayStr, ymd, pad, daysBetween, parseFutureDate, parseCar, parseCarType, parseBirthday, parseTodo, CUR, CUR_NAME };
