import { CLUSTER_IDS } from "./clusters";
import { SPECIALTY_IDS } from "./specialties";
import type {
  ClusterId,
  HaRow,
  OverallStats,
  SpecialtyData,
  SpecialtyId,
  WaitingFeed,
  WaitingMetric,
} from "./types";

export const HA_WAITING_URL = "https://www.ha.org.hk/opendata/sop/sop-waiting-time-tc.json";

/** Official HA labels for the 7 hospital clusters (+ HA overall) in the 3 published languages. */
const CLUSTER_LABELS: Record<string, ClusterId | "overall"> = {
  港島東醫院聯網: "hkec",
  港島西醫院聯網: "hkwc",
  九龍中醫院聯網: "kcc",
  九龍東醫院聯網: "kec",
  九龍西醫院聯網: "kwc",
  新界東醫院聯網: "ntec",
  新界西醫院聯網: "ntwc",
  醫管局合計: "overall",
  港岛东医院联网: "hkec",
  港岛西医院联网: "hkwc",
  九龙中医院联网: "kcc",
  九龙东医院联网: "kec",
  九龙西医院联网: "kwc",
  新界东医院联网: "ntec",
  新界西医院联网: "ntwc",
  医管局合计: "overall",
  "Hong Kong East Cluster": "hkec",
  "Hong Kong West Cluster": "hkwc",
  "Kowloon Central Cluster": "kcc",
  "Kowloon East Cluster": "kec",
  "Kowloon West Cluster": "kwc",
  "New Territories East Cluster": "ntec",
  "New Territories West Cluster": "ntwc",
  "Overall (HA)": "overall",
};

const SPECIALTY_LABELS: Record<string, SpecialtyId> = {
  內科: "medicine",
  内科: "medicine",
  Medicine: "medicine",
  外科: "surgery",
  Surgery: "surgery",
  骨科: "ortho",
  "Orthopaedics & Traumatology": "ortho",
  眼科: "eye",
  Eye: "eye",
  耳鼻喉科: "ent",
  "Ear, Nose, Throat": "ent",
  婦科: "gynae",
  妇科: "gynae",
  Gynaecology: "gynae",
  兒科: "paeds",
  儿科: "paeds",
  Paediatrics: "paeds",
  精神科: "psych",
  Psychiatry: "psych",
};

type CategoryKey =
  | "urgentMedian"
  | "semiMedian"
  | "stableMedian"
  | "stable90"
  | "urgent"
  | "semiUrgent"
  | "stable"
  | "total"
  | "urgentPct"
  | "semiPct"
  | "stablePct"
  | "nextUpdate";

const CATEGORY_KEYS: Record<string, CategoryKey> = {
  "緊急新症 - 中位數": "urgentMedian",
  "半緊急新症 - 中位數": "semiMedian",
  "穩定新症 - 中位數": "stableMedian",
  "穩定新症 - 最長": "stable90",
  "Urgent Case - Median": "urgentMedian",
  "Semi-urgent Case - Median": "semiMedian",
  "Stable Case - Median": "stableMedian",
  "Stable Case - The Longest": "stable90",
  "紧急新症 - 中位数": "urgentMedian",
  "半紧急新症 - 中位数": "semiMedian",
  "稳定新症 - 中位数": "stableMedian",
  "稳定新症 - 最长": "stable90",
  "緊急新症": "urgent",
  "半緊急新症": "semiUrgent",
  "穩定新症": "stable",
  "總數": "total",
  "Urgent Case": "urgent",
  "Semi-urgent Case": "semiUrgent",
  "Stable Case": "stable",
  Overall: "total",
  "紧急新症": "urgent",
  "半紧急新症": "semiUrgent",
  "稳定新症": "stable",
  "总数": "total",
  "下次更新日期": "nextUpdate",
  "Next Update Date": "nextUpdate",
};

/** Description tells counts and percentages apart ("預約新症數目" vs "預約新症百份比"). */
function isPercentage(row: HaRow): boolean {
  return /百份比|百分比|Percentage/i.test(row.Description);
}

const MONTHS: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Parse an official waiting-time value into weeks.
 * "少於 1 星期" / "Less than 1 week" → 0.5; "26 星期" / "25 weeks" → 26 / 25.
 */
export function parseWeeks(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const text = String(raw).replace(/\u00a0/g, " ").trim();
  if (!text) return null;
  if (/少於|少於|少於\s*1|less than|< ?1/i.test(text)) return 0.5;
  const m = text.match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export function parseCount(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const text = String(raw).replace(/,/g, "").trim();
  if (!text) return null;
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

export function parsePercent(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const m = String(raw).match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

/** 20251001 → "2025-10-01". */
export function parseDateId(value: number | string | null | undefined): string | null {
  if (value == null) return null;
  const s = String(value).trim();
  const m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (!m) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

/** "2027年1月29日" / "29 January 2027" / "2027-01-29" → "2027-01-29". */
export function parseDateText(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const text = String(raw).trim();
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return text;
  const zh = text.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (zh) {
    const y = Number(zh[1]);
    const mo = Number(zh[2]);
    const d = Number(zh[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return `${y}-${pad(mo)}-${pad(d)}`;
  }
  const en = text.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (en) {
    const mo = MONTHS[en[2].toLowerCase()];
    if (mo) return `${en[3]}-${pad(mo)}-${pad(Number(en[1]))}`;
  }
  return null;
}

function emptyMetric(): WaitingMetric {
  return { urgentMedian: null, semiMedian: null, stableMedian: null, stable90: null };
}

/**
 * Turn raw HA open-data rows (TC, SC or EN endpoint) into a normalised feed:
 * numbers in weeks, IDs for clusters/specialties, ISO dates.
 */
export function normalizeHaRows(rows: HaRow[], source: "live" | "snapshot", fetchedAt: string): WaitingFeed {
  const specialties = {} as Record<SpecialtyId, SpecialtyData>;
  for (const id of SPECIALTY_IDS) specialties[id] = { clusters: {}, overall: null };

  let reportFrom: string | null = null;
  let reportTo: string | null = null;
  let nextUpdate: string | null = null;

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const clusterKey = CLUSTER_LABELS[String(row.cluster ?? "").trim()];
    const specialtyId = SPECIALTY_LABELS[String(row.specialty ?? "").trim()];
    const category = CATEGORY_KEYS[String(row.Category ?? "").trim()];
    if (!clusterKey || !specialtyId || !category) continue;

    reportFrom ??= parseDateId(row.date_id_from);
    reportTo ??= parseDateId(row.date_id_to);

    const entry = specialties[specialtyId];
    const value = String(row.Value ?? "").trim();

    if (category === "nextUpdate") {
      nextUpdate ??= parseDateText(value);
      continue;
    }

    if (clusterKey === "overall") {
      const overall: OverallStats = entry.overall ?? {
        total: null,
        urgent: null,
        semiUrgent: null,
        stable: null,
        urgentPct: null,
        semiPct: null,
        stablePct: null,
      };
      if (category === "total") overall.total = parseCount(value);
      else if (category === "urgent") {
        if (isPercentage(row)) overall.urgentPct = parsePercent(value);
        else overall.urgent = parseCount(value);
      } else if (category === "semiUrgent") {
        if (isPercentage(row)) overall.semiPct = parsePercent(value);
        else overall.semiUrgent = parseCount(value);
      } else if (category === "stable") {
        if (isPercentage(row)) overall.stablePct = parsePercent(value);
        else overall.stable = parseCount(value);
      }
      entry.overall = overall;
      continue;
    }

    if (
      category === "urgentMedian" ||
      category === "semiMedian" ||
      category === "stableMedian" ||
      category === "stable90"
    ) {
      const metric = (entry.clusters[clusterKey] ??= emptyMetric());
      metric[category] = parseWeeks(value);
    }
  }

  return {
    source,
    fetchedAt,
    sourceUrl: HA_WAITING_URL,
    reportFrom,
    reportTo,
    nextUpdate,
    specialties,
  };
}

/** True when all 8 specialties × 7 clusters × 4 waiting metrics are present. */
export function isFeedComplete(feed: WaitingFeed): boolean {
  for (const specialty of SPECIALTY_IDS) {
    const data = feed.specialties?.[specialty];
    if (!data) return false;
    for (const cluster of CLUSTER_IDS) {
      const m = data.clusters[cluster];
      if (!m) return false;
      if (
        m.urgentMedian == null ||
        m.semiMedian == null ||
        m.stableMedian == null ||
        m.stable90 == null
      ) {
        return false;
      }
    }
  }
  return true;
}

/** Validate the raw JSON shape before trying to normalise it. */
export function looksLikeHaRows(value: unknown): value is HaRow[] {
  if (!Array.isArray(value) || value.length < 100) return false;
  const first = value[0] as Partial<HaRow> | undefined;
  return Boolean(
    first &&
      typeof first.cluster === "string" &&
      typeof first.specialty === "string" &&
      typeof first.Category === "string" &&
      "Value" in first,
  );
}
