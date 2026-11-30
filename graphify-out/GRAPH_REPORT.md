# Graph Report - stark-crm  (2026-11-30)

## Corpus Check
- 17 files · ~15,439 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .rules 1, .gs 1)

## Summary
- 184 nodes · 222 edges · 16 communities (10 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.71)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f856806e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- android
- positive/README.md
- web
- with
- open
- package.json
- graph.yml
- steps
- app-update.js
- market.mjs
- steps
- 史塔克客戶管理系統 Stark Insurance CRM
- music.py
- sw.js

## God Nodes (most connected - your core abstractions)
1. `open()` - 18 edges
2. `with` - 13 edges
3. `史塔克客戶管理系統 Stark Insurance CRM` - 9 edges
4. `drawForm()` - 8 edges
5. `applyInsured()` - 7 edges
6. `steps` - 6 edges
7. `android` - 6 edges
8. `web` - 6 edges
9. `steps` - 6 edges
10. `applyAge()` - 6 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (16 total, 6 thin omitted)

### Community 0 - "android"
Cohesion: 0.10
Nodes (20): if, name, needs, runs-on, name, outputs, runs-on, jobs (+12 more)

### Community 2 - "web"
Cohesion: 0.22
Nodes (9): cancel-in-progress, group, name, url, web, concurrency, environment, name (+1 more)

### Community 3 - "with"
Cohesion: 0.14
Nodes (18): steps, steps, id, name, run, uses, with, steps (+10 more)

### Community 4 - "open"
Cohesion: 0.20
Nodes (22): buildModel(), dec(), ensureCss(), getModel(), loadHF(), nfmt(), open(), apply() (+14 more)

### Community 5 - "package.json"
Cohesion: 0.12
Nodes (21): dependencies, @capacitor/android@^8.6.2, @capacitor/core@^8.6.2, @capacitor/filesystem@^8.0.0, @capacitor/share@^8.0.0, description, devDependencies, @capacitor/assets@^4.0.0 (+13 more)

### Community 6 - "graph.yml"
Cohesion: 0.12
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 7 - "steps"
Cohesion: 0.11
Nodes (18): VIDEOS, jobs, market, runs-on, steps, name, on, schedule (+10 more)

### Community 9 - "market.mjs"
Cohesion: 0.14
Nodes (11): CAT, catOf(), cnyes(), IDX, news(), out, TW, UA (+3 more)

### Community 11 - "steps"
Cohesion: 0.22
Nodes (9): runs-on, steps, jobs, graph, name, run, uses, with (+1 more)

### Community 12 - "史塔克客戶管理系統 Stark Insurance CRM"
Cohesion: 0.20
Nodes (9): 功能, 史塔克客戶管理系統 Stark Insurance CRM, 專案結構, 從 claude.ai 版本搬資料, 注意, 第一步：建立 Firebase（雲端資料庫，免費，約 10 分鐘）, 第三步：在手機安裝 APK, 第二步：放上 GitHub（自動編譯 APK＋架設網頁版） (+1 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `android` to `web`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `android` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `web` connect `web` to `android`, `with`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.1437908496732026 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11688311688311688 - nodes in this community are weakly interconnected._
- **Should `graph.yml` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._