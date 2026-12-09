// 建立圖文選單並設為預設：ASSIST_LINE_ACCESS_TOKEN=... ASSIST_LIFF_ID=... node setup.js
// 圖文選單：8 格（本月車險、下個月車險、車險名冊、傳到期提醒、本月生日、待辦事項、匯率、早報）。重跑：提交訊息加 [richmenu]
'use strict';
const fs = require('fs');
const path = require('path');
const token = process.env.ASSIST_LINE_ACCESS_TOKEN;
const liff = `https://liff.line.me/${process.env.ASSIST_LIFF_ID}`;
if (!token || !process.env.ASSIST_LIFF_ID) { console.error('缺少 ASSIST_LINE_ACCESS_TOKEN 或 ASSIST_LIFF_ID'); process.exit(1); }
const H = { Authorization: `Bearer ${token}` };
const W = 625, Hh = 843;
const msg = (t) => ({ type: 'message', text: t });
const uri = (u) => ({ type: 'uri', uri: u });
const actions = [msg('本月車險'), msg('下個月車險'), uri(`${liff}?page=cars`), uri(`${liff}?page=send`),
  msg('本月生日'), msg('待辦事項'), msg('匯率'), msg('早報')];
const areas = actions.map((action, i) => ({ bounds: { x: (i % 4) * W, y: Math.floor(i / 4) * Hh, width: W, height: Hh }, action }));

(async () => {
  const create = await fetch('https://api.line.me/v2/bot/richmenu', {
    method: 'POST', headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ size: { width: 2500, height: 1686 }, selected: true, name: 'Stark業務助理 v1', chatBarText: '打開選單', areas }),
  });
  if (!create.ok) throw new Error('建立失敗 ' + (await create.text()));
  const { richMenuId } = await create.json();
  const img = fs.readFileSync(path.join(__dirname, 'richmenu.png'));
  const up = await fetch(`https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`, { method: 'POST', headers: { ...H, 'Content-Type': 'image/png' }, body: img });
  if (!up.ok) throw new Error('上傳圖片失敗 ' + (await up.text()));
  const def = await fetch(`https://api.line.me/v2/bot/user/all/richmenu/${richMenuId}`, { method: 'POST', headers: H });
  if (!def.ok) throw new Error('設為預設失敗 ' + (await def.text()));
  console.log('圖文選單完成', richMenuId);
})().catch((e) => { console.error(e.message); process.exit(1); });
