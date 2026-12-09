// Stark業務助理：拍照辨識車險資料（Gemini，透過 Vertex AI，費用算在 Firebase 專案）
'use strict';
const { GoogleGenAI, Type } = require('@google/genai');
const P = require('./parse');

let ai = null;
function client() {
  if (!ai) ai = new GoogleGenAI({ vertexai: true, project: process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT || 'stark-crm-112f6', location: 'asia-northeast1' }); // 東京，資料留在亞洲
  return ai;
}

const PROMPT = `這是一張台灣汽機車保險相關的照片（可能是保單、強制險保險證、續保通知、保費收據或行照）。
請只讀出下面欄位，看不到的填空字串，不要猜：
- name：要保人姓名（沒有要保人就用被保險人或車主）
- plate：車牌號碼，例如 ABC-1234、176-QHW
- types：照片裡出現的險種，只能是「強制」「任意」其中一個或兩個
- due：保險期間的「到期日」（迄日），西元年 YYYY-MM-DD；照片是民國年就加 1911 換算
- kind：照片是哪一種文件（保單／強制險證／續保通知／收據／行照／其他）
不要輸出身分證字號、地址、電話等其他個資。`;

const SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    plate: { type: Type.STRING },
    types: { type: Type.ARRAY, items: { type: Type.STRING } },
    due: { type: Type.STRING },
    kind: { type: Type.STRING },
  },
  required: ['name', 'plate', 'types', 'due', 'kind'],
};

// 把 Gemini 的結果整理成車險資料；缺什麼就列在 missing
const ID_RE = /[A-Z][12389]\d{8}/gi; // 身分證／居留證字號，程式再擋一次
const clean = (s) => String(s || '').replace(ID_RE, '').trim();
function normalize(r) {
  const out = { name: clean(r.name).slice(0, 20), plate: clean(r.plate).toUpperCase().replace(/\s+/g, '').slice(0, 30), kind: String(r.kind || '').slice(0, 10) };
  out.type = P.parseCarType((r.types || []).join(''));
  const m = String(r.due || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  out.due = m && !isNaN(Date.parse(`${m[1]}-${P.pad(+m[2])}-${P.pad(+m[3])}`)) ? `${m[1]}-${P.pad(+m[2])}-${P.pad(+m[3])}` : '';
  out.missing = [!out.name && '姓名', !out.plate && '車牌', !out.type && '險種', !out.due && '到期日'].filter(Boolean);
  return out;
}

async function readCarPhoto(buf, mime) {
  const res = await client().models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [{ role: 'user', parts: [{ inlineData: { mimeType: mime || 'image/jpeg', data: buf.toString('base64') } }, { text: PROMPT }] }],
    config: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0 },
  });
  return normalize(JSON.parse(res.text || '{}'));
}

module.exports = { readCarPhoto, normalize };
