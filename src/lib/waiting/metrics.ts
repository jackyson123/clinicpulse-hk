import { CLUSTER_IDS } from "./clusters";
import type { ClusterId, Lang, MetricKey, WaitingFeed, WaitingMetric } from "./types";

/** 30.44 days per month ÷ 7 = 4.3457 weeks. */
export const WEEKS_PER_MONTH = 4.345;

export function metricValue(metric: WaitingMetric | undefined | null, key: MetricKey): number | null {
  if (!metric) return null;
  const v = metric[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/** 0.5 weeks is HA's "less than 1 week" bucket. */
export function formatWeeks(weeks: number | null | undefined, lang: Lang): string {
  if (weeks == null) return "—";
  if (weeks === 0.5) {
    if (lang === "en") return "<1 wk";
    return lang === "sc" ? "少于 1 周" : "少於 1 週";
  }
  const n = Number.isInteger(weeks) ? String(weeks) : weeks.toFixed(1);
  if (lang === "en") return `${n} ${weeks === 1 ? "wk" : "wks"}`;
  return lang === "sc" ? `${n} 周` : `${n} 週`;
}

export function weeksToMonths(weeks: number): number {
  return weeks / WEEKS_PER_MONTH;
}

export function formatMonths(weeks: number, lang: Lang): string {
  const m = weeksToMonths(weeks);
  const rounded = m >= 10 ? Math.round(m).toString() : (Math.round(m * 10) / 10).toFixed(1).replace(/\.0$/, "");
  if (lang === "en") return `${rounded} ${rounded === "1" ? "month" : "months"}`;
  return lang === "sc" ? `${rounded} 个月` : `${rounded} 個月`;
}

export function formatNumber(n: number | null | undefined): string {
  if (n == null) return "—";
  // Manual thousands grouping (locale-independent → no server/client hydration drift).
  const s = Math.round(n).toString();
  const grouped = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return grouped;
}

/** Clusters sorted by the chosen metric, ascending; missing values go last. */
export function sortClustersByMetric(
  clusters: Partial<Record<ClusterId, WaitingMetric>>,
  key: MetricKey,
): ClusterId[] {
  return [...CLUSTER_IDS].sort((a, b) => {
    const va = metricValue(clusters[a], key);
    const vb = metricValue(clusters[b], key);
    if (va == null && vb == null) return CLUSTER_IDS.indexOf(a) - CLUSTER_IDS.indexOf(b);
    if (va == null) return 1;
    if (vb == null) return -1;
    if (va !== vb) return va - vb;
    return CLUSTER_IDS.indexOf(a) - CLUSTER_IDS.indexOf(b);
  });
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export interface ClusterExtreme {
  cluster: ClusterId;
  value: number;
}

/** Fastest cluster for stable new cases (lowest stable median). Ties → official cluster order. */
export function fastestStable(
  clusters: Partial<Record<ClusterId, WaitingMetric>>,
): ClusterExtreme | null {
  let best: ClusterExtreme | null = null;
  for (const id of CLUSTER_IDS) {
    const v = metricValue(clusters[id], "stableMedian");
    if (v == null) continue;
    if (!best || v < best.value) best = { cluster: id, value: v };
  }
  return best;
}

export function slowestStable(
  clusters: Partial<Record<ClusterId, WaitingMetric>>,
): ClusterExtreme | null {
  let worst: ClusterExtreme | null = null;
  for (const id of CLUSTER_IDS) {
    const v = metricValue(clusters[id], "stableMedian");
    if (v == null) continue;
    if (!worst || v > worst.value) worst = { cluster: id, value: v };
  }
  return worst;
}

export function medianOfClusters(
  clusters: Partial<Record<ClusterId, WaitingMetric>>,
  key: MetricKey,
): number | null {
  const vals = CLUSTER_IDS.map((id) => metricValue(clusters[id], key)).filter(
    (v): v is number => v != null,
  );
  return median(vals);
}

export interface SavingResult {
  /** Weeks saved on the stable median (origin − compare), floored at 0. */
  medianWeeks: number;
  /** Weeks saved on the 90th percentile (longest), floored at 0. */
  p90Weeks: number;
  /** Signed differences (negative = compare cluster is slower). */
  rawMedian: number;
  rawP90: number;
}

export function computeSaving(
  origin: WaitingMetric | null | undefined,
  compare: WaitingMetric | null | undefined,
): SavingResult {
  const om = metricValue(origin, "stableMedian") ?? 0;
  const cm = metricValue(compare, "stableMedian") ?? 0;
  const o90 = metricValue(origin, "stable90") ?? 0;
  const c90 = metricValue(compare, "stable90") ?? 0;
  const rawMedian = round1(om - cm);
  const rawP90 = round1(o90 - c90);
  return {
    medianWeeks: Math.max(0, rawMedian),
    p90Weeks: Math.max(0, rawP90),
    rawMedian,
    rawP90,
  };
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export interface MaxSaving extends ClusterExtreme {
  to: ClusterId;
  weeks: number;
}

/** Largest stable-median gap: slowest cluster → fastest cluster. */
export function maxStableSaving(
  clusters: Partial<Record<ClusterId, WaitingMetric>>,
): MaxSaving | null {
  const fast = fastestStable(clusters);
  const slow = slowestStable(clusters);
  if (!fast || !slow) return null;
  return {
    cluster: slow.cluster,
    to: fast.cluster,
    value: slow.value,
    weeks: round1(slow.value - fast.value),
  };
}

export function specialtyClusters(feed: WaitingFeed, specialty: keyof WaitingFeed["specialties"]) {
  return feed.specialties[specialty].clusters;
}
