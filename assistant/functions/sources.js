// Stark業務助理：外部資料（臺灣銀行匯率、新聞標題）
'use strict';

// 臺灣銀行牌告匯率 CSV
// 每列格式：幣別,本行買入,現金,即期,遠期10天,...,本行賣出,現金,即期,...
function parseBotCsv(csv) {
  const rates = {};
  csv.split(/\r?\n/).slice(1).forEach((line) => {
    const f = line.split(',').map((s) => s.trim());
    if (f.length < 5) return;
    const code = f[0];
    const bi = f.indexOf('本行買入'), si = f.indexOf('本行賣出');
    if (bi < 0 || si < 0) return;
    const buy = parseFloat(f[bi + 2]), sell = parseFloat(f[si + 2]); // 即期
    if (buy > 0 && sell > 0) rates[code] = { buy, sell };
  });
  return rates;
}

async function fetchFx() {
  const res = await fetch('https://rate.bot.com.tw/xrt/flcsv/0/day', { headers: { 'User-Agent': 'StarkAssistant/1.0' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('fx http ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  let text = buf.toString('utf8');
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rates = parseBotCsv(text);
  if (!Object.keys(rates).length) throw new Error('fx parse failed');
  // 臺銀回應標頭有檔名含時間；拿不到就用抓取時間
  const cd = res.headers.get('content-disposition') || '';
  const m = cd.match(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/);
  const time = m ? `${m[1]}/${m[2]}/${m[3]} ${m[4]}:${m[5]}` : new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ').replace(/-/g, '/');
  return { rates, time };
}

// 新聞：Google 新聞台灣版 RSS，只取標題、來源、連結
function parseRss(xml) {
  const items = [];
  const re = /<item>([\s\S]*?)<\/item>/g; let m;
  const dec = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
  while ((m = re.exec(xml)) && items.length < 10) {
    const it = m[1];
    const g = (tag) => { const x = it.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return x ? dec(x[1]) : ''; };
    let title = g('title'); const source = g('source'); const link = g('link');
    if (source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
    if (title && /^https?:\/\//.test(link)) items.push({ title: title.slice(0, 80), source, link });
  }
  return items;
}

async function fetchNews() {
  const res = await fetch('https://news.google.com/rss?hl=zh-TW&gl=TW&ceid=TW:zh-Hant', { headers: { 'User-Agent': 'StarkAssistant/1.0' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('news http ' + res.status);
  return parseRss(await res.text());
}

module.exports = { parseBotCsv, fetchFx, parseRss, fetchNews };
