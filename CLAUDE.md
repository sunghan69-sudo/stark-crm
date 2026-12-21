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
- 商品庫不可再用 `products` 的 onSnapshot 或整批讀取：商品庫存在裝置 IndexedDB，管理員按「同意更新」才讀有更動的商品並打包到 `prodPack`；其他帳號只讀 `prodPack`（邏輯在 05-products.js 的 `lib*`／`pack*`）。任何程式寫入 `products` 都必須帶 `updated: Date.now()`，否則不會被偵測到。
