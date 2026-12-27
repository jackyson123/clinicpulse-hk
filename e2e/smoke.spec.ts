import { expect, test, type Page } from "@playwright/test";

const HYDRATION_PATTERN = /hydrat|did not match|server-rendered|Text content does not match/i;

function collectProblems(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
    if (msg.type() === "warning" && HYDRATION_PATTERN.test(msg.text())) {
      problems.push(`hydration: ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  return problems;
}

async function gotoApp(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("stat-strip")).toBeVisible({ timeout: 60_000 });
  await page.waitForSelector(".leaflet-container", { timeout: 45_000 });
  await page.waitForSelector(".cp-pin", { timeout: 45_000 });
  await page.waitForFunction(() => document.querySelectorAll(".leaflet-tile-loaded").length >= 1, null, {
    timeout: 30_000,
  });
  await page.waitForTimeout(600);
}

async function assertNoOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const width = doc.clientWidth;
    const insideScroller = (el: Element) => {
      let node: Element | null = el.parentElement;
      while (node) {
        const ox = getComputedStyle(node).overflowX;
        if (ox === "auto" || ox === "scroll" || ox === "hidden") return true;
        node = node.parentElement;
      }
      return false;
    };
    const wide = Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return false;
        return r.right > width + 2 && !insideScroller(el);
      })
      .slice(0, 5)
      .map((el) => `${el.tagName}.${(el.getAttribute("class") ?? "").slice(0, 48)}`);
    return { scrollWidth: doc.scrollWidth, clientWidth: width, wide };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
  expect(overflow.wide).toEqual([]);
}

test("頁面載入：中文品牌置頂、官方快照徽章、8 專科、7 聯網圖表、地圖、計算機、清單、須知，零 error", async ({ page }) => {
  const problems = collectProblems(page);
  await gotoApp(page);

  const brand = page.locator("header h1");
  await expect(brand).toHaveText("🏥 香港醫管局・專科門診輪候實況通");
  const box = await brand.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeLessThan(120);
  expect(box!.y).toBeLessThan(70);
  await expect(page.locator("header")).toContainText("ClinicPulse HK");

  const badge = page.getByTestId("mode-badge");
  await expect(badge).toHaveAttribute("data-mode", "snapshot");
  await expect(page.getByTestId("fetched-at")).toContainText("HKT");

  for (const id of ["medicine", "surgery", "ortho", "eye", "ent", "gynae", "paeds", "psych"]) {
    await expect(page.getByTestId(`specialty-${id}`)).toHaveCount(1);
  }
  await expect(page.getByTestId("specialty-medicine")).toHaveAttribute("aria-selected", "true");
  expect(await page.locator('[data-testid^="cluster-row-"]').count()).toBe(7);
  await expect(page.getByTestId("shortest-badge")).toHaveCount(1);
  await expect(page.getByTestId("stat-fastest")).toContainText("28 週");

  await expect(page.getByTestId("map-container")).toBeVisible();
  expect(await page.locator(".cp-pin").count()).toBe(49);
  await expect(page.getByTestId("map-count")).toContainText("49 / 49");
  await expect(page.getByTestId("calculator")).toBeVisible();
  await expect(page.getByTestId("checklist")).toBeVisible();
  await expect(page.getByTestId("notes-panel")).toBeVisible();
  await expect(page.getByTestId("footer")).toContainText("2025-10-01");
  await expect(page.getByTestId("footer")).toContainText("2027-01-29");

  await assertNoOverflow(page);
  expect(problems).toEqual([]);
});

test("切換 8 大專科、4 個指標、聯網聯動地圖篩選", async ({ page }) => {
  const problems = collectProblems(page);
  await gotoApp(page);

  // Eye: fastest HK East 25 weeks, slowest NT East 65 weeks.
  await page.getByTestId("specialty-eye").click();
  await expect(page.getByTestId("specialty-eye")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByTestId("stat-fastest")).toContainText("港島東");
  await expect(page.getByTestId("stat-slowest")).toContainText("新界東");
  await expect(page.getByTestId("cluster-row-hkec")).toContainText("25 週");
  await expect(page.getByTestId("cluster-row-ntec")).toContainText("65 週");
  await expect(page.getByTestId("cluster-row-hkec").locator('[data-testid="shortest-badge"]')).toHaveCount(1);
  await expect(page.getByTestId("cluster-row-ntec").locator('[data-testid="shortest-badge"]')).toHaveCount(0);

  // Surgery: HK East stable median 37, 90th percentile 85.
  await page.getByTestId("specialty-surgery").click();
  await expect(page.getByTestId("cluster-row-hkec")).toContainText("37 週");
  await expect(page.getByTestId("cluster-row-hkec")).toContainText("85 週");

  // Metric tabs: 90th percentile bars drop the median marker; urgent shows "<1" style values.
  await expect(page.getByTestId("p90-marker-hkec")).toHaveCount(1);
  await page.getByTestId("metric-stable90").click();
  await expect(page.getByTestId("metric-stable90")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("p90-marker-hkec")).toHaveCount(0);
  await expect(page.getByTestId("cluster-row-hkec")).toContainText("85 週");
  await page.getByTestId("metric-urgentMedian").click();
  await expect(page.getByTestId("cluster-row-hkwc")).toContainText("1 週");
  // Medicine: urgent median at HK West is the official "less than 1 week" bucket.
  await page.getByTestId("specialty-medicine").click();
  await expect(page.getByTestId("cluster-row-hkwc")).toContainText("少於 1 週");
  await page.getByTestId("metric-stableMedian").click();
  await expect(page.getByTestId("p90-marker-hkec")).toHaveCount(1);

  // Specialty reset: back to medicine, HK West is fastest with 28 weeks.
  await page.getByTestId("specialty-medicine").click();
  await expect(page.getByTestId("stat-fastest")).toContainText("港島西");
  await expect(page.getByTestId("stat-fastest")).toContainText("28 週");
  await expect(page.getByTestId("stat-max-saving")).toContainText("33 週");

  // Click a cluster bar → map filters to that cluster's 8 clinics; click again → 49.
  await page.getByTestId("cluster-row-hkec").click();
  await expect(page.getByTestId("cluster-row-hkec")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("map-filter-hkec")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("map-count")).toContainText("8 / 49");
  await expect.poll(() => page.locator(".cp-pin").count()).toBe(8);
  await page.getByTestId("cluster-row-hkec").click();
  await expect(page.getByTestId("cluster-row-hkec")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("map-count")).toContainText("49 / 49");
  await expect.poll(() => page.locator(".cp-pin").count()).toBe(49);

  await assertNoOverflow(page);
  expect(problems).toEqual([]);
});

test("跨聯網省時計算機、地圖搜尋、診所標記聯動", async ({ page }) => {
  const problems = collectProblems(page);
  await gotoApp(page);

  // Default: slowest (Kowloon Central 61) → fastest (HK West 28) = 33 weeks saved.
  await expect(page.getByTestId("calc-origin")).toHaveValue("kcc");
  await expect(page.getByTestId("calc-compare")).toHaveValue("hkwc");
  await expect(page.getByTestId("calc-result")).toHaveAttribute("data-saving", "33");
  await expect(page.getByTestId("calc-saving-weeks")).toContainText("33 週");
  await expect(page.getByTestId("calc-saving-median")).toContainText("33 週");
  await expect(page.getByTestId("calc-saving-p90")).toContainText("51 週");
  await expect(page.getByTestId("calc-result")).toContainText("7.6 個月");

  // Slower comparison → no-saving message pointing at the fastest cluster.
  await page.getByTestId("calc-origin").selectOption("hkec");
  await page.getByTestId("calc-compare").selectOption("ntwc");
  await expect(page.getByTestId("calc-result")).toHaveAttribute("data-raw-median", "-17");
  await expect(page.getByTestId("calc-no-saving")).toBeVisible();
  await expect(page.getByTestId("calc-no-saving")).toContainText("港島西");

  // Already fastest → dedicated message.
  await page.getByTestId("calc-origin").selectOption("hkwc");
  await page.getByTestId("calc-compare").selectOption("hkwc");
  await expect(page.getByTestId("calc-no-saving")).toContainText("你已身處最短輪候聯網");

  // Pick an origin where 90th percentile also saves: NT East (37/85) → HK West (28/48)
  await page.getByTestId("calc-origin").selectOption("ntec");
  await page.getByTestId("calc-compare").selectOption("hkwc");
  await expect(page.getByTestId("calc-result")).toHaveAttribute("data-saving", "9");
  await expect(page.getByTestId("calc-saving-p90")).toContainText("37 週");

  // "Highlight on map" selects the comparison cluster.
  await page.getByTestId("calc-show-map").click();
  await expect(page.getByTestId("map-filter-hkwc")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("map-count")).toContainText("7 / 49");
  await expect.poll(() => page.locator(".cp-pin").count()).toBe(7);

  // Back to all clusters, search "眼科" → two eye clinics.
  await page.getByTestId("map-filter-all").click();
  await expect(page.getByTestId("map-count")).toContainText("49 / 49");
  await page.getByTestId("map-search").fill("眼科");
  await expect(page.getByTestId("map-count")).toContainText("2 / 49");
  await expect.poll(() => page.locator(".cp-pin").count()).toBe(2);

  // Nonsense query → empty state, no markers.
  await page.getByTestId("map-search").fill("zzzz-no-clinic");
  await expect(page.getByTestId("map-empty")).toBeVisible();
  await expect(page.getByTestId("map-count")).toContainText("0 / 49");
  await expect.poll(() => page.locator(".cp-pin").count()).toBe(0);

  await page.getByTestId("map-search-clear").click();
  await expect(page.getByTestId("map-count")).toContainText("49 / 49");

  // Filter to HK East and open a specific clinic → popup + selected clinic card with phone.
  await page.getByTestId("map-filter-hkec").click();
  await expect.poll(() => page.locator(".cp-pin").count()).toBe(8);
  await page.locator('.cp-pin-wrap[title="東區尤德夫人那打素醫院"]').click({ force: true });
  await expect(page.locator(".cp-popup")).toContainText("東區尤德夫人那打素醫院");
  await expect(page.locator(".cp-popup")).toContainText("2595 6111");
  await expect(page.getByTestId("selected-clinic")).toContainText("東區尤德夫人那打素醫院");
  await expect(page.getByTestId("selected-clinic")).toContainText("香港柴灣樂民道3號");
  await expect(page.getByTestId("selected-clinic-phone")).toHaveAttribute("href", "tel:25956111");
  await expect(page.getByTestId("selected-clinic")).toContainText("31 週");

  await assertNoOverflow(page);
  expect(problems).toEqual([]);
});

test("繁／简／英、Light／Dark 切換，中文字名保留，清單持久化", async ({ page }) => {
  const problems = collectProblems(page);
  await gotoApp(page);

  // Language: English
  await page.getByTestId("lang-en").click();
  await expect(page.getByTestId("lang-en")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("header h1")).toHaveText("🏥 香港醫管局・專科門診輪候實況通");
  await expect(page.getByTestId("stat-strip")).toContainText("HK-wide stable median");
  await expect(page.getByTestId("stat-hk-median")).toContainText("37 wks");
  await expect(page.getByTestId("chart-panel")).toContainText("7 hospital clusters compared");
  await expect(page.getByTestId("specialty-medicine")).toContainText("Medicine");
  await expect(page.getByTestId("calculator")).toContainText("Cross-cluster time saver");
  await expect(page.getByTestId("checklist")).toContainText("Referral checklist");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  // Language: Simplified Chinese
  await page.getByTestId("lang-sc").click();
  await expect(page.getByTestId("stat-strip")).toContainText("全港稳定新症中位数");
  await expect(page.getByTestId("calculator")).toContainText("跨联网省时计算器");
  await expect(page.locator("header h1")).toHaveText("🏥 香港醫管局・專科門診輪候實況通");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

  // Language: back to Traditional
  await page.getByTestId("lang-tc").click();
  await expect(page.getByTestId("stat-strip")).toContainText("全港穩定新症中位數");

  // Theme: toggle to dark and back; preference persists after reload.
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);
  await page.getByTestId("theme-toggle").click();
  await expect(html).toHaveClass(/dark/);
  await expect(page.getByTestId("theme-toggle")).toHaveAttribute("aria-pressed", "true");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("stat-strip")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);

  // Checklist: persists in localStorage across reload, reset clears it.
  await expect(page.getByTestId("checklist-progress")).toHaveText("已準備 0 / 5");
  await page.getByTestId("check-0").check({ force: true });
  await page.getByTestId("check-2").check({ force: true });
  await expect(page.getByTestId("checklist-progress")).toHaveText("已準備 2 / 5");
  await expect(page.getByTestId("check-label-0")).toHaveAttribute("data-checked", "true");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("stat-strip")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("checklist-progress")).toHaveText("已準備 2 / 5");
  await page.getByTestId("checklist-reset").click();
  await expect(page.getByTestId("checklist-progress")).toHaveText("已準備 0 / 5");

  await assertNoOverflow(page);
  expect(problems).toEqual([]);
});

test("季度趨勢＋我關注嘅專科：星號關注存 localStorage、reload 保留、趨勢面板註明官方統計", async ({ page }) => {
  const problems = collectProblems(page);
  await gotoApp(page);

  // Trend panel: first archived period, honest "no previous quarter yet" state.
  const trend = page.getByTestId("trend-panel");
  await expect(trend).toBeVisible();
  await expect(trend).toContainText("季度趨勢");
  await expect(page.getByTestId("trend-no-previous")).toContainText("2027-01-29");
  await expect(trend).toContainText("唔係個人輪候時間");

  // Favourites: empty state first, then star eye + medicine.
  await expect(page.getByTestId("fav-empty")).toBeVisible();
  await page.getByTestId("fav-eye").click();
  await expect(page.getByTestId("fav-eye")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("fav-card-eye")).toBeVisible();
  await expect(page.getByTestId("fav-card-eye")).toContainText("眼科");
  await expect(page.getByTestId("fav-empty")).toHaveCount(0);

  // Persisted in localStorage across reload.
  const stored = await page.evaluate(() =>
    window.localStorage.getItem("clinicpulse-hk:favourite-specialties:v1"),
  );
  expect(JSON.parse(stored ?? "[]")).toEqual(["eye"]);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("stat-strip")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("fav-card-eye")).toBeVisible();
  await expect(page.getByTestId("fav-eye")).toHaveAttribute("aria-pressed", "true");

  // Card click switches specialty; star on card removes the favourite.
  await page.getByTestId("fav-view-eye").click();
  await expect(page.getByTestId("specialty-eye")).toHaveAttribute("aria-selected", "true");
  await page.getByTestId("fav-remove-eye").click();
  await expect(page.getByTestId("fav-empty")).toBeVisible();

  await assertNoOverflow(page);
  expect(problems).toEqual([]);
});
