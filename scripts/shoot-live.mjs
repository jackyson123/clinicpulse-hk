/**
 * Live verification against the deployed Vercel site.
 *
 *   BASE=https://clinicpulse-hk.vercel.app OUT=downloads PREFIX=clinicpulse-hk node scripts/shoot-live.mjs
 *
 * - checks /api/waiting (status, source=live, 8×7×4 coverage, cache/region headers)
 * - loads the site in three viewports (1440×900, 980×1400, 390×844)
 * - asserts zero console/hydration/page errors, zero horizontal overflow,
 *   Chinese brand top-left, live data rendered, map tiles & 49 clinic pins
 * - exercises specialty/metric switch, calculator, language + theme, map filter/search/marker
 * - saves downloads/clinicpulse-hk-{desktop,tablet,mobile}.png
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const BASE = process.env.BASE ?? "https://clinicpulse-hk.vercel.app";
const OUT = resolve(process.env.OUT ?? "downloads");
const PREFIX = process.env.PREFIX ?? "clinicpulse-hk";
const HYDRATION_PATTERN = /hydrat|did not match|server-rendered|Text content does not match/i;
const BRAND = "🏥 香港醫管局・專科門診輪候實況通";

const targets = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 980, height: 1400 },
  { name: "mobile", width: 390, height: 844 },
];

mkdirSync(OUT, { recursive: true });

let failed = false;
const report = { base: BASE, at: new Date().toISOString(), api: null, viewports: [], desktopChecks: null };

// ---------- API ----------
try {
  const t0 = Date.now();
  const res = await fetch(`${BASE}/api/waiting`);
  const ms = Date.now() - t0;
  const headers = res.headers;
  const body = await res.json();
  const bytes = Buffer.byteLength(JSON.stringify(body));
  const specialties = Object.keys(body.specialties ?? {});
  const clustersPerSpecialty = Object.fromEntries(
    specialties.map((k) => [k, Object.keys(body.specialties[k]?.clusters ?? {}).length]),
  );
  report.api = {
    status: res.status,
    ms,
    source: body.source,
    fetchedAt: body.fetchedAt,
    reportFrom: body.reportFrom,
    reportTo: body.reportTo,
    nextUpdate: body.nextUpdate,
    specialties: specialties.length,
    clustersPerSpecialty,
    medicine: body.specialties?.medicine?.clusters,
    medicineOverall: body.specialties?.medicine?.overall,
    bytes,
    cacheControl: headers.get("cache-control"),
    vercelId: headers.get("x-vercel-id"),
    vercelCache: headers.get("x-vercel-cache"),
    age: headers.get("age"),
  };
  console.log("API", JSON.stringify(report.api));
  const coverageOk =
    specialties.length === 8 && Object.values(clustersPerSpecialty).every((n) => n === 7);
  if (report.api.status !== 200 || !coverageOk || bytes > 200_000) failed = true;
  if (body.source !== "live") {
    console.log("WARN: API is serving fallback snapshot, not live data");
  }
} catch (err) {
  console.log("API FAILED", err instanceof Error ? err.message : String(err));
  failed = true;
}

const browser = await chromium.launch();

for (const t of targets) {
  const context = await browser.newContext({
    viewport: { width: t.width, height: t.height },
    locale: "zh-HK",
    timezoneId: "Asia/Hong_Kong",
    deviceScaleFactor: 2,
    isMobile: t.width < 700,
    hasTouch: t.width < 1000,
  });
  const page = await context.newPage();
  const problems = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
    if (msg.type() === "warning" && HYDRATION_PATTERN.test(msg.text())) problems.push(`hydration: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));

  let status = 0;
  try {
    const res = await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 90_000 });
    status = res?.status() ?? 0;
    await page.getByTestId("stat-strip").waitFor({ state: "visible", timeout: 90_000 });
    await page.waitForSelector(".cp-pin", { timeout: 60_000 });
    await page.waitForFunction(() => document.querySelectorAll(".leaflet-tile-loaded").length >= 1, null, {
      timeout: 45_000,
    });
    await page.waitForTimeout(2000);

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const h1 = document.querySelector("header h1");
      const rect = h1?.getBoundingClientRect();
      return {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        pins: document.querySelectorAll(".cp-pin").length,
        tiles: document.querySelectorAll(".leaflet-tile-loaded").length,
        brand: h1?.textContent ?? "",
        brandLeft: rect ? Math.round(rect.left) : -1,
        brandTop: rect ? Math.round(rect.top) : -1,
        mode: document.querySelector('[data-testid="mode-badge"]')?.getAttribute("data-mode") ?? "",
        snapshotNotice: Boolean(document.querySelector('[data-testid="snapshot-notice"]')),
        statMedian: document.querySelector('[data-testid="stat-hk-median"]')?.textContent ?? "",
        statFastest: document.querySelector('[data-testid="stat-fastest"]')?.textContent ?? "",
        statMaxSaving: document.querySelector('[data-testid="stat-max-saving"]')?.textContent ?? "",
        calcSaving: document.querySelector('[data-testid="calc-result"]')?.getAttribute("data-saving") ?? "",
        mapCount: document.querySelector('[data-testid="map-count"]')?.textContent ?? "",
        checklistProgress: document.querySelector('[data-testid="checklist-progress"]')?.textContent ?? "",
        title: document.title,
      };
    });

    const wide = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const insideScroller = (el) => {
        let node = el.parentElement;
        while (node) {
          const ox = getComputedStyle(node).overflowX;
          if (ox === "auto" || ox === "scroll" || ox === "hidden") return true;
          node = node.parentElement;
        }
        return false;
      };
      return Array.from(document.querySelectorAll("body *"))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return false;
          return r.right > width + 2 && !insideScroller(el);
        })
        .slice(0, 5)
        .map((el) => `${el.tagName}.${(el.getAttribute("class") ?? "").slice(0, 48)}`);
    });

    const overflow = metrics.scrollWidth > metrics.clientWidth + 1;
    const ok =
      status === 200 &&
      problems.length === 0 &&
      !overflow &&
      wide.length === 0 &&
      metrics.brand === BRAND &&
      metrics.mode === "live" &&
      !metrics.snapshotNotice &&
      metrics.pins === 49 &&
      metrics.tiles > 0 &&
      metrics.calcSaving === "33";
    if (!ok) failed = true;

    const shot = `${OUT}/${PREFIX}-${t.name}.png`;
    await page.screenshot({ path: shot, fullPage: false });
    const entry = {
      viewport: `${t.width}x${t.height}`,
      name: t.name,
      status,
      ok,
      overflow,
      wide,
      problems,
      shot,
      ...metrics,
    };
    report.viewports.push(entry);
    console.log(JSON.stringify(entry));

    // ---------- desktop interaction checks (live) ----------
    if (t.name === "desktop") {
      const checks = {};
      // specialty switch → Eye: fastest HK East 25 weeks
      await page.getByTestId("specialty-eye").click();
      await page.waitForTimeout(350);
      checks.eyeFastest = await page.getByTestId("stat-fastest").textContent();
      checks.eyeSelected = (await page.getByTestId("specialty-eye").getAttribute("aria-selected")) === "true";

      // metric switch → 90th percentile
      await page.getByTestId("metric-stable90").click();
      await page.waitForTimeout(350);
      checks.stable90RowHkec = await page.getByTestId("cluster-row-hkec").textContent();
      checks.p90MarkersHidden = (await page.locator('[data-testid^="p90-marker-"]').count()) === 0;

      // back to medicine + stable median
      await page.getByTestId("specialty-medicine").click();
      await page.getByTestId("metric-stableMedian").click();
      await page.waitForTimeout(350);
      checks.medicineFastest = await page.getByTestId("stat-fastest").textContent();

      // calculator: origin NT East → compare HK West saves 9 weeks (median) / 37 weeks (90th pct)
      await page.getByTestId("calc-origin").selectOption("ntec");
      await page.getByTestId("calc-compare").selectOption("hkwc");
      await page.waitForTimeout(300);
      checks.calcSaving = await page.getByTestId("calc-result").getAttribute("data-saving");
      checks.calcP90 = await page.getByTestId("calc-saving-p90").textContent();

      // click cluster row → map filter to 8 HK East pins
      await page.getByTestId("cluster-row-hkec").click();
      await page.waitForTimeout(900);
      checks.filteredPins = await page.locator(".cp-pin").count();
      checks.mapCount = await page.getByTestId("map-count").textContent();

      // marker click → popup + selected clinic card
      await page.locator('.cp-pin-wrap[title="東區尤德夫人那打素醫院"]').click({ force: true });
      await page.waitForTimeout(700);
      checks.popupText = (await page.locator(".cp-popup").innerText()).replace(/\n/g, " | ").slice(0, 160);
      checks.selectedClinic = (await page.getByTestId("selected-clinic").innerText()).replace(/\n/g, " | ").slice(0, 160);

      // clear filter, search 眼科 → 2 pins
      await page.getByTestId("map-filter-all").click();
      await page.getByTestId("map-search").fill("眼科");
      await page.waitForTimeout(900);
      checks.searchPins = await page.locator(".cp-pin").count();
      checks.searchCount = await page.getByTestId("map-count").textContent();
      await page.getByTestId("map-search-clear").click();

      // language EN → brand stays Chinese; SC; back to TC
      await page.getByTestId("lang-en").click();
      await page.waitForTimeout(300);
      checks.enBrand = await page.locator("header h1").textContent();
      checks.enStat = (await page.getByTestId("stat-hk-median").textContent()).slice(0, 80);
      await page.getByTestId("lang-sc").click();
      await page.waitForTimeout(300);
      checks.scStat = (await page.getByTestId("stat-hk-median").textContent()).slice(0, 80);
      await page.getByTestId("lang-tc").click();

      // dark mode on → html.dark, then back
      await page.getByTestId("theme-toggle").click();
      await page.waitForTimeout(300);
      checks.darkApplied = await page.evaluate(() => document.documentElement.classList.contains("dark"));
      await page.getByTestId("theme-toggle").click();

      // checklist persists
      await page.getByTestId("check-0").check({ force: true });
      await page.waitForTimeout(200);
      checks.checklistAfter = await page.getByTestId("checklist-progress").textContent();
      await page.getByTestId("checklist-reset").click();
      checks.checklistReset = await page.getByTestId("checklist-progress").textContent();

      checks.problems = problems.slice();
      const okChecks =
        checks.eyeSelected &&
        /港島東/.test(checks.eyeFastest ?? "") &&
        /25 週/.test(checks.eyeFastest ?? "") &&
        /56 週/.test(checks.stable90RowHkec ?? "") &&
        /穩定中位 25 週/.test(checks.stable90RowHkec ?? "") &&
        checks.p90MarkersHidden &&
        /港島西/.test(checks.medicineFastest ?? "") &&
        checks.calcSaving === "9" &&
        /37 週/.test(checks.calcP90 ?? "") &&
        checks.filteredPins === 8 &&
        /8 \/ 49/.test(checks.mapCount ?? "") &&
        /東區尤德夫人那打素醫院/.test(checks.popupText ?? "") &&
        /2595 6111/.test(checks.popupText ?? "") &&
        /東區尤德夫人那打素醫院/.test(checks.selectedClinic ?? "") &&
        /31 週/.test(checks.selectedClinic ?? "") &&
        checks.searchPins === 2 &&
        /2 \/ 49/.test(checks.searchCount ?? "") &&
        checks.enBrand === BRAND &&
        /HK-wide stable median/.test(checks.enStat ?? "") &&
        /全港稳定新症中位数/.test(checks.scStat ?? "") &&
        checks.darkApplied === true &&
        /已準備 1 \/ 5/.test(checks.checklistAfter ?? "") &&
        /已準備 0 \/ 5/.test(checks.checklistReset ?? "") &&
        checks.problems.length === 0;
      checks.ok = okChecks;
      if (!okChecks) failed = true;
      report.desktopChecks = checks;
      console.log("DESKTOP_CHECKS", JSON.stringify(checks));
    }
  } catch (err) {
    failed = true;
    const message = err instanceof Error ? err.message : String(err);
    console.log(JSON.stringify({ viewport: `${t.width}x${t.height}`, name: t.name, status, ok: false, error: message, problems }));
    report.viewports.push({ viewport: `${t.width}x${t.height}`, name: t.name, status, ok: false, error: message, problems });
  }
  await context.close();
}

await browser.close();
report.ok = !failed;
const reportPath = resolve(dirname(OUT), "work/clinic/live-report.json");
mkdirSync(dirname(reportPath), { recursive: true });
writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(failed ? "LIVE CHECK: FAILED" : "LIVE CHECK: ALL OK");
process.exit(failed ? 1 : 0);
