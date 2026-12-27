import type { Lang, LocaleText } from "./waiting/types";

export const LANGS: { id: Lang; label: string; full: string }[] = [
  { id: "tc", label: "繁", full: "繁體中文" },
  { id: "sc", label: "简", full: "简体中文" },
  { id: "en", label: "EN", full: "English" },
];

const S = {
  subtitle: {
    tc: "專科門診新症輪候實況與跨聯網省時計算機",
    sc: "专科门诊新症轮候实况与跨联网省时计算器",
    en: "Specialist outpatient waiting times & cross-cluster time saver",
  },
  live: { tc: "即時官方數據", sc: "即时官方数据", en: "Live official data" },
  snapshot: { tc: "官方快照", sc: "官方快照", en: "Official snapshot" },
  updatedAt: { tc: "更新 {time} HKT", sc: "更新 {time} HKT", en: "Updated {time} HKT" },
  switchTheme: { tc: "切換深色／淺色模式", sc: "切换深色／浅色模式", en: "Toggle dark / light mode" },
  switchLang: { tc: "切換語言", sc: "切换语言", en: "Switch language" },

  // Stat strip
  statMedianLabel: { tc: "全港穩定新症中位數", sc: "全港稳定新症中位数", en: "HK-wide stable median" },
  statMedianSub: {
    tc: "7 聯網中位 · 全港年度預約新症 {total} 宗",
    sc: "7 联网中位 · 全港年度预约新症 {total} 宗",
    en: "Median of 7 clusters · {total} new-bookings / year",
  },
  statFastestLabel: { tc: "最短輪候聯網", sc: "最短轮候联网", en: "Fastest cluster" },
  statFastestSub: {
    tc: "穩定新症中位數 · {clinics} 間門診診所",
    sc: "稳定新症中位数 · {clinics} 间门诊诊所",
    en: "Stable new case median · {clinics} SOP clinics",
  },
  statSlowestLabel: { tc: "最長輪候聯網", sc: "最长轮候联网", en: "Slowest cluster" },
  statSlowestSub: {
    tc: "比最短多 {weeks}（約 {months}）",
    sc: "比最短多 {weeks}（约 {months}）",
    en: "{weeks} longer than fastest (≈ {months})",
  },
  statSavingLabel: { tc: "跨聯網最多可省", sc: "跨联网最多可省", en: "Max cross-cluster saving" },
  statSavingSub: {
    tc: "約 {months} · 穩定新症中位數",
    sc: "约 {months} · 稳定新症中位数",
    en: "≈ {months} on stable median",
  },
  shortestBadge: { tc: "最短輪候", sc: "最短轮候", en: "Shortest wait" },

  // Chart
  chartTitle: { tc: "7 大醫院聯網輪候時間比較", sc: "7 大医院联网轮候时间比较", en: "7 hospital clusters compared" },
  chartSubtitle: {
    tc: "{specialty} · 官方統計 {from} 至 {to}",
    sc: "{specialty} · 官方统计 {from} 至 {to}",
    en: "{specialty} · Official period {from} → {to}",
  },
  metric_stableMedian: { tc: "穩定中位數", sc: "稳定中位数", en: "Stable · median" },
  metric_stable90: { tc: "第90百分位", sc: "第90百分位", en: "Stable · 90th pct" },
  metric_semiMedian: { tc: "半緊急中位數", sc: "半紧急中位数", en: "Semi-urgent · median" },
  metric_urgentMedian: { tc: "緊急中位數", sc: "紧急中位数", en: "Urgent · median" },
  metricTabsLabel: { tc: "選擇比較指標", sc: "选择比较指标", en: "Choose metric" },
  rowUrgent: { tc: "緊急", sc: "紧急", en: "Urgent" },
  rowSemi: { tc: "半緊急", sc: "半紧急", en: "Semi-urgent" },
  rowStable: { tc: "穩定中位", sc: "稳定中位", en: "Stable median" },
  rowP90: { tc: "第90百分位", sc: "第90百分位", en: "90th pct" },
  shortestLegend: { tc: "最短輪候", sc: "最短轮候", en: "Shortest wait" },
  medianLegend: { tc: "中位數", sc: "中位数", en: "Median" },
  p90Legend: { tc: "第90百分位（最長）", sc: "第90百分位（最长）", en: "90th percentile (longest)" },
  p90Note: {
    tc: "官方「最長」輪候時間即第 90 百分位：90% 新症可於該時間內就診。",
    sc: "官方「最长」轮候时间即第 90 百分位：90% 新症可于该时间内就诊。",
    en: "HA's “longest” wait is the 90th percentile: 90% of new cases are seen sooner.",
  },
  chartHint: {
    tc: "撳聯網橫條可在地圖聯動高亮該聯網診所",
    sc: "点联网横条可在地图联动高亮该联网诊所",
    en: "Tap a cluster bar to highlight its clinics on the map",
  },
  snapshotNotice: {
    tc: "未能連線醫管局伺服器，現顯示內置官方快照（{date} 擷取）。",
    sc: "未能连线医管局服务器，现显示内置官方快照（{date} 提取）。",
    en: "HA server unreachable — showing the bundled official snapshot (captured {date}).",
  },
  clinicCount: { tc: "{n} 間診所", sc: "{n} 间诊所", en: "{n} clinics" },

  // Map
  mapTitle: { tc: "香港專科門診診所地圖", sc: "香港专科门诊诊所地图", en: "HK specialist outpatient clinics map" },
  mapSubtitle: {
    tc: "{n} 間醫管局專科門診診所／醫院 · 按 7 大聯網分色",
    sc: "{n} 间医管局专科门诊诊所／医院 · 按 7 大联网分色",
    en: "{n} HA specialist outpatient clinics · coloured by cluster",
  },
  mapFilterAll: { tc: "全部聯網", sc: "全部联网", en: "All clusters" },
  mapSearchPlaceholder: { tc: "搜尋診所名稱／地區…", sc: "搜索诊所名称／地区…", en: "Search clinic or district…" },
  mapSearchClear: { tc: "清除搜尋", sc: "清除搜索", en: "Clear search" },
  mapShowing: { tc: "顯示 {shown} / {total} 間診所", sc: "显示 {shown} / {total} 间诊所", en: "Showing {shown} / {total} clinics" },
  mapNoResults: {
    tc: "找不到符合的診所，試下其他關鍵字或聯網。",
    sc: "找不到符合条件的诊所，试试其他关键字或联网。",
    en: "No clinics match — try another keyword or cluster.",
  },
  mapPopupCluster: { tc: "所屬聯網", sc: "所属联网", en: "Cluster" },
  mapPopupAddress: { tc: "地址", sc: "地址", en: "Address" },
  mapPopupPhone: { tc: "電話", sc: "电话", en: "Phone" },
  mapPopupDirections: { tc: "Google 地圖路線", sc: "Google 地图路线", en: "Directions on Google Maps" },
  mapPopupStable: { tc: "此聯網穩定新症中位數", sc: "此联网稳定新症中位数", en: "Cluster stable median" },
  selectedClinic: { tc: "所選診所", sc: "所选诊所", en: "Selected clinic" },
  selectedClinicHint: {
    tc: "撳地圖標記或上面搜尋結果，睇診所詳細資料。",
    sc: "点地图标记或上面搜索结果，查看诊所详细资料。",
    en: "Tap a map marker or a search result to see clinic details.",
  },
  mapLegend: { tc: "聯網顏色", sc: "联网颜色", en: "Cluster colours" },
  callNow: { tc: "致電查詢", sc: "致电查询", en: "Call" },
  directions: { tc: "路線", sc: "路线", en: "Directions" },

  // Calculator
  calcTitle: { tc: "跨聯網省時計算機", sc: "跨联网省时计算器", en: "Cross-cluster time saver" },
  calcSubtitle: { tc: "比較穩定新症輪候時間，計下搬聯網可以慳幾多", sc: "比较稳定新症轮候时间，计算跨联网可以节省多少", en: "Compare stable new-case waits between clusters" },
  calcOrigin: { tc: "現時所屬聯網", sc: "现时所属联网", en: "Your current cluster" },
  calcCompare: { tc: "比較聯網", sc: "比较联网", en: "Compare with" },
  calcRecommended: { tc: "推薦", sc: "推荐", en: "Recommended" },
  calcSavedHeadline: { tc: "預計可省 {weeks}", sc: "预计可省 {weeks}", en: "Saves {weeks}" },
  calcSavedSub: { tc: "約 {months} · 以穩定新症中位數計", sc: "约 {months} · 以稳定新症中位数计", en: "≈ {months} on the stable median" },
  calcNoSaving: { tc: "比較聯網唔會更快", sc: "比较联网不会更快", en: "The comparison cluster is not faster" },
  calcAlreadyFastest: {
    tc: "你已身處最短輪候聯網",
    sc: "你已身处最短轮候联网",
    en: "You are already in the fastest cluster",
  },
  calcAlreadyFastestSub: {
    tc: "可以比較其他聯網，睇下第 90 百分位有冇差別。",
    sc: "可以比较其他联网，看看第 90 百分位有没有差别。",
    en: "Compare another cluster to check the 90th-percentile difference.",
  },
  calcOriginWait: { tc: "現時輪候", sc: "现时轮候", en: "Now" },
  calcCompareWait: { tc: "比較輪候", sc: "比较轮候", en: "Compare" },
  calcPairHint: { tc: "（中位／第90）", sc: "（中位／第90）", en: "(median / 90th pct)" },
  calcNoSavingSub: { tc: "試下揀「{cluster}」（最短輪候）", sc: "试试选「{cluster}」（最短轮候）", en: "Try “{cluster}” (shortest wait)" },
  calcMedianLabel: { tc: "中位數可省", sc: "中位数可省", en: "Median saving" },
  calcP90Label: { tc: "第90百分位可省", sc: "第90百分位可省", en: "90th pct saving" },
  calcShowMap: { tc: "在地圖高亮比較聯網", sc: "在地图高亮比较联网", en: "Highlight on map" },
  calcNotesTitle: { tc: "轉介須知", sc: "转介须知", en: "Referral notes" },
  calcNote1: {
    tc: "跨聯網轉介須由醫生發出轉介信，並視乎目標聯網的收症安排及名額。",
    sc: "跨联网转介须由医生发出转介信，并视乎目标联网的收症安排及名额。",
    en: "Cross-cluster referrals need a doctor's referral letter and depend on the receiving cluster's intake arrangements.",
  },
  calcNote2: {
    tc: "緊急個案會按臨床分流優先處理：醫管局目標為緊急新症中位數 ≤2 週、半緊急 ≤8 週。",
    sc: "紧急个案会按临床分流优先处理：医管局目标为紧急新症中位数 ≤2 周、半紧急 ≤8 周。",
    en: "Urgent cases are triaged first: HA targets a median of ≤2 weeks for urgent and ≤8 weeks for semi-urgent cases.",
  },
  calcNote3: {
    tc: "HA 常見問答：穩定個案病人可自行選擇聯網預約新症，醫護安排時亦會考慮病情及所需服務。",
    sc: "HA 常见问答：稳定个案病人可自行选择联网预约新症，医护安排时亦会考虑病情及所需服务。",
    en: "HA FAQ: stable patients may choose their cluster when booking, though clinicians also weigh the condition and service needed.",
  },
  calcNote4: {
    tc: "數字按官方 7 聯網統計計算，只供參考，不代表個別病人的實際輪候時間。",
    sc: "数字按官方 7 联网统计计算，只供参考，不代表个别病人的实际轮候时间。",
    en: "Figures are computed from official 7-cluster statistics, for reference only — not an individual's actual wait.",
  },

  // Checklist
  checklistTitle: { tc: "轉介信準備清單", sc: "转介信准备清单", en: "Referral checklist" },
  checklistSubtitle: { tc: "新症預約前執齊文件 · 進度自動保存", sc: "新症预约前备齐文件 · 进度自动保存", en: "Get your documents ready before booking · progress saved" },
  checklistProgress: { tc: "已準備 {done} / {total}", sc: "已准备 {done} / {total}", en: "{done} / {total} ready" },
  checklistReset: { tc: "重設清單", sc: "重置清单", en: "Reset" },
  checklistLocal: { tc: "進度只保存在此瀏覽器（localStorage）。", sc: "进度只保存在此浏览器（localStorage）。", en: "Progress is stored only in this browser (localStorage)." },
  mustBring: { tc: "必備", sc: "必备", en: "Required" },
  check1Title: { tc: "醫生轉介信正本", sc: "医生转介信正本", en: "Original doctor's referral letter" },
  check1Note: { tc: "由註冊西醫簽發，列明要轉介的專科", sc: "由注册西医签发，列明要转介的专科", en: "Issued by a registered doctor, naming the specialty" },
  check2Title: { tc: "香港身份證", sc: "香港身份证", en: "Hong Kong identity card" },
  check2Note: { tc: "或香港出生證明書（11 歲以下兒童）", sc: "或香港出生证明书（11 岁以下儿童）", en: "Or HK birth certificate for children under 11" },
  check3Title: { tc: "近 3 個月住址證明", sc: "近 3 个月住址证明", en: "Proof of address (last 3 months)" },
  check3Note: { tc: "水電煤單、銀行月結單或政府信件", sc: "水电煤单、银行月结单或政府信件", en: "Utility bill, bank statement or government letter" },
  check4Title: { tc: "舊藥單／化驗報告", sc: "旧药单／化验报告", en: "Old prescriptions / lab reports" },
  check4Note: { tc: "如有，帶齊有助醫護人員分流及診症", sc: "如有，带齐有助医护人员分流及诊症", en: "If you have them — helps triage and consultation" },
  check5Title: { tc: "HA Go「預約通」遞交新症預約", sc: "HA Go「预约通」递交新症预约", en: "Submit booking via HA Go “預約通”" },
  check5Note: { tc: "已登記 HA Go 並遞交／確認專科新症預約", sc: "已登记 HA Go 并递交／确认专科新症预约", en: "Registered for HA Go and submitted / confirmed your new-case booking" },

  // Notes
  notesTitle: { tc: "預約須知", sc: "预约须知", en: "Before you book" },
  notesSubtitle: { tc: "新症流程、臨床分流與聯網安排", sc: "新症流程、临床分流与联网安排", en: "New-case flow, triage and cluster arrangements" },
  note1Title: { tc: "須經醫生轉介", sc: "须经医生转介", en: "Doctor's referral required" },
  note1Body: { tc: "專科門診新症須由註冊醫生轉介，不能自行掛號。預約時帶同轉介信正本。", sc: "专科门诊新症须由注册医生转介，不能自行挂号。预约时带同转介信正本。", en: "New specialist outpatient cases require a referral from a registered doctor — walk-in self-booking is not accepted. Bring the original letter." },
  note2Title: { tc: "臨床分流三級", sc: "临床分流三级", en: "Three triage categories" },
  note2Body: { tc: "新症經護士甄別及專科醫生覆核後分為緊急、半緊急、穩定。醫管局目標：緊急中位數 ≤2 週、半緊急 ≤8 週。", sc: "新症经护士甄别及专科医生复核后分为紧急、半紧急、稳定。医管局目标：紧急中位数 ≤2 周、半紧急 ≤8 周。", en: "After nurse screening and specialist review, new cases are classed urgent, semi-urgent or stable. HA targets: urgent median ≤2 weeks, semi-urgent ≤8 weeks." },
  note3Title: { tc: "穩定個案可選聯網", sc: "稳定个案可选联网", en: "Stable cases may choose a cluster" },
  note3Body: { tc: "HA 常見問答指穩定個案病人可自行選擇聯網預約新症，醫護人員安排時亦會考慮病情及所需服務。", sc: "HA 常见问答指稳定个案病人可自行选择联网预约新症，医护人员安排时亦会考虑病情及所需服务。", en: "HA's FAQ says stable patients may choose which cluster to book with; clinicians still consider the condition and services needed." },
  note4Title: { tc: "跨聯網轉介要點", sc: "跨联网转介要点", en: "Cross-cluster referrals" },
  note4Body: { tc: "需要醫生轉介信，並視乎目標聯網的收症安排及名額；本頁計算機只估算時間差。", sc: "需要医生转介信，并视乎目标联网的收症安排及名额；本页计算器只估算时间差。", en: "Needs a doctor's referral letter and depends on the receiving cluster's intake and quotas; the calculator only estimates the time gap." },
  note5Title: { tc: "緊急情況勿等專科", sc: "紧急情况勿等专科", en: "Emergency? Don't wait" },
  note5Body: { tc: "如胸痛、呼吸困難、中風徵狀或嚴重出血，請即前往急症室或致電 999。", sc: "如胸痛、呼吸困难、中风征状或严重出血，请即前往急症室或致电 999。", en: "For chest pain, breathing difficulty, stroke signs or severe bleeding, go to A&E or call 999 immediately." },
  note6Title: { tc: "2026-04-01 聯網合併", sc: "2026-04-01 联网合并", en: "Cluster merger · 1 Apr 2026" },
  note6Body: { tc: "港島東及港島西已於 2026-04-01 合併為香港島醫院聯網；官方輪候數據今期仍按舊 7 聯網界線公布，地圖則按舊界線拆開港島診所方便對照。", sc: "港岛东及港岛西已于 2026-04-01 合并为香港岛医院联网；官方轮候数据今期仍按旧 7 联网界线公布，地图则按旧界线拆开港岛诊所方便对照。", en: "HK East and HK West merged into the Hong Kong Island Cluster on 1 Apr 2026. This waiting-time release still uses the old 7-cluster split; map markers split HK Island clinics the same way for comparison." },

  // Steps
  stepsTitle: { tc: "HA Go 新症預約步驟", sc: "HA Go 新症预约步骤", en: "Booking steps with HA Go" },
  step1: { tc: "下載 HA Go 並完成帳戶登記", sc: "下载 HA Go 并完成账户登记", en: "Download HA Go and register your account" },
  step2: { tc: "帶同醫生轉介信，用 HA Go「預約通」遞交專科新症預約申請", sc: "带同医生转介信，用 HA Go「预约通」递交专科新症预约申请", en: "With your referral letter, submit a new-case booking via HA Go “預約通”" },
  step3: { tc: "護士甄別及醫生覆核後收到分流類別及預約日期", sc: "护士甄别及医生复核后收到分流类别及预约日期", en: "After nurse screening and doctor review you receive your triage category and appointment date" },
  step4: { tc: "帶齊清單文件準時到診所登記", sc: "带齐清单文件准时到诊所登记", en: "Bring the checklist documents to the clinic on the day" },

  // Quarterly trend + favourite specialties
  trendTitle: { tc: "季度趨勢", sc: "季度趋势", en: "Quarterly trend" },
  trendSubtitle: {
    tc: "{specialty} · 穩定新症中位數與上季官方統計對比（週）",
    sc: "{specialty} · 稳定新症中位数与上季官方统计对比（周）",
    en: "{specialty} · Stable median vs last quarter's official statistics (weeks)",
  },
  trendPeriods: {
    tc: "本期 {from} 至 {to} · 上期 {prevFrom} 至 {prevTo}",
    sc: "本期 {from} 至 {to} · 上期 {prevFrom} 至 {prevTo}",
    en: "This period {from} → {to} · Previous {prevFrom} → {prevTo}",
  },
  trendThisPeriod: { tc: "本期", sc: "本期", en: "Now" },
  trendLastPeriod: { tc: "上期", sc: "上期", en: "Prev" },
  trendChange: { tc: "升跌", sc: "升跌", en: "Change" },
  trendUp: { tc: "升 {weeks}", sc: "升 {weeks}", en: "▲ {weeks}" },
  trendDown: { tc: "跌 {weeks}", sc: "跌 {weeks}", en: "▼ {weeks}" },
  trendFlat: { tc: "持平", sc: "持平", en: "No change" },
  trendSummary: {
    tc: "7 個聯網中：{up} 個升、{down} 個跌、{flat} 個持平",
    sc: "7 个联网中：{up} 个升、{down} 个跌、{flat} 个持平",
    en: "Of 7 clusters: {up} up, {down} down, {flat} unchanged",
  },
  trendBiggestRise: { tc: "升幅最大：{cluster} +{weeks}", sc: "升幅最大：{cluster} +{weeks}", en: "Biggest rise: {cluster} +{weeks}" },
  trendBiggestFall: { tc: "跌幅最大：{cluster} −{weeks}", sc: "跌幅最大：{cluster} −{weeks}", en: "Biggest fall: {cluster} −{weeks}" },
  trendNoPrevious: {
    tc: "已存檔第一期官方統計（{from} 至 {to}）。醫管局下次更新（{next}）公布後，呢度會自動顯示同上季嘅升跌對比。",
    sc: "已存档第一期官方统计（{from} 至 {to}）。医管局下次更新（{next}）公布后，这里会自动显示与上季的升跌对比。",
    en: "First official period archived ({from} → {to}). After HA's next update ({next}), quarter-on-quarter changes will appear here automatically.",
  },
  trendNoPreviousNoDate: {
    tc: "已存檔第一期官方統計（{from} 至 {to}）。下一季公布後，呢度會自動顯示升跌對比。",
    sc: "已存档第一期官方统计（{from} 至 {to}）。下一季公布后，这里会自动显示升跌对比。",
    en: "First official period archived ({from} → {to}). Quarter-on-quarter changes will appear here after the next release.",
  },
  trendDisclaimer: {
    tc: "趨勢係醫管局官方統計嘅季度變化，唔係個人輪候時間；個別病人實際輪候視乎臨床分流同病情，可長可短。",
    sc: "趋势是医管局官方统计的季度变化，不是个人轮候时间；个别病人实际轮候视乎临床分流和病情，可长可短。",
    en: "Trends show quarterly changes in HA official statistics — not an individual's waiting time, which depends on triage and condition.",
  },
  trendArchived: {
    tc: "歷史數據由 GitHub Actions 每季自動存檔入 repo（已存 {n} 期）",
    sc: "历史数据由 GitHub Actions 每季自动存档入 repo（已存 {n} 期）",
    en: "History is archived into the repo each quarter by GitHub Actions ({n} period(s) stored)",
  },
  favTitle: { tc: "我關注嘅專科", sc: "我关注的专科", en: "My specialties" },
  favSubtitle: {
    tc: "撳專科旁邊粒星加入關注 · 只保存在此瀏覽器（localStorage）",
    sc: "点专科旁边的星加入关注 · 只保存在此浏览器（localStorage）",
    en: "Tap the star beside a specialty to follow it · stored only in this browser (localStorage)",
  },
  favEmpty: {
    tc: "未有關注專科。撳上面專科膠囊旁邊嘅 ☆，就可以喺度一眼睇晒關注專科嘅中位數、 最快聯網同季度升跌。",
    sc: "未有关注专科。点上面专科胶囊旁边的 ☆，就可以在这里一眼看完关注专科的中位数、最快联网和季度升跌。",
    en: "No specialties followed yet. Tap ☆ beside a specialty above to see its median, fastest cluster and quarterly change here.",
  },
  favAdd: { tc: "關注{specialty}", sc: "关注{specialty}", en: "Follow {specialty}" },
  favRemove: { tc: "取消關注{specialty}", sc: "取消关注{specialty}", en: "Unfollow {specialty}" },
  favMedian: { tc: "全港穩定中位（7 聯網中位）", sc: "全港稳定中位（7 联网中位）", en: "HK stable median (of 7 clusters)" },
  favFastest: { tc: "最快：{cluster} {weeks}", sc: "最快：{cluster} {weeks}", en: "Fastest: {cluster} {weeks}" },
  favTrendPending: { tc: "季度升跌：下季公布後顯示", sc: "季度升跌：下季公布后显示", en: "Quarterly change: after next release" },
  favView: { tc: "查看{specialty}", sc: "查看{specialty}", en: "View {specialty}" },

  // Footer
  footerSourceTitle: { tc: "資料來源（醫院管理局開放數據）", sc: "资料来源（医院管理局开放数据）", en: "Data sources (Hospital Authority open data)" },
  footerSourceWaiting: { tc: "專科門診新症輪候時間 JSON（每季更新）", sc: "专科门诊新症轮候时间 JSON（每季更新）", en: "SOP new-case waiting time JSON (quarterly)" },
  footerSourceFacility: { tc: "醫管局專科門診診所目錄 JSON（名稱、地址、座標）", sc: "医管局专科门诊诊所目录 JSON（名称、地址、坐标）", en: "HA specialist outpatient clinic list JSON (name, address, coordinates)" },
  footerSourceHotline: { tc: "醫管局醫院及醫療機構聯絡資料（電話）", sc: "医管局医院及医疗机构联络资料（电话）", en: "HA hospital & institution hotlines (phone numbers)" },
  footerSourceGov: { tc: "data.gov.hk 數據集：專科門診新症輪候時間", sc: "data.gov.hk 数据集：专科门诊新症轮候时间", en: "data.gov.hk dataset: SOP waiting time" },
  footerPeriod: { tc: "官方統計區間：{from} 至 {to}", sc: "官方统计区间：{from} 至 {to}", en: "Official statistical period: {from} → {to}" },
  footerNextUpdate: { tc: "官方下次更新：{date}", sc: "官方下次更新：{date}", en: "Official next update: {date}" },
  footerDisclaimer: {
    tc: "本工具與醫院管理局無關，只整理公開數據供參考；一切預約、分流及收症安排以醫管局公布為準。",
    sc: "本工具与医院管理局无关，只整理公开数据供参考；一切预约、分流及收症安排以医管局公布为准。",
    en: "Not affiliated with the Hospital Authority. Public data is organised for reference only; official HA information prevails for all bookings and triage.",
  },
  footerBuilt: { tc: "Next.js 15 · Leaflet · 資料每 15 分鐘重新抓取 · MIT License", sc: "Next.js 15 · Leaflet · 数据每 15 分钟重新抓取 · MIT License", en: "Next.js 15 · Leaflet · Live data cached 15 min · MIT License" },
  footerRepo: { tc: "GitHub 原始碼", sc: "GitHub 源代码", en: "Source on GitHub" },
  footerLive: { tc: "線上版", sc: "线上版", en: "Live site" },
  totalBookings: { tc: "全港年度預約新症", sc: "全港年度预约新症", en: "HK annual new bookings" },
  loading: { tc: "載入官方輪候數據中…", sc: "载入官方轮候数据中…", en: "Loading official waiting times…" },
  loadError: { tc: "未能載入輪候數據，請稍後再試。", sc: "未能载入轮候数据，请稍后再试。", en: "Could not load waiting-time data. Please try again." },
  retry: { tc: "重試", sc: "重试", en: "Retry" },
} as const satisfies Record<string, LocaleText>;

export type StringKey = keyof typeof S;

export function t(lang: Lang, key: StringKey, vars?: Record<string, string | number>): string {
  let text: string = S[key][lang];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.split(`{${k}}`).join(String(v));
    }
  }
  return text;
}

export function pick(lang: Lang, text: LocaleText): string {
  return text[lang];
}
