# Graph Report - stark-crm  (2026-12-26)

## Corpus Check
- 29 files · ~20,504 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .rules 1, .gs 1)

## Summary
- 742 nodes · 1349 edges · 39 communities (34 shown, 5 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 70 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a0b86db2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- build.yml
- positive/README.md
- 03-views.js
- 04-client.js
- open
- package.json
- graph.yml
- market.mjs
- app-update.js
- 06-report.js
- 02-store.js
- 史塔克客戶管理系統 Stark Insurance CRM
- 05-products.js
- sw.js
- 01-core.js
- 08-modules.js
- 07-import.js
- 09-boot.js
- pd
- num
- sheetHtml
- esc
- famMembers
- 2026-12-15　系統關聯圖
- vInv
- openInvShareDialog
- loadCircs
- vCarHome
- circPages
- with
- steps
- web
- changes
- android
- vCompare
- invMatch
- finOut

## God Nodes (most connected - your core abstractions)
1. `active()` - 27 edges
2. `render()` - 20 edges
3. `open()` - 18 edges
4. `sheetHtml()` - 14 edges
5. `initStore()` - 14 edges
6. `with` - 13 edges
7. `vMarket()` - 11 edges
8. `runFinfoCheck()` - 11 edges
9. `vProducts()` - 11 edges
10. `deathSec()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `史塔克客戶管理系統（STARK CRM）程式結構` --references--> `initStore()`  [INFERRED]
  CLAUDE.md → www/js/02-store.js
- `史塔克客戶管理系統（STARK CRM）程式結構` --references--> `route()`  [INFERRED]
  CLAUDE.md → www/js/09-boot.js
- `史塔克客戶管理系統（STARK CRM）程式結構` --references--> `rtPremY()`  [INFERRED]
  CLAUDE.md → www/js/06-report.js
- `史塔克客戶管理系統（STARK CRM）程式結構` --references--> `premInYear()`  [INFERRED]
  CLAUDE.md → www/js/06-report.js
- `render()` --indirect_call--> `vAdmin()`  [INFERRED]
  www/js/03-views.js → www/js/02-store.js

## Import Cycles
- None detected.

## Communities (39 total, 5 thin omitted)

### Community 0 - "build.yml"
Cohesion: 0.18
Nodes (10): jobs, name, on, push, workflow_dispatch, permissions, contents, id-token (+2 more)

### Community 2 - "03-views.js"
Cohesion: 0.07
Nodes (60): cardText(), claimText(), FRAC_BONES, FRAC_DEG, fracSel(), households(), isoD(), loadMarket() (+52 more)

### Community 3 - "04-client.js"
Cohesion: 0.06
Nodes (60): active(), isHead(), absurdAmt(), annuitySchedule(), applyId(), cathayHas(), cathayOf(), chkDone() (+52 more)

### Community 4 - "open"
Cohesion: 0.20
Nodes (22): buildModel(), dec(), ensureCss(), getModel(), loadHF(), nfmt(), open(), apply() (+14 more)

### Community 5 - "package.json"
Cohesion: 0.12
Nodes (21): dependencies, @capacitor/android@^8.6.2, @capacitor/core@^8.6.2, @capacitor/filesystem@^8.0.0, @capacitor/share@^8.0.0, description, devDependencies, @capacitor/assets@^4.0.0 (+13 more)

### Community 6 - "graph.yml"
Cohesion: 0.06
Nodes (22): concurrency, cancel-in-progress, group, runs-on, steps, jobs, graph, name (+14 more)

### Community 7 - "market.mjs"
Cohesion: 0.06
Nodes (29): CAT, catOf(), cnyes(), IDX, news(), out, TW, UA (+21 more)

### Community 9 - "06-report.js"
Cohesion: 0.09
Nodes (44): 史塔克客戶管理系統（STARK CRM）程式結構, ageAtD(), ageY(), annivIn(), applyCathayCov(), applyDeathYears(), buildReport(), cathayPeriod() (+36 more)

### Community 11 - "02-store.js"
Cohesion: 0.07
Nodes (42): admAction(), AUTH_ERR, CF, CF0, cfHit(), cfOn(), checkAccess(), col() (+34 more)

### Community 12 - "史塔克客戶管理系統 Stark Insurance CRM"
Cohesion: 0.20
Nodes (9): 功能, 史塔克客戶管理系統 Stark Insurance CRM, 專案結構, 從 claude.ai 版本搬資料, 注意, 第一步：建立 Firebase（雲端資料庫，免費，約 10 分鐘）, 第三步：在手機安裝 APK, 第二步：放上 GitHub（自動編譯 APK＋架設網頁版） (+1 more)

### Community 13 - "05-products.js"
Cohesion: 0.06
Nodes (68): agoTxt(), askBox(), baseName(), cleanProdName(), CO_MAP, coKey(), computeFromProduct(), COS_BASE (+60 more)

### Community 16 - "01-core.js"
Cohesion: 0.05
Nodes (23): BANKS, CO_LOGO, CO_STYLE, copy(), COV, DEF_PROFILE, DEF_TPL, FREQ (+15 more)

### Community 17 - "08-modules.js"
Cohesion: 0.07
Nodes (34): auditWan(), CAR_CO_LOGO, CAR_FIELDS, carBlank(), carItemsText(), carMergeAsst(), carPlateKey(), carPullAsst() (+26 more)

### Community 18 - "07-import.js"
Cohesion: 0.18
Nodes (23): aiExtract(), bulkHeadName(), bulkImportOne(), bulkNp(), cathaySplit(), enforceOneMain(), expandBulkFiles(), loadJsZip() (+15 more)

### Community 19 - "09-boot.js"
Cohesion: 0.10
Nodes (21): canProd(), CARE_F, CIRC_IMG, CMP, cmpHide, COVD_KEYS, CVIEW, debRender() (+13 more)

### Community 20 - "pd"
Cohesion: 0.24
Nodes (12): addMonths(), age(), avatar(), daysBetween(), lastContactDays(), nextBday(), nextDue(), paidUpDate() (+4 more)

### Community 21 - "num"
Cohesion: 0.29
Nodes (10): annual(), annualRaw(), annualSum(), cov(), fq(), isUSD(), lifeTarget(), num() (+2 more)

### Community 22 - "sheetHtml"
Cohesion: 0.25
Nodes (9): byCompany(), fmt(), mainsOf(), polCo(), polCode(), policyGroups(), polKey(), sheetHtml() (+1 more)

### Community 23 - "esc"
Cohesion: 0.28
Nodes (9): coBadge(), coBadgeTxt(), coColor(), coLogo(), coName(), coShort(), esc(), parsePay() (+1 more)

### Community 24 - "famMembers"
Cohesion: 0.67
Nodes (3): famHead(), famMembers(), liveC()

### Community 25 - "2026-12-15　系統關聯圖"
Cohesion: 0.33
Nodes (5): 2026-12-15　系統關聯圖, 備註, 史塔克系統開發記錄, 各系統功能, 連動清單

### Community 26 - "vInv"
Cohesion: 0.19
Nodes (15): canInv(), invCo(), invCoHead(), invCoTag(), invN(), invP(), invPolicy(), invPolTag() (+7 more)

### Community 27 - "openInvShareDialog"
Cohesion: 0.36
Nodes (11): b64e(), openInvShareDialog(), openShareDialog(), shareCard(), shareCode(), shareCodeMsg(), shareEncrypt(), shareHashKey() (+3 more)

### Community 28 - "loadCircs"
Cohesion: 0.25
Nodes (11): circAdd(), circCoRank(), circFs(), circLive(), circRoc(), circShrink(), confirmBox(), delCirc() (+3 more)

### Community 29 - "vCarHome"
Cohesion: 0.17
Nodes (17): carCoBadge(), carCoLogo(), carList(), carMasked(), carMonthOf(), carRocToNum(), carTabs(), covCat() (+9 more)

### Community 30 - "circPages"
Cohesion: 0.40
Nodes (5): circImgOk(), circName(), circPages(), dlCirc(), openCirc()

### Community 31 - "with"
Cohesion: 0.18
Nodes (11): with, body, distribution, fetch-depth, files, java-version, make_latest, name (+3 more)

### Community 32 - "steps"
Cohesion: 0.29
Nodes (10): steps, steps, KS_B64, KS_PASS, env, id, name, run (+2 more)

### Community 33 - "web"
Cohesion: 0.22
Nodes (9): cancel-in-progress, group, name, url, web, concurrency, environment, name (+1 more)

### Community 34 - "changes"
Cohesion: 0.33
Nodes (6): name, outputs, runs-on, changes, app, key

### Community 35 - "android"
Cohesion: 0.40
Nodes (5): if, name, needs, runs-on, android

### Community 36 - "vCompare"
Cohesion: 0.40
Nodes (5): cmpRow(), cmpShown(), cmpToggle(), loadCmp(), vCompare()

### Community 37 - "invMatch"
Cohesion: 0.67
Nodes (3): invImport(), invMatch(), invMerge()

### Community 38 - "finOut"
Cohesion: 0.33
Nodes (6): finIrr(), finLoan(), finNpv(), finOut(), finRet(), vFin()

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `active()` connect `04-client.js` to `03-views.js`, `06-report.js`, `02-store.js`, `01-core.js`, `08-modules.js`, `pd`, `num`, `sheetHtml`?**
  _High betweenness centrality (0.317) - this node is a cross-community bridge._
- **Are the 24 inferred relationships involving `active()` (e.g. with `annualSum()` and `cov()`) actually correct?**
  _`active()` has 24 INFERRED edges - model-reasoned connections that need verification._
- **Should `03-views.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06646825396825397 - nodes in this community are weakly interconnected._
- **Why does `render()` connect `03-views.js` to `02-store.js`, `05-products.js`, `08-modules.js`, `vInv`, `loadCircs`, `vCarHome`, `vCompare`, `finOut`?**
  _High betweenness centrality (0.179) - this node is a cross-community bridge._
- **Are the 15 inferred relationships involving `render()` (e.g. with `vAdmin()` and `vCard()`) actually correct?**
  _`render()` has 15 INFERRED edges - model-reasoned connections that need verification._
- **Should `04-client.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06252587991718427 - nodes in this community are weakly interconnected._
- **Why does `vProducts()` connect `05-products.js` to `03-views.js`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._