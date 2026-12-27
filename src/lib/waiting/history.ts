import { CLUSTER_IDS } from "./clusters";
import { median, round1 } from "./metrics";
import { SPECIALTY_IDS } from "./specialties";
import type { ClusterId, SpecialtyId, WaitingFeed, WaitingMetric } from "./types";
import historyDoc from "./history.json";

/**
 * Quarterly history archived into the repo by GitHub Actions
 * (scripts/archive-history.mjs → history.json). Each entry is one official
 * HA release: 8 specialties × 7 clusters × 4 waiting metrics, keyed by the
 * official reporting period. The live feed is merged in at runtime, so a new
 * quarter shows its trend as soon as HA publishes — even before the next
 * archive commit lands.
 */
export interface HistoryEntry {
  reportFrom: string;
  reportTo: string;
  nextUpdate: string | null;
  fetchedAt: string;
  sourceUrl: string;
  specialties: Record<SpecialtyId, Partial<Record<ClusterId, WaitingMetric>>>;
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false;
  const e = value as Partial<HistoryEntry>;
  return (
    typeof e.reportFrom === "string" &&
    typeof e.reportTo === "string" &&
    typeof e.specialties === "object" &&
    e.specialties !== null
  );
}

/** Archived periods bundled with the site, oldest → newest. */
export const HISTORY_ENTRIES: HistoryEntry[] = (
  Array.isArray((historyDoc as { entries?: unknown }).entries)
    ? ((historyDoc as { entries: unknown[] }).entries.filter(isHistoryEntry) as HistoryEntry[])
    : []
).sort((a, b) => a.reportTo.localeCompare(b.reportTo));

/** The current live/snapshot feed expressed as a history-shaped point. */
export function feedToHistoryEntry(feed: WaitingFeed): HistoryEntry | null {
  if (!feed.reportFrom || !feed.reportTo) return null;
  const specialties = {} as HistoryEntry["specialties"];
  for (const id of SPECIALTY_IDS) specialties[id] = feed.specialties[id]?.clusters ?? {};
  return {
    reportFrom: feed.reportFrom,
    reportTo: feed.reportTo,
    nextUpdate: feed.nextUpdate,
    fetchedAt: feed.fetchedAt,
    sourceUrl: feed.sourceUrl,
    specialties,
  };
}

/**
 * Full trend series for display: archived periods plus the current feed.
 * An archived entry for the same period as the feed is replaced by the feed
 * itself (fresher fetch, identical official numbers).
 */
export function buildTrendSeries(feed: WaitingFeed, entries: HistoryEntry[] = HISTORY_ENTRIES): HistoryEntry[] {
  const current = feedToHistoryEntry(feed);
  if (!current) return [...entries];
  const rest = entries.filter(
    (e) => !(e.reportFrom === current.reportFrom && e.reportTo === current.reportTo),
  );
  return [...rest, current].sort((a, b) => a.reportTo.localeCompare(b.reportTo));
}

export type TrendDirection = "up" | "down" | "flat" | "unknown";

export interface ClusterTrendRow {
  cluster: ClusterId;
  /** Stable new-case median this period, weeks. */
  current: number | null;
  /** Stable new-case median last period, weeks. */
  previous: number | null;
  /** current − previous in weeks (positive = longer wait); null when either side is missing. */
  delta: number | null;
  direction: TrendDirection;
}

export function directionOf(delta: number | null): TrendDirection {
  if (delta == null) return "unknown";
  if (delta > 0) return "up";
  if (delta < 0) return "down";
  return "flat";
}

/** Per-cluster stable-median change for one specialty, latest period vs the one before. */
export function compareSpecialty(
  series: HistoryEntry[],
  specialty: SpecialtyId,
): { current: HistoryEntry | null; previous: HistoryEntry | null; rows: ClusterTrendRow[] } {
  const current = series.length ? series[series.length - 1] : null;
  const previous = series.length > 1 ? series[series.length - 2] : null;
  const rows = CLUSTER_IDS.map((cluster) => {
    const cur = current?.specialties[specialty]?.[cluster]?.stableMedian ?? null;
    const prev = previous?.specialties[specialty]?.[cluster]?.stableMedian ?? null;
    const delta = cur != null && prev != null ? round1(cur - prev) : null;
    return { cluster, current: cur, previous: prev, delta, direction: directionOf(delta) };
  });
  return { current, previous, rows };
}

export interface TrendSummary {
  up: number;
  down: number;
  flat: number;
  biggestRise: ClusterTrendRow | null;
  biggestFall: ClusterTrendRow | null;
}

export function summarizeTrend(rows: ClusterTrendRow[]): TrendSummary {
  const known = rows.filter((r) => r.delta != null);
  return {
    up: known.filter((r) => r.direction === "up").length,
    down: known.filter((r) => r.direction === "down").length,
    flat: known.filter((r) => r.direction === "flat").length,
    biggestRise: known.reduce<ClusterTrendRow | null>(
      (best, r) => (r.delta! > 0 && (!best || r.delta! > best.delta!) ? r : best),
      null,
    ),
    biggestFall: known.reduce<ClusterTrendRow | null>(
      (best, r) => (r.delta! < 0 && (!best || r.delta! < best.delta!) ? r : best),
      null,
    ),
  };
}

/** Median of the 7 clusters' stable medians for one specialty in one period. */
export function specialtyMedian(entry: HistoryEntry | null, specialty: SpecialtyId): number | null {
  if (!entry) return null;
  const vals = CLUSTER_IDS.map((c) => entry.specialties[specialty]?.[c]?.stableMedian).filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
  return median(vals);
}

/** Change in the 7-cluster median stable wait vs the previous period (weeks). */
export function specialtyMedianDelta(series: HistoryEntry[], specialty: SpecialtyId): number | null {
  if (series.length < 2) return null;
  const cur = specialtyMedian(series[series.length - 1], specialty);
  const prev = specialtyMedian(series[series.length - 2], specialty);
  return cur != null && prev != null ? round1(cur - prev) : null;
}

/** Stable-median series for one specialty × cluster across all periods (for sparklines). */
export function clusterSeries(
  series: HistoryEntry[],
  specialty: SpecialtyId,
  cluster: ClusterId,
): (number | null)[] {
  return series.map((e) => e.specialties[specialty]?.[cluster]?.stableMedian ?? null);
}
