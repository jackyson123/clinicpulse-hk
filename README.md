# 🏥 香港醫管局・專科門診輪候實況通 · ClinicPulse HK

> 醫院管理局專科門診（SOP）新症輪候時間實況：8 大專科 × 7 大醫院聯網對比、跨聯網省時計算機、49 間專科門診診所互動地圖、轉介信準備清單

[![Live](https://img.shields.io/badge/Live-clinicpulse--hk.vercel.app-0d9488)](https://clinicpulse-hk.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-jackyson123%2Fclinicpulse--hk-0f172a)](https://github.com/jackyson123/clinicpulse-hk)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-15.5.29-000000)
![React](https://img.shields.io/badge/React-19.2-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900)

- 🌐 **Live**：<https://clinicpulse-hk.vercel.app>
- 💻 **GitHub**：<https://github.com/jackyson123/clinicpulse-hk>
- 📡 **資料**：醫院管理局開放數據（專科門診新症輪候時間，每季更新）
- 🏥 **覆蓋**：8 大專科（內科、外科、骨科、眼科、耳鼻喉科、婦科、兒科、精神科）× 7 大醫院聯網｜49 間醫管局專科門診診所／醫院
- 🗓️ **本期官方統計**：2025-10-01 至 2026-09-30（下次官方更新：2027-01-29）

![ClinicPulse HK desktop](docs/clinicpulse-hk-desktop.png)

<p>
  <img src="docs/clinicpulse-hk-mobile.png" width="290" alt="ClinicPulse HK mobile" />
  <img src="docs/clinicpulse-hk-tablet.png" width="520" alt="ClinicPulse HK tablet" />
</p>

---

## 這是甚麼

香港醫管局每季公布專科門診新症輪候時間，但官方檔案係一堆 `cluster × specialty × category` 嘅長表格，好難一眼比較七個聯網邊個快。**ClinicPulse HK** 將官方開放數據整理成一個明亮醫療青綠（Teal）× 潔淨白卡 SaaS 儀表板：

- 一個畫面睇晒 **8 大專科 × 7 大聯網** 嘅 **緊急新症中位數、半緊急新症中位數、穩定新症中位數、穩定新症第 90 百分位（官方稱「最長」）** 輪候週數；
- **橫向對比圖**：按穩定中位數由快到慢排序，每行有中位數橫條、第 90 百分位刻度線、四項數字 chips，並為穩定新症最快聯網加上綠色「⚡ 最短輪候」徽章；
- **跨聯網省時計算機**：揀「現時所屬聯網」同「比較聯網」（預設推薦最短輪候聯網），即時計出穩定新症中位數／第 90 百分位可慳幾多週（≈ 幾多個月），附醫療須知；
- **互動香港專科診所地圖（Leaflet）**：49 間醫管局專科門診診所／醫院，按 7 大聯網分色，支援聯網篩選、診所搜尋、點擊睇名稱／地址／電話／所屬聯網及 Google 地圖路線；
- **季度趨勢**：每季把官方新一期存檔入 repo（`src/lib/waiting/history.json`，GitHub Actions workflow 檔案已備妥，待 App workflows 權限開通後啟用，見下），對比上季 8 專科 × 7 聯網穩定新症中位數升跌週數（升／跌／持平、升跌幅最大聯網、歷期走勢小圖）；註明係官方統計趨勢，唔係個人輪候時間；
- **我關注嘅專科**：撳專科膠囊旁邊粒星收藏關注專科（存 `localStorage`），一眼睇晒全港穩定中位（7 聯網中位）、最快聯網同季度升跌，撳卡即切換專科；
- **轉介信準備清單**：5 項可勾選文件／步驟，進度存 `localStorage`；
- **預約須知**：臨床分流三級、HA Go「預約通」步驟、跨聯網轉介要點、緊急情況提醒、2026-04-01 聯網合併說明；
- **繁中／简中／English**、**Light／Dark**、手機（390px）／平板（980px）／桌面（1440px）三視口零橫向溢出。

### 功能一覽

| 功能 | 說明 |
| --- | --- |
| 8 大專科膠囊 | 🫀 內科、🩹 外科、🦴 骨科、👁️ 眼科、👂 耳鼻喉科、🌸 婦科、🧒 兒科、🧠 精神科；對應官方 JSON 全部 8 個專科 |
| 4 個比較指標 | 穩定中位數（預設）／第 90 百分位／半緊急中位數／緊急中位數；切換時橫條以 520ms `cubic-bezier(0.2,0,0,1)` 重新伸縮，排序即時更新 |
| 7 大聯網對比 | 港島東 HKEC、港島西 HKWC、九龍中 KCC、九龍東 KEC、九龍西 KWC、新界東 NTEC、新界西 NTWC；每行列出緊急／半緊急／穩定中位／第 90 百分位 |
| 最短輪候徽章 | 以穩定新症中位數最小嘅聯網為準（唔係跟目前 tab），綠色漸變橫條＋「⚡ 最短輪候」徽章 |
| 頂部統計卡 | 全港穩定新症中位數（7 聯網中位）＋全港年度預約新症數、最短輪候聯網、最長輪候聯網（比最短多幾多週／月）、跨聯網最多可省 |
| 聯網聯動 | 撳圖表聯網橫條或地圖聯網 chip → 地圖只顯示該聯網診所並 fitBounds；再撳取消 |
| 跨聯網省時計算機 | 兩個下拉（現時所屬／比較聯網），預設「最慢 → 最快」；顯示可省週數、中位數與第 90 百分位各自省幾多、≈ 個月；「在地圖高亮比較聯網」一撳跳去地圖 |
| Leaflet 診所地圖 | 49 間官方診所（`facility-sop.json` 名稱／地址／座標），7 色標記、hover tooltip、點擊彈出 popup（聯網／地址／電話／此聯網穩定中位數／Google 地圖路線）；下方所選診所卡片有 `tel:` 一撳致電 |
| 診所搜尋 | 中／簡／英名稱及地址、多字詞、可與聯網篩選疊加；顯示「顯示 X / 49 間診所」 |
| 季度趨勢 | 每季官方數據由存檔 workflow（`archive-history.yml`，2／5／8／11 月 1 日＋8 日重試）自動存檔入 `history.json`——**workflow 檔案 push 暫被 GitHub App 權限擋住（403，App 缺 workflows 寫入權限），開通權限或人手加入 `.github/workflows/` 後即生效**；在此之前可手動 `npm run data:history` 存檔；趨勢面板按所選專科列 7 聯網本期 vs 上期穩定中位數、升跌週數 chips、升／跌／持平彙總同歷期 sparkline。今期（2025-10-01 至 2026-09-30）已 seed 存檔，下次官方更新 2027-01-29 公布後自動出現對比；live 新一期未存檔前亦會即時同存檔上期對比。明確註明：官方統計趨勢 ≠ 個人輪候時間 |
| 我關注嘅專科 | 專科膠囊旁 ☆ 一撳關注／取消，存 `localStorage` key `clinicpulse-hk:favourite-specialties:v1`（只存瀏覽器，唔上傳）；關注卡顯示全港穩定中位（7 聯網中位）、最快聯網、季度升跌（7 聯網中位變化），撳卡切換專科、撳星移除 |
| 轉介信準備清單 | 醫生轉介信正本、香港身份證、近 3 個月住址證明、舊藥單／化驗報告、HA Go「預約通」遞交新症預約；進度條＋重設，`localStorage` key `clinicpulse-hk:checklist:v1` |
| 預約須知 | 醫生轉介、臨床分流三級、穩定個案可選聯網（HA FAQ）、跨聯網要點、緊急情況找急症室、2026-04-01 聯網合併；HA Go 四步預約流程 |
| 三語 | 繁中（預設）／簡中／English 一撳切換，語言偏好存 `localStorage`；左上角中文品牌名**永遠保留** |
| Light／Dark | 記住偏好，首屏前 inline script 套用 `.dark`；Leaflet OSM 底圖用 CSS filter 轉深色 |
| 質感 | 醫療青綠主題、卡片 hover 微升、圖表行 stagger `riseIn`、`live-dot` 脈衝、地圖 pin drop／選取脈衝、popover `popIn`、按鈕 active scale；全部 150–520ms，支援 `prefers-reduced-motion` |

---

## 數據來源（醫院管理局開放數據）

| 用途 | 官方來源 | 擷取 |
| --- | --- | --- |
| 專科門診新症輪候時間（繁中） | <https://www.ha.org.hk/opendata/sop/sop-waiting-time-tc.json> | **即時**（server 每 15 分鐘重新抓取）＋內置最新官方快照後備 |
| 同一數據（簡中／英文） | `sop-waiting-time-sc.json`、`sop-waiting-time-en.json` | 只用於核對欄位；本頁顯示數字後再由介面自行翻譯，避免語言切換要重新連網 |
| 專科門診診所目錄 | <https://www.ha.org.hk/opendata/facility-sop.json> | 49 間診所名稱（繁／簡／英）、地址、聯網、經緯度 → `src/lib/clinics/clinics.json` |
| 醫院及醫療機構電話 | <https://www.ha.org.hk/visitor/ha_hosp_inst_hotline.asp?Content_ID=622&Parent_ID=10115&Ver=HTML&lang=CHIB5> | 44 間醫院／機構總機電話（`hotlines.official.html`） |
| 其餘 11 間診所電話 | 醫管局專科門診診所名單（按專科）、HAConnect 家庭醫學門診頁、伊利沙伯醫院社區復康中心頁 | 逐間核對後寫入 `scripts/build-clinics.py` 的 `MANUAL_PHONES`，每間都註明出處（`phoneSource`） |

- data.gov.hk 數據集頁：<https://data.gov.hk/tc-data/dataset/hospital-hadata-sop-waiting-time>（最後更新 2026-10-30；更新頻率：每季 1／4／7／10 月）
- 數據字典：<https://www.ha.org.hk/opendata/Data-Specification-for-SOP-Waiting-Time-tc.pdf>

### 官方欄位 → 本頁欄位

| 官方 `Category`（繁中 JSON） | 官方 `Category`（英文 JSON） | 本頁欄位 | 備註 |
| --- | --- | --- | --- |
| `緊急新症 - 中位數` | `Urgent Case - Median` | `urgentMedian` | 週數 |
| `半緊急新症 - 中位數` | `Semi-urgent Case - Median` | `semiMedian` | 週數 |
| `穩定新症 - 中位數` | `Stable Case - Median` | `stableMedian` | 週數 |
| `穩定新症 - 最長` | `Stable Case - The Longest` | `stable90` | **官方註明「最長（第 90 個百分位數）輪候時間」**：90% 新症可於該時間內就診 |
| `緊急新症`／`半緊急新症`／`穩定新症`／`總數`（`醫管局合計`） | `Urgent Case`／`Semi-urgent Case`／`Stable Case`／`Overall` | `overall` | 年度預約新症數目／百分比（`Description` 區分數目與百份比） |
| `下次更新日期` | `Next Update Date` | `nextUpdate` | `2027年1月29日` → `2027-01-29` |

- `Value` 格式：`「少於 1 星期」` → `0.5` 週（UI 顯示「少於 1 週」／`<1 wk`）；`「26 星期」` → `26`；`date_id_from` / `date_id_to`（`20251001` → `2025-10-01`）作為官方統計區間。
- 季度歷史存檔：`src/lib/waiting/history.json`（每期 8 專科 × 7 聯網 × 4 指標＋統計區間＋下次更新日），由 `scripts/archive-history.mjs` 抓取醫管局端點產生；GitHub Actions workflow（檔案已備妥，待 App workflows 權限開通後加入 repo）每季自動跑（醫管局 1／4／7／10 月下旬公布後，2／5／8／11 月 1 日及 8 日各跑一次），同統計期數字相同就唔 commit。手動跑：`npm run data:history`（或 `-- --from-file <snapshot.json>` 離線 seed）。
- 本期快照：`src/lib/waiting/snapshot/sop-waiting-time-tc.json`（2026-12-26 上午 HKT 從醫管局端點擷取，288 行；8 專科 × 7 聯網 × 4 指標 + 8 專科醫管局合計）。

### 聯網合併注意（如實標示）

官方本期輪候數據仍按 **舊 7 聯網界線**（港島東、港島西分開）；但 `facility-sop.json` 已跟隨 **2026-04-01 港島東＋港島西合併為「香港島醫院聯網」**，只列出 6 個聯網。本頁做法：

- 輪候數據照官方 7 聯網原樣呈現；
- 地圖把「香港島醫院聯網」嘅 15 間診所按合併前所屬聯網拆返開（港島東 8 間、港島西 7 間），令地圖 chips 同圖表可以一一對應；
- 介面「預約須知」同 README 都寫明呢點，唔會扮係官方新界線。

---

## API

```
GET /api/waiting
```

- `runtime = nodejs`、`preferredRegion = "hkg1"`、`dynamic = "force-dynamic"`。
- Server 記憶體 cache **15 分鐘**（`FEED_TTL_MS = 900_000`）；上游 `fetch(..., { cache: "no-store", signal: AbortSignal.timeout(20_000) })`。
- 上游失敗／格式唔完整（唔係 8×7×4 齊全）→ 自動退回內置官方快照，`source: "snapshot"`；上次成功嘅 live payload 仍在 cache 就優先繼續用。
- 回應 header：本地 `next start` 實測 `Cache-Control: public, s-maxage=900, stale-while-revalidate=1800`；上到 Vercel edge 會被正規化做 `cache-control: public`，重複請求見 `x-vercel-cache: HIT`（15 分鐘記憶體 cache 仍係 server 端實際 TTL）。
- 本地 E2E／測試可用 `CLINICPULSE_FORCE_SNAPSHOT=1` 強制快照模式。

```jsonc
{
  "source": "live",                    // "live" | "snapshot"
  "fetchedAt": "2026-12-26T03:17:28.455Z",
  "sourceUrl": "https://www.ha.org.hk/opendata/sop/sop-waiting-time-tc.json",
  "reportFrom": "2025-10-01",
  "reportTo": "2026-09-30",
  "nextUpdate": "2027-01-29",
  "specialties": {
    "medicine": {
      "clusters": {
        "hkec": { "urgentMedian": 1, "semiMedian": 6, "stableMedian": 31, "stable90": 72 },
        "hkwc": { "urgentMedian": 0.5, "semiMedian": 4, "stableMedian": 28, "stable90": 48 },
        "kcc":  { "urgentMedian": 1, "semiMedian": 6, "stableMedian": 61, "stable90": 99 },
        "kec":  { "urgentMedian": 1, "semiMedian": 5, "stableMedian": 29, "stable90": 76 },
        "kwc":  { "urgentMedian": 1, "semiMedian": 6, "stableMedian": 42, "stable90": 87 },
        "ntec": { "urgentMedian": 1, "semiMedian": 6, "stableMedian": 37, "stable90": 85 },
        "ntwc": { "urgentMedian": 0.5, "semiMedian": 6, "stableMedian": 48, "stable90": 66 }
      },
      "overall": {
        "total": 167440, "urgent": 9696, "semiUrgent": 29881, "stable": 126155,
        "urgentPct": 6, "semiPct": 18, "stablePct": 75
      }
    }
    // …其餘 7 個專科：surgery, ortho, eye, ent, gynae, paeds, psych
  }
}
```

> `0.5` 週 = 官方「少於 1 星期」。`null` 代表官方該行缺失（本期數據 8×7×4 齊全）。

---

## 專案結構

```
clinicpulse-hk/
├─ src/
│  ├─ app/
│  │  ├─ api/waiting/route.ts        # GET /api/waiting（live + 15 分鐘 cache + snapshot 後備）
│  │  ├─ globals.css                 # 視覺主題、Leaflet 皮膚、pin／popup、動效
│  │  ├─ layout.tsx                  # metadata、theme pre-paint script
│  │  └─ page.tsx
│  ├─ components/
│  │  ├─ ClinicPulseApp.tsx          # 狀態容器（語言／主題／專科／指標／聯網／calculator）
│  │  ├─ Header.tsx                  # 左上角 🏥 香港醫管局・專科門診輪候實況通 + 語言／主題
│  │  ├─ SpecialtyPills.tsx          # 8 大專科膠囊
│  │  ├─ StatStrip.tsx               # 4 張統計卡
│  │  ├─ ClusterChart.tsx            # 7 聯網橫向對比圖（4 指標 + 第90刻度 + 最短輪候徽章）
│  │  ├─ MapPanel.tsx                # 地圖面板：聯網 chips、搜尋、所選診所卡
│  │  ├─ ClinicsMap.tsx              # Leaflet（client-only dynamic import）
│  │  ├─ Calculator.tsx              # 跨聯網省時計算機
│  │  ├─ TrendPanel.tsx              # 季度趨勢（本期 vs 上期穩定中位升跌 + sparkline）
│  │  ├─ FavouriteSpecialties.tsx    # 我關注嘅專科卡（localStorage）
│  │  ├─ Checklist.tsx               # 轉介信準備清單（localStorage）
│  │  ├─ NotesPanel.tsx              # 預約須知 + HA Go 步驟
│  │  └─ Footer.tsx                  # 資料來源、統計區間、下次更新、免責
│  └─ lib/
│     ├─ waiting/{types,clusters,specialties,parse,metrics,feed,history,favourites}.ts
│     ├─ waiting/history.json        # 每季官方存檔（Actions 自動更新）
│     ├─ waiting/snapshot/sop-waiting-time-tc.json   # 官方快照後備
│     ├─ clinics/{index.ts,clinics.json,facility-sop.official.json,hotlines.official.html}
│     ├─ i18n.ts                     # 繁／簡／英字典
│     └─ format.ts                   # HKT 時間、千分位、escapeHtml
├─ tests/{waiting,clinics,history}.test.ts   # Vitest 單元測試（44 個）
├─ e2e/smoke.spec.ts                 # Playwright E2E（4 場景 × 3 視口 = 12）
├─ scripts/
│  ├─ build-clinics.py               # facility-sop.json + hotline 頁 → clinics.json（可重跑）
│  ├─ archive-history.mjs            # 每季存檔官方數據入 history.json（無依賴，Actions 用）
│  └─ shoot-live.mjs                 # 上線 Vercel 後三視口實測 + 下載截圖
├─ .github/workflows/{ci,archive-history}.yml   # CI＋每季存檔（待 App workflows 權限開通後加入）
├─ CHANGELOG.md
├─ docs/                             # README 截圖
├─ public/icon.svg
├─ vercel.json                       # regions: ["hkg1"], api maxDuration: 60
└─ playwright.config.ts / vitest.config.mts / tailwind.config.ts …
```

---

## 本地開發

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

重新產生診所資料（可選，需要 Python 3）：

```bash
# 先從醫管局網頁重新下載 facility-sop.json 與 hotline HTML 至 src/lib/clinics/ 對應檔名
npm run data:clinics
```

### 測試與品質檢查

```bash
npx tsc --noEmit       # TypeScript strict
npm run lint           # ESLint（next/core-web-vitals + next/typescript）
npm run build          # Next.js production build
npm test               # Vitest：44 個單元測試（解析、8×7×4 完整性、排序、中位數、省時、診所資料、季度趨勢對比、關注專科儲存）
npm run test:e2e       # Playwright：5 場景 × 3 視口 = 15 個 E2E（1440×900 / 980×1400 / 390×844）
```

E2E `webServer` 用 `CLINICPULSE_FORCE_SNAPSHOT=1 next start -p 3501`，確保切專科、切換指標即時同確定；live 模式另外對 Vercel 實測（見下）。

| 檢查 | 結果 |
| --- | --- |
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm run lint` | ✅ 0 errors / 0 warnings |
| `npm run build` | ✅ Next.js 15.5.29，First Load JS 138 kB（`/`，v1.1.0） |
| `npm test` | ✅ 3 files · 44 tests passed（v1.1.0，含 13 個季度趨勢／關注專科測試） |
| `npm run test:e2e` | v1.0.0 時 ✅ 12 passed（4 場景 × 3 視口）；v1.1.0 新增第 5 場景（季度趨勢＋關注持久化），本機缺 Playwright headless shell 未能跑全套，改用既有 Chromium 三視口（1440／980／390）實測新功能：趨勢面板、下次更新日、免責字句、星號關注、localStorage reload 保留、零橫向溢出全部 ✅（OSM tile 喺 sandbox 連唔到屬環境問題） |
| 本機 live API 實測（`next start`，無 snapshot flag） | ✅ `source: "live"`，第一次 1.28s（上游醫管局），第二次 5ms（同 `fetchedAt`，命中 15 分鐘記憶體 cache）；`Cache-Control: public, s-maxage=900, stale-while-revalidate=1800` |

---

## 部署（Vercel）

- `vercel.json`：`framework: nextjs`、`regions: ["hkg1"]`、`functions["src/app/api/**/route.ts"] = { regions: ["hkg1"], maxDuration: 60 }`。
- API route 亦 export `preferredRegion = "hkg1"`。
- 無需環境變數；Vercel 自動 `next build`。資料快照已跟 repo 打包，上游唔通仍然有官方數據可睇。
- Live：<https://clinicpulse-hk.vercel.app>
- 上線實測：`BASE=https://clinicpulse-hk.vercel.app OUT=downloads PREFIX=clinicpulse-hk node scripts/shoot-live.mjs` → **LIVE CHECK: ALL OK**

### 上線實測（2026-12-26 11:21–11:22 HKT）

| 項目 | 結果 |
| --- | --- |
| Deployment | `dpl_4nL3AarrXAvaVe5F76z2qoEn5yR9`（首次 import，43 秒 build 成功，Production，commit `0e734fd`） |
| Region | `x-vercel-id: pdx1::hkg1::…` → function 喺 **hkg1** 執行（`vercel.json` 覆蓋帳戶預設） |
| API `/api/waiting` | 200 · `source: "live"` · `fetchedAt 2026-12-26T03:21:32Z`（11:21 HKT）· 8 專科 × 7 聯網齊全 · **5,474 bytes** · 95 ms · `x-vercel-cache: HIT` · 統計期 2025-10-01→2026-09-30 · 下次更新 2027-01-29 |
| 桌面 1440×900 | 200 · 0 console／hydration／page error · 0 overflow · 49 pins · 6 tiles · `mode: live` · `brandLeft 70 / brandTop 10` · 截圖 `downloads/clinicpulse-hk-desktop.png` |
| 平板 980×1400 | 200 · 0 error · 0 overflow · 49 pins · 6 tiles · `mode: live` · 截圖 `downloads/clinicpulse-hk-tablet.png` |
| 手機 390×844 | 200 · 0 error · 0 overflow · 49 pins · 6 tiles · `mode: live` · `brandLeft 58 / brandTop 11` · 截圖 `downloads/clinicpulse-hk-mobile.png` |
| 桌面實測操作 | 眼科 → 港島東 25 週最快 ✓ · 第90百分位 tab → 港島東 56 週、中位刻度隱藏 ✓ · 內科 → 港島西 28 週最快 ✓ · 計算機 新界東→港島西 省 9 週（第90 省 37 週）✓ · 撳港島東橫條 → 地圖 8/49 pins ✓ · 撳東區尤德夫人那打素醫院 pin → popup + 所選診所卡（2595 6111、31 週）✓ · 搜「眼科」→ 2/49 ✓ · EN／SC 切換品牌中文名保留 ✓ · Dark 切換 ✓ · 清單 1/5 → 重設 0/5 ✓ |

> 即時數字會隨醫管局更新而變；`fetchedAt` 同 header「更新 HH:MM HKT」會跟每次 15 分鐘 cache 刷新。官方下一期（2027-01-29）公布後，API 會自動抓到新數字，無需改 code。

---

## 注意事項 / 限制

- **只讀公開資料**：本工具唔會代你預約、登入或付款；一切預約、分流、收症安排以醫管局公布為準。本工具與醫院管理局無關。
- **輪候時間係官方統計，唔係個人實際輪候時間**：官方每季更新（本期 2025-10-01 至 2026-09-30，下次更新 2027-01-29）；醫護人員會按臨床情況分流，個別病人實際輪候可長可短。
- **「最長」＝第 90 百分位**：醫管局腳註定義「最長（第 90 個百分位數）輪候時間」＝ 90% 新症可於該時間內就診。本頁統一標示「第 90 百分位」，唔會寫成第 90 百分位而無說明。
- **全港數字**：官方 `醫管局合計` 只提供預約新症數目／百分比，冇「全港輪候中位數」；頂部「全港穩定新症中位數」係 **7 個聯網中位數嘅中位數**（介面已標明「7 聯網中位」），唔係官方直接發布嘅全港中位數。
- **跨聯網省時計算機**：只係把兩個聯網官方穩定新症中位數／第 90 百分位相減（負數 floor 為 0），假設你獲編排到目標聯網嘅穩定新症隊列；實際要醫生轉介信、視乎目標聯網收症安排及名額。緊急／半緊急個案會優先分流，唔受呢個計算影響。
- **診所電話**：主要係醫院／機構總機（HA Hospital Hotlines）或該診所喺醫管局專科門診名單列出嘅電話；唔係個別醫生直線。每間診所嘅 `phoneSource` 記錄咗出處。
- **49 間診所**：`facility-sop.json` 備註「目錄包括提供臨床專科及專職醫療服務的診所」；部分並非全部 8 個專科都有，所以地圖診所數量係按聯網列晒目錄，唔會按專科再篩（官方診所目錄冇逐科對應）。
- **港島聯網拆分**：見上面「聯網合併注意」——地圖按 2026-04-01 之前嘅舊聯網界線把香港島診所拆做港島東／港島西，方便同輪候表對照；官方已合併為香港島醫院聯網。
- **季度趨勢**：只對比官方統計區間嘅穩定新症中位數，唔係個人輪候時間；2026-12-27 上線時只存檔咗第一期（2025-10-01 至 2026-09-30），要等醫管局 2027-01-29 公布下一期先有升跌對比，介面會如實顯示「已存檔第一期」而唔會作數。關注專科只存瀏覽器 `localStorage`，清瀏覽器資料會消失，唔會上傳。
- **快照**：`src/lib/waiting/snapshot/sop-waiting-time-tc.json` 為 2026-12-26 上午 HKT 擷取嘅官方快照；只有 live 失敗時才用，UI header 會轉「官方快照」黃色徽章＋顯示提示橫幅。
- **地圖底圖**：OpenStreetMap 公開 tile，需要網絡；離線或 tile 被擋時圖面會係淡色底，但標記／popup／搜尋仍可用。

---

## English

**ClinicPulse HK** turns the Hospital Authority's quarterly specialist outpatient (SOP) new-case waiting-time open data into a fast, trilingual (Traditional Chinese / Simplified Chinese / English) dashboard:

- Compare **8 specialties × 7 hospital clusters** across urgent median, semi-urgent median, stable median and the stable **90th percentile** ("The Longest" in HA's dataset) — with a green "shortest wait" badge on the fastest cluster for stable cases.
- A **cross-cluster time saver** estimates how many weeks (and months) a stable new case could save by moving cluster, plus a 90th-percentile saving and HA referral notes.
- An interactive **Leaflet map** of all **49 HA specialist outpatient clinics** from `facility-sop.json`, coloured by cluster, with cluster filters, search, clinic name/address/phone popups and Google Maps directions.
- **Quarterly trend**: GitHub Actions archives each HA release into the repo (`history.json`) and the panel compares stable-median weeks vs last quarter per specialty × cluster (up/down/flat, biggest moves, sparklines) — official statistics, not an individual's wait. The first period (2025-10-01 → 2026-09-30) is seeded; comparisons appear after HA's 2027-01-29 update.
- **My specialties**: star any specialty to follow it (browser `localStorage` only) with its HK stable median, fastest cluster and quarterly change.
- A **referral checklist** persisted in `localStorage`, booking notes, HA Go steps, Light/Dark theme and three viewports with zero horizontal overflow.

**Data**: HA open data — `sop-waiting-time-tc.json` (live, server-cached 15 minutes, bundled official snapshot fallback), `facility-sop.json` for clinics, and HA's official hospital hotline list for phone numbers. Figures are official 12-month statistics (2025-10-01 → 2026-09-30; next HA update 2027-01-29), not an individual patient's wait. HA note: the "longest" wait is the 90th percentile. HK East and HK West merged into the Hong Kong Island Cluster on 2026-04-01 while this waiting-time release still uses the legacy 7 clusters; map pins split Hong Kong Island clinics by their legacy cluster so they line up with the chart.

Live: <https://clinicpulse-hk.vercel.app> · Source: <https://github.com/jackyson123/clinicpulse-hk>

Data source: Hospital Authority open data (`ha.org.hk/opendata`). This project is not affiliated with the Hospital Authority and only reads public data.

## License

[MIT](./LICENSE) © 2026 Jacky
