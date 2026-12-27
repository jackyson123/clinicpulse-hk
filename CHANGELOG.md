# Changelog

## v1.1.0 — 2026-12-27

季度趨勢＋我關注嘅專科。

### Added

- **季度趨勢面板**：按所選專科對比本期 vs 上期官方統計嘅穩定新症中位數，列出 7 個聯網各自升／跌／持平週數、升跌彙總、升幅／跌幅最大聯網同歷期 sparkline；明確註明趨勢係官方統計變化，唔係個人輪候時間。
- **每季自動存檔**：`scripts/archive-history.mjs`（無依賴 Node script）抓取醫管局開放數據，驗證 8 專科 × 7 聯網 × 4 指標齊全後存入 `src/lib/waiting/history.json`；同統計期數字相同就唔寫檔。GitHub Actions workflow `archive-history.yml` 設計喺 2／5／8／11 月 1 日及 8 日（醫管局 1／4／7／10 月下旬公布之後）自動跑，有新一期先 commit；**但 workflow 檔案 push 被 GitHub App 權限擋住（403 Resource not accessible by integration，App 缺 workflows 寫入權限），檔案已備妥待開通權限或人手加入 `.github/workflows/`。**在此之前手動：`npm run data:history`。
- **第一期 seed**：2025-10-01 至 2026-09-30（下次官方更新 2027-01-29）已於 2026-12-27 由醫管局 live 端點存檔；未有上一期之前，面板如實顯示「已存檔第一期」同下次更新日，唔會作對比數字。live 新一期公布後，即使 Actions 未 commit，面板都會即時同存檔上期對比。
- **我關注嘅專科**：專科膠囊旁 ☆ 關注／取消關注，存 `localStorage`（`clinicpulse-hk:favourite-specialties:v1`，只存瀏覽器）；關注卡顯示全港穩定中位（7 聯網中位）、最快聯網同季度升跌，撳卡切換專科。
- **CI workflow**：`ci.yml`（push main／PR 跑 typecheck、lint、unit test、build），同樣待 workflows 權限開通後加入。
- 測試：新增 `tests/history.test.ts`（13 個：存檔完整性、series 合併、升跌對比、彙總、關注儲存解析）同 E2E 第 5 場景（趨勢面板＋關注持久化）。

### Notes

- 本機 Playwright headless shell 缺失，E2E 全套（15 個）未喺本機跑；新功能改用既有 Chromium 三視口（1440／980／390）實測通過（關注、localStorage reload 保留、趨勢字句、零橫向溢出）。OSM 地圖 tile 喺 sandbox 連唔到屬環境問題，與今次改動無關。

## v1.0.0 — 2026-12-26

首個公開版本：8 大專科 × 7 大聯網輪候對比、跨聯網省時計算機、49 間診所 Leaflet 地圖、轉介信準備清單、預約須知，繁／简／英＋Light／Dark，live https://clinicpulse-hk.vercel.app。
