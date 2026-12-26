/**
 * Local QA screenshots against a running server (snapshot mode by default).
 *
 *   BASE=http://127.0.0.1:3501 OUT=.tmp/clinic node scripts/shoot.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const BASE = process.env.BASE ?? "http://127.0.0.1:3501";
const OUT = resolve(process.env.OUT ?? "downloads");
const PREFIX = process.env.PREFIX ?? "clinicpulse-hk";
const FULL = process.env.FULL !== "0";

const targets = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 980, height: 1400 },
  { name: "mobile", width: 390, height: 844 },
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

for (const t of targets) {
  const context = await browser.newContext({
    viewport: { width: t.width, height: t.height },
    locale: "zh-HK",
    timezoneId: "Asia/Hong_Kong",
    deviceScaleFactor: 1,
    isMobile: t.width < 700,
    hasTouch: t.width < 1000,
  });
  const page = await context.newPage();
  const problems = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.getByTestId("stat-strip").waitFor({ state: "visible", timeout: 60_000 });
  await page.waitForSelector(".leaflet-container", { timeout: 45_000 });
  await page.waitForSelector(".cp-pin", { timeout: 30_000 });
  await page.waitForFunction(() => document.querySelectorAll(".leaflet-tile-loaded").length >= 3, null, {
    timeout: 30_000,
  });
  await page.waitForTimeout(1200);

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      pins: document.querySelectorAll(".cp-pin").length,
      tiles: document.querySelectorAll(".leaflet-tile-loaded").length,
      h1: document.querySelector("header h1")?.textContent ?? "",
      mode: document.querySelector('[data-testid="mode-badge"]')?.getAttribute("data-mode"),
    };
  });
  console.log(JSON.stringify({ name: t.name, ...metrics, problems }));
  await page.screenshot({ path: `${OUT}/${PREFIX}-${t.name}.png`, fullPage: false });
  if (FULL) await page.screenshot({ path: `${OUT}/${PREFIX}-${t.name}-full.png`, fullPage: true });
  await context.close();
}
await browser.close();
