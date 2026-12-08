# 史塔克客戶管理系統（STARK CRM）程式結構

自 2026-12-02 起，主程式已從 `www/index.html` 拆出，**改程式請改 `www/js/` 和 `www/css/`，不要再把程式寫回 index.html。**

- `www/index.html`：只剩 HTML 骨架和 `<script src>`／`<link>`。
- `www/css/app.css`：全部樣式。
- `www/js/01-core.js` ～ `08-modules.js`：只放「宣告」，也就是函式和不需要執行就能決定值的常數，依功能分檔：
  - 01 常數／工具
  - 02 儲存與帳號
  - 03 畫面渲染
  - 04 客戶彈窗
  - 05 商品庫
  - 06 健檢報表與逐年推估
  - 07 保單匯入
  - 08 建議書／行銷／投資型／匯出
- `www/js/09-boot.js`：所有**載入時就會執行**的程式（狀態初始化、事件委派、`route()`、`initStore()`），必須最後載入。
- 所有檔案是傳統 script，共用同一個全域範圍，依 index.html 的順序載入。
  - 01～08 不可以在頂層呼叫函式或參照其他檔案的常數；需要執行的放進 09-boot.js。
- 改了 js／css 要同步提升：
  - `www/index.html` 裡的 `?v=` 版號
  - `www/sw.js` 的 `CACHE` 版號和 `ASSETS` 清單
- 商品庫每次更新，都要在 `www/mkt/prodlog.json` 最前面加一筆紀錄（總覽頁「商品庫更新」跑馬燈會顯示）。
- 保費計算的費率表在商品庫 `rateTable` 欄位，計算邏輯在 06-report.js 的 `rtPremY`／`premInYear`。

## LINE 對話整理（獨立網頁）

- 位置：`www/line/`（index.html、line.js、line.css），網址 `/stark-crm/line/`，不屬於 CRM 主程式、不用跟著提升 CRM 版號。
- 共用 `../vendor/`、`../firebase-config.js`、Firebase 帳號；Gemini 走 Firebase AI Logic（`StarkAI.extract`）。
- 使用資格：管理員、CRM 已開通（members）、或在本頁核准的帳號（lineMembers）。申請在 lineApps。
- 資料：`lineUsers/{uid}/chats/{c_雜湊}`，只存摘要／待辦／追蹤日，不存原始對話。規則在 firestore.rules。
