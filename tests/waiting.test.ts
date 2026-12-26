import { describe, expect, it } from "vitest";
import {
  isFeedComplete,
  looksLikeHaRows,
  normalizeHaRows,
  parseCount,
  parseDateId,
  parseDateText,
  parsePercent,
  parseWeeks,
  HA_WAITING_URL,
} from "@/lib/waiting/parse";
import { CLUSTER_IDS } from "@/lib/waiting/clusters";
import { SPECIALTY_IDS, SPECIALTY_BY_ID } from "@/lib/waiting/specialties";
import {
  computeSaving,
  fastestStable,
  formatMonths,
  formatNumber,
  formatWeeks,
  maxStableSaving,
  median,
  medianOfClusters,
  metricValue,
  slowestStable,
  sortClustersByMetric,
  WEEKS_PER_MONTH,
} from "@/lib/waiting/metrics";
import snapshotRows from "@/lib/waiting/snapshot/sop-waiting-time-tc.json";
import type { HaRow, WaitingFeed } from "@/lib/waiting/types";

const rows = snapshotRows as unknown as HaRow[];
const fetchedAt = "2026-12-26T04:00:00.000Z";
const feed: WaitingFeed = normalizeHaRows(rows, "snapshot", fetchedAt);
const medicine = feed.specialties.medicine.clusters;

describe("HA waiting-time value parsing", () => {
  it("converts official week strings to numbers", () => {
    expect(parseWeeks("少於 1 星期")).toBe(0.5);
    expect(parseWeeks("1 星期")).toBe(1);
    expect(parseWeeks("6 星期")).toBe(6);
    expect(parseWeeks("26 星期")).toBe(26);
    expect(parseWeeks("106 星期")).toBe(106);
  });

  it("handles English endpoints", () => {
    expect(parseWeeks("Less than 1 week")).toBe(0.5);
    expect(parseWeeks("25 weeks")).toBe(25);
    expect(parseWeeks("1 week")).toBe(1);
  });

  it("returns null for missing or unparseable values", () => {
    expect(parseWeeks("")).toBeNull();
    expect(parseWeeks(null)).toBeNull();
    expect(parseWeeks("—")).toBeNull();
    expect(parseWeeks("N/A")).toBeNull();
  });

  it("parses counts, percentages and dates", () => {
    expect(parseCount("167,440")).toBe(167440);
    expect(parseCount("9,696")).toBe(9696);
    expect(parsePercent("75%")).toBe(75);
    expect(parsePercent("6%")).toBe(6);
    expect(parseDateId(20251001)).toBe("2025-10-01");
    expect(parseDateId(20260930)).toBe("2026-09-30");
    expect(parseDateId("20251001")).toBe("2025-10-01");
    expect(parseDateText("2027年1月29日")).toBe("2027-01-29");
    expect(parseDateText("29 January 2027")).toBe("2027-01-29");
    expect(parseDateText("2027-01-29")).toBe("2027-01-29");
    expect(parseDateText("nonsense")).toBeNull();
  });
});

describe("normaliseHaRows (official 2026-10-30 release snapshot)", () => {
  it("covers all 8 specialties × 7 clusters × 4 waiting metrics", () => {
    expect(isFeedComplete(feed)).toBe(true);
    expect(feed.sourceUrl).toBe(HA_WAITING_URL);
    for (const specialty of SPECIALTY_IDS) {
      const data = feed.specialties[specialty];
      expect(Object.keys(data.clusters).sort()).toEqual([...CLUSTER_IDS].sort());
      for (const cluster of CLUSTER_IDS) {
        const m = data.clusters[cluster]!;
        expect(m.urgentMedian).not.toBeNull();
        expect(m.semiMedian).not.toBeNull();
        expect(m.stableMedian).not.toBeNull();
        expect(m.stable90).not.toBeNull();
      }
    }
  });

  it("reads the reporting period and next update date", () => {
    expect(feed.reportFrom).toBe("2025-10-01");
    expect(feed.reportTo).toBe("2026-09-30");
    expect(feed.nextUpdate).toBe("2027-01-29");
  });

  it("matches the official Medicine figures", () => {
    expect(medicine.hkwc).toEqual({ urgentMedian: 0.5, semiMedian: 4, stableMedian: 28, stable90: 48 });
    expect(medicine.hkec).toEqual({ urgentMedian: 1, semiMedian: 6, stableMedian: 31, stable90: 72 });
    expect(medicine.kcc).toEqual({ urgentMedian: 1, semiMedian: 6, stableMedian: 61, stable90: 99 });
    expect(medicine.kec).toEqual({ urgentMedian: 1, semiMedian: 5, stableMedian: 29, stable90: 76 });
    expect(medicine.kwc).toEqual({ urgentMedian: 1, semiMedian: 6, stableMedian: 42, stable90: 87 });
    expect(medicine.ntec).toEqual({ urgentMedian: 1, semiMedian: 6, stableMedian: 37, stable90: 85 });
    expect(medicine.ntwc).toEqual({ urgentMedian: 0.5, semiMedian: 6, stableMedian: 48, stable90: 66 });
  });

  it("matches the official Medicine overall booking counts and percentages", () => {
    expect(feed.specialties.medicine.overall).toEqual({
      total: 167440,
      urgent: 9696,
      semiUrgent: 29881,
      stable: 126155,
      urgentPct: 6,
      semiPct: 18,
      stablePct: 75,
    });
  });

  it("does not confuse 半緊急 (semi-urgent) with 緊急 (urgent)", () => {
    // Eye at NT East has a 106-week 90th percentile — the longest wait in the release.
    expect(feed.specialties.eye.clusters.ntec).toEqual({
      urgentMedian: 0.5,
      semiMedian: 6,
      stableMedian: 65,
      stable90: 106,
    });
    expect(feed.specialties.ortho.clusters.hkec?.stableMedian).toBe(26);
    expect(feed.specialties.surgery.clusters.kec?.stable90).toBe(88);
  });

  it("also normalises English-labelled rows", () => {
    const enRows: HaRow[] = [
      {
        date_id_from: 20251001,
        date_id_to: 20260930,
        cluster: "Hong Kong West Cluster",
        specialty: "Medicine",
        Category: "Stable Case - Median",
        Description: "Median Waiting Time for New Case Booking for Specialist Out-patient Services",
        Value: "28 weeks",
      },
      {
        date_id_from: 20251001,
        date_id_to: 20260930,
        cluster: "Hong Kong West Cluster",
        specialty: "Medicine",
        Category: "Stable Case - The Longest",
        Description: "The Longest Waiting Time for New Case Booking for Specialist Out-patient Services",
        Value: "48 weeks",
      },
      {
        date_id_from: 20251001,
        date_id_to: 20260930,
        cluster: "Overall (HA)",
        specialty: "Medicine",
        Category: "Overall",
        Description: "Number of SOP New Booking Case",
        Value: "167,440",
      },
      {
        date_id_from: 20251001,
        date_id_to: 20260930,
        cluster: "Overall (HA)",
        specialty: "Medicine",
        Category: "Next Update Date",
        Description: "Next Update Date",
        Value: "29 January 2027",
      },
    ];
    const enFeed = normalizeHaRows(enRows, "live", fetchedAt);
    expect(enFeed.specialties.medicine.clusters.hkwc?.stableMedian).toBe(28);
    expect(enFeed.specialties.medicine.clusters.hkwc?.stable90).toBe(48);
    expect(enFeed.specialties.medicine.overall?.total).toBe(167440);
    expect(enFeed.nextUpdate).toBe("2027-01-29");
  });

  it("rejects malformed payloads", () => {
    expect(looksLikeHaRows(null)).toBe(false);
    expect(looksLikeHaRows([])).toBe(false);
    expect(looksLikeHaRows([{ cluster: "x" }])).toBe(false);
    expect(looksLikeHaRows(rows)).toBe(true);
  });
});

describe("formatting (locale-stable for SSR)", () => {
  it("formats weeks in TC / SC / EN", () => {
    expect(formatWeeks(28, "tc")).toBe("28 週");
    expect(formatWeeks(28, "sc")).toBe("28 周");
    expect(formatWeeks(28, "en")).toBe("28 wks");
    expect(formatWeeks(1, "en")).toBe("1 wk");
    expect(formatWeeks(0.5, "tc")).toBe("少於 1 週");
    expect(formatWeeks(0.5, "sc")).toBe("少于 1 周");
    expect(formatWeeks(0.5, "en")).toBe("<1 wk");
    expect(formatWeeks(null, "tc")).toBe("—");
  });

  it("converts weeks to months (4.345 weeks / month)", () => {
    expect(WEEKS_PER_MONTH).toBeCloseTo(4.345, 3);
    expect(formatMonths(33, "tc")).toBe("7.6 個月");
    expect(formatMonths(33, "en")).toBe("7.6 months");
    expect(formatMonths(33, "sc")).toBe("7.6 个月");
    expect(formatMonths(51, "en")).toBe("12 months"); // 11.74 → rounded to whole months above 10
    expect(formatMonths(104.28, "en")).toBe("24 months");
  });

  it("groups thousands independently of runtime locale", () => {
    expect(formatNumber(167440)).toBe("167,440");
    expect(formatNumber(9696)).toBe("9,696");
    expect(formatNumber(null)).toBe("—");
  });
});

describe("ranking, medians and savings", () => {
  it("sorts clusters by each metric, ascending with ties in official order", () => {
    expect(sortClustersByMetric(medicine, "stableMedian")).toEqual([
      "hkwc",
      "kec",
      "hkec",
      "ntec",
      "kwc",
      "ntwc",
      "kcc",
    ]);
    expect(sortClustersByMetric(medicine, "stable90")).toEqual([
      "hkwc",
      "ntwc",
      "hkec",
      "kec",
      "ntec",
      "kwc",
      "kcc",
    ]);
    // Urgent medians: 2 clusters at 0.5 then 5 at 1 — ties keep official cluster order.
    expect(sortClustersByMetric(medicine, "urgentMedian")).toEqual([
      "hkwc",
      "ntwc",
      "hkec",
      "kcc",
      "kec",
      "kwc",
      "ntec",
    ]);
  });

  it("identifies the fastest and slowest cluster for stable new cases", () => {
    expect(fastestStable(medicine)).toEqual({ cluster: "hkwc", value: 28 });
    expect(slowestStable(medicine)).toEqual({ cluster: "kcc", value: 61 });

    const eye = feed.specialties.eye.clusters;
    expect(fastestStable(eye)).toEqual({ cluster: "hkec", value: 25 });
    expect(slowestStable(eye)).toEqual({ cluster: "ntec", value: 65 });
  });

  it("computes the median across the 7 clusters", () => {
    expect(medianOfClusters(medicine, "stableMedian")).toBe(37);
    expect(medianOfClusters(medicine, "stable90")).toBe(76);
    expect(medianOfClusters(medicine, "semiMedian")).toBe(6);
    expect(median([1, 3, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(median([])).toBeNull();
  });

  it("computes the biggest stable-median saving", () => {
    expect(maxStableSaving(medicine)).toEqual({ cluster: "kcc", to: "hkwc", value: 61, weeks: 33 });
    // Eye: NT East 65 → HK East 25 → 40 weeks saved.
    expect(maxStableSaving(feed.specialties.eye.clusters)).toEqual({
      cluster: "ntec",
      to: "hkec",
      value: 65,
      weeks: 40,
    });
  });

  it("computes savings for a chosen origin → comparison cluster", () => {
    const s = computeSaving(medicine.kcc!, medicine.hkwc!);
    expect(s).toEqual({ medianWeeks: 33, p90Weeks: 51, rawMedian: 33, rawP90: 51 });

    const reverse = computeSaving(medicine.hkwc!, medicine.kcc!);
    expect(reverse.medianWeeks).toBe(0);
    expect(reverse.p90Weeks).toBe(0);
    expect(reverse.rawMedian).toBe(-33);
    expect(reverse.rawP90).toBe(-51);

    const same = computeSaving(medicine.hkec!, medicine.hkec!);
    expect(same.medianWeeks).toBe(0);
    expect(same.rawMedian).toBe(0);
  });

  it("handles 'less than 1 week' without breaking arithmetic", () => {
    const s = computeSaving(medicine.kec!, medicine.hkwc!);
    // stable median 29 vs 28 = 1 week; 90th pct 76 vs 48 = 28 weeks
    expect(s.medianWeeks).toBe(1);
    expect(s.p90Weeks).toBe(28);
    expect(metricValue(medicine.hkwc, "urgentMedian")).toBe(0.5);
  });

  it("exposes the 8 official Chinese specialty labels", () => {
    expect(SPECIALTY_IDS).toHaveLength(8);
    expect(SPECIALTY_BY_ID.medicine.name.tc).toBe("內科");
    expect(SPECIALTY_BY_ID.ortho.name.tc).toBe("骨科");
    expect(SPECIALTY_BY_ID.ent.name.tc).toBe("耳鼻喉科");
  });
});
