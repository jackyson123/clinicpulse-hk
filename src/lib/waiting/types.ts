export type Lang = "tc" | "sc" | "en";

export type ClusterId = "hkec" | "hkwc" | "kcc" | "kec" | "kwc" | "ntec" | "ntwc";

export type SpecialtyId =
  | "medicine"
  | "surgery"
  | "ortho"
  | "eye"
  | "ent"
  | "gynae"
  | "paeds"
  | "psych";

export type MetricKey = "stableMedian" | "stable90" | "semiMedian" | "urgentMedian";

/**
 * Waiting time in weeks. `0.5` is the official "less than 1 week" value
 * ("少於 1 星期" / "Less than 1 week"); `null` means the official row is absent.
 */
export interface WaitingMetric {
  urgentMedian: number | null;
  semiMedian: number | null;
  stableMedian: number | null;
  stable90: number | null;
}

export interface OverallStats {
  total: number | null;
  urgent: number | null;
  semiUrgent: number | null;
  stable: number | null;
  urgentPct: number | null;
  semiPct: number | null;
  stablePct: number | null;
}

export interface SpecialtyData {
  clusters: Partial<Record<ClusterId, WaitingMetric>>;
  overall: OverallStats | null;
}

export interface WaitingFeed {
  source: "live" | "snapshot";
  /** ISO timestamp of when this server fetched (or loaded the snapshot for) the data. */
  fetchedAt: string;
  sourceUrl: string;
  /** Official reporting period, e.g. 2025-10-01 → 2026-09-30. */
  reportFrom: string | null;
  reportTo: string | null;
  /** Official "next update date", e.g. 2027-01-29. */
  nextUpdate: string | null;
  specialties: Record<SpecialtyId, SpecialtyData>;
}

export interface HaRow {
  date_id_from: number;
  date_id_to: number;
  cluster: string;
  specialty: string;
  Category: string;
  Description: string;
  Value: string;
}

export interface LocaleText {
  tc: string;
  sc: string;
  en: string;
}
