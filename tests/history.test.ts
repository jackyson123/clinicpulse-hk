import { describe, expect, it } from "vitest";
import { CLUSTER_IDS } from "@/lib/waiting/clusters";
import { parseFavourites, toggleFavourite } from "@/lib/waiting/favourites";
import {
  HISTORY_ENTRIES,
  buildTrendSeries,
  clusterSeries,
  compareSpecialty,
  specialtyMedian,
  specialtyMedianDelta,
  summarizeTrend,
  type HistoryEntry,
} from "@/lib/waiting/history";
import { normalizeHaRows } from "@/lib/waiting/parse";
import { SPECIALTY_IDS } from "@/lib/waiting/specialties";
import snapshotRows from "@/lib/waiting/snapshot/sop-waiting-time-tc.json";
import type { HaRow, WaitingFeed } from "@/lib/waiting/types";

const feed: WaitingFeed = normalizeHaRows(
  snapshotRows as unknown as HaRow[],
  "snapshot",
  "2026-12-26T04:00:00.000Z",
);

/** A synthetic previous quarter: same shape, medicine stable medians shifted per cluster. */
function previousEntry(): HistoryEntry {
  const base = buildTrendSeries(feed, [])[0];
  const clone: HistoryEntry = JSON.parse(JSON.stringify(base)) as HistoryEntry;
  clone.reportFrom = "2025-07-01";
  clone.reportTo = "2026-06-30";
  clone.nextUpdate = "2026-10-30";
  // medicine: hkec was 28 (now 31, +3), hkwc was 30 (now 28, −2), kcc same 61 (flat)
  clone.specialties.medicine.hkec!.stableMedian = 28;
  clone.specialties.medicine.hkwc!.stableMedian = 30;
  return clone;
}

describe("archived history.json", () => {
  it("holds at least the seeded official period, complete 8×7×4", () => {
    expect(HISTORY_ENTRIES.length).toBeGreaterThanOrEqual(1);
    const seeded = HISTORY_ENTRIES.find((e) => e.reportFrom === "2025-10-01" && e.reportTo === "2026-09-30");
    expect(seeded).toBeTruthy();
    expect(seeded!.nextUpdate).toBe("2027-01-29");
    for (const specialty of SPECIALTY_IDS) {
      for (const cluster of CLUSTER_IDS) {
        const m = seeded!.specialties[specialty][cluster];
        expect(m, `${specialty}/${cluster}`).toBeTruthy();
        expect(m!.stableMedian).not.toBeNull();
        expect(m!.urgentMedian).not.toBeNull();
        expect(m!.semiMedian).not.toBeNull();
        expect(m!.stable90).not.toBeNull();
      }
    }
    // Archived numbers match the bundled official snapshot for the same period.
    expect(seeded!.specialties.medicine.hkec!.stableMedian).toBe(
      feed.specialties.medicine.clusters.hkec!.stableMedian,
    );
  });

  it("is sorted oldest → newest by reportTo", () => {
    const tos = HISTORY_ENTRIES.map((e) => e.reportTo);
    expect(tos).toEqual([...tos].sort());
  });
});

describe("buildTrendSeries", () => {
  it("replaces the archived entry for the feed's own period instead of duplicating it", () => {
    const series = buildTrendSeries(feed);
    const samePeriod = series.filter((e) => e.reportFrom === feed.reportFrom && e.reportTo === feed.reportTo);
    expect(samePeriod).toHaveLength(1);
    expect(series[series.length - 1].fetchedAt).toBe(feed.fetchedAt);
  });

  it("appends a newer live period after archived ones", () => {
    const newer: WaitingFeed = { ...feed, reportFrom: "2026-01-01", reportTo: "2026-12-31" };
    const series = buildTrendSeries(newer, [previousEntry()]);
    expect(series.map((e) => e.reportTo)).toEqual(["2026-06-30", "2026-12-31"]);
  });
});

describe("quarter-on-quarter comparison", () => {
  const series = buildTrendSeries(feed, [previousEntry()]);
  const { current, previous, rows } = compareSpecialty(series, "medicine");

  it("identifies current and previous periods", () => {
    expect(current?.reportTo).toBe("2026-09-30");
    expect(previous?.reportTo).toBe("2026-06-30");
    expect(rows).toHaveLength(7);
  });

  it("computes signed stable-median deltas in weeks", () => {
    const byCluster = Object.fromEntries(rows.map((r) => [r.cluster, r]));
    expect(byCluster.hkec).toMatchObject({ previous: 28, current: 31, delta: 3, direction: "up" });
    expect(byCluster.hkwc).toMatchObject({ previous: 30, current: 28, delta: -2, direction: "down" });
    expect(byCluster.kcc).toMatchObject({ delta: 0, direction: "flat" });
  });

  it("summarises up/down/flat and the biggest moves", () => {
    const summary = summarizeTrend(rows);
    expect(summary.up + summary.down + summary.flat).toBe(7);
    expect(summary.biggestRise?.cluster).toBe("hkec");
    expect(summary.biggestRise?.delta).toBe(3);
    expect(summary.biggestFall?.cluster).toBe("hkwc");
    expect(summary.biggestFall?.delta).toBe(-2);
  });

  it("has no comparison when only one period exists", () => {
    const single = buildTrendSeries(feed, []);
    const cmp = compareSpecialty(single, "medicine");
    expect(cmp.previous).toBeNull();
    expect(cmp.rows.every((r) => r.delta === null && r.direction === "unknown")).toBe(true);
    expect(specialtyMedianDelta(single, "medicine")).toBeNull();
  });

  it("computes the 7-cluster median and its delta for favourite cards", () => {
    // medicine stable medians now: 31,28,61,29,42,37,48 → median 37
    expect(specialtyMedian(series[series.length - 1], "medicine")).toBe(37);
    // previous: 28,30,61,29,42,37,48 → median 37 → delta 0
    expect(specialtyMedianDelta(series, "medicine")).toBe(0);
  });

  it("exposes per-cluster series for sparklines", () => {
    expect(clusterSeries(series, "medicine", "hkec")).toEqual([28, 31]);
  });
});

describe("favourite specialties storage parsing", () => {
  it("keeps only valid ids, deduped, in official specialty order", () => {
    expect(parseFavourites(JSON.stringify(["eye", "medicine", "eye", "nope", 3]))).toEqual([
      "medicine",
      "eye",
    ]);
  });

  it("returns [] for missing or malformed storage", () => {
    expect(parseFavourites(null)).toEqual([]);
    expect(parseFavourites("not json")).toEqual([]);
    expect(parseFavourites(JSON.stringify({ eye: true }))).toEqual([]);
  });

  it("toggles favourites on and off", () => {
    expect(toggleFavourite([], "eye")).toEqual(["eye"]);
    expect(toggleFavourite(["eye"], "medicine")).toEqual(["medicine", "eye"]);
    expect(toggleFavourite(["medicine", "eye"], "eye")).toEqual(["medicine"]);
  });
});
