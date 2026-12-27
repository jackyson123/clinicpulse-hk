#!/usr/bin/env node
/**
 * Archive one quarterly HA specialist-outpatient waiting-time release into
 * src/lib/waiting/history.json so the site can show quarter-on-quarter trends.
 *
 * Usage:
 *   node scripts/archive-history.mjs                  # fetch live HA open data
 *   node scripts/archive-history.mjs --from-file src/lib/waiting/snapshot/sop-waiting-time-tc.json
 *   node scripts/archive-history.mjs --fetched-at 2026-12-26T00:00:00.000Z
 *
 * Plain Node (>=18, global fetch), no dependencies — GitHub Actions runs it
 * without `npm ci`. Entries are keyed by the official reporting period
 * (reportFrom/reportTo): re-running for the same period with identical
 * numbers is a no-op, so the quarterly workflow only commits on real change.
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HA_WAITING_URL = "https://www.ha.org.hk/opendata/sop/sop-waiting-time-tc.json";
const HISTORY_PATH = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "waiting", "history.json");

const CLUSTER_LABELS = {
  港島東醫院聯網: "hkec",
  港島西醫院聯網: "hkwc",
  九龍中醫院聯網: "kcc",
  九龍東醫院聯網: "kec",
  九龍西醫院聯網: "kwc",
  新界東醫院聯網: "ntec",
  新界西醫院聯網: "ntwc",
  "Hong Kong East Cluster": "hkec",
  "Hong Kong West Cluster": "hkwc",
  "Kowloon Central Cluster": "kcc",
  "Kowloon East Cluster": "kec",
  "Kowloon West Cluster": "kwc",
  "New Territories East Cluster": "ntec",
  "New Territories West Cluster": "ntwc",
};

const SPECIALTY_LABELS = {
  內科: "medicine",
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
  Gynaecology: "gynae",
  兒科: "paeds",
  Paediatrics: "paeds",
  精神科: "psych",
  Psychiatry: "psych",
};

const CATEGORY_KEYS = {
  "緊急新症 - 中位數": "urgentMedian",
  "半緊急新症 - 中位數": "semiMedian",
  "穩定新症 - 中位數": "stableMedian",
  "穩定新症 - 最長": "stable90",
  "Urgent Case - Median": "urgentMedian",
  "Semi-urgent Case - Median": "semiMedian",
  "Stable Case - Median": "stableMedian",
  "Stable Case - The Longest": "stable90",
  下次更新日期: "nextUpdate",
  "Next Update Date": "nextUpdate",
};

const SPECIALTY_IDS = ["medicine", "surgery", "ortho", "eye", "ent", "gynae", "paeds", "psych"];
const CLUSTER_IDS = ["hkec", "hkwc", "kcc", "kec", "kwc", "ntec", "ntwc"];

function parseWeeks(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;
  if (/少於|less than|< ?1/i.test(text)) return 0.5;
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

function parseDateId(value) {
  const m = String(value ?? "").trim().match(/^(\d{4})(\d{2})(\d{2})$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function parseDateText(raw) {
  const text = String(raw ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const zh = text.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (zh) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${zh[1]}-${pad(zh[2])}-${pad(zh[3])}`;
  }
  return null;
}

/** Normalise raw HA rows into one history entry (8 specialties × 7 clusters × 4 metrics). */
export function rowsToHistoryEntry(rows, fetchedAt) {
  const specialties = {};
  for (const id of SPECIALTY_IDS) specialties[id] = {};
  let reportFrom = null;
  let reportTo = null;
  let nextUpdate = null;

  for (const row of rows) {
    const cluster = CLUSTER_LABELS[String(row?.cluster ?? "").trim()];
    const specialty = SPECIALTY_LABELS[String(row?.specialty ?? "").trim()];
    const category = CATEGORY_KEYS[String(row?.Category ?? "").trim()];
    if (!specialty || !category) continue;
    reportFrom ??= parseDateId(row.date_id_from);
    reportTo ??= parseDateId(row.date_id_to);
    if (category === "nextUpdate") {
      // Next-update rows carry cluster 醫管局合計, which is not a real cluster.
      nextUpdate ??= parseDateText(row.Value);
      continue;
    }
    if (!cluster) continue;
    const metric = (specialties[specialty][cluster] ??= {
      urgentMedian: null,
      semiMedian: null,
      stableMedian: null,
      stable90: null,
    });
    metric[category] = parseWeeks(row.Value);
  }

  for (const specialty of SPECIALTY_IDS) {
    for (const cluster of CLUSTER_IDS) {
      const m = specialties[specialty][cluster];
      if (!m || m.urgentMedian == null || m.semiMedian == null || m.stableMedian == null || m.stable90 == null) {
        throw new Error(`Incomplete HA data: missing ${specialty}/${cluster}; refusing to archive.`);
      }
    }
  }
  if (!reportFrom || !reportTo) throw new Error("HA data has no reporting period; refusing to archive.");

  return { reportFrom, reportTo, nextUpdate, fetchedAt, sourceUrl: HA_WAITING_URL, specialties };
}

/** Merge an entry into the history document; returns true when the document changed. */
export function mergeHistory(doc, entry) {
  const entries = Array.isArray(doc?.entries) ? [...doc.entries] : [];
  const idx = entries.findIndex((e) => e.reportFrom === entry.reportFrom && e.reportTo === entry.reportTo);
  const sameNumbers = (a, b) => JSON.stringify(a?.specialties) === JSON.stringify(b?.specialties);
  if (idx >= 0 && sameNumbers(entries[idx], entry)) return { doc: { version: 1, entries }, changed: false };
  if (idx >= 0) entries[idx] = entry;
  else entries.push(entry);
  entries.sort((a, b) => String(a.reportTo).localeCompare(String(b.reportTo)));
  return { doc: { version: 1, entries }, changed: true };
}

async function main() {
  const args = process.argv.slice(2);
  const fromFile = args.includes("--from-file") ? args[args.indexOf("--from-file") + 1] : null;
  const fetchedAt = args.includes("--fetched-at")
    ? args[args.indexOf("--fetched-at") + 1]
    : new Date().toISOString();

  let rows;
  if (fromFile) {
    rows = JSON.parse(await readFile(fromFile, "utf8"));
  } else {
    const res = await fetch(HA_WAITING_URL, {
      headers: { accept: "application/json", "user-agent": "ClinicPulseHK/1.1 (+https://clinicpulse-hk.vercel.app)" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`HA open data HTTP ${res.status}`);
    rows = await res.json();
  }
  if (!Array.isArray(rows) || rows.length < 100) throw new Error("HA open data returned an unexpected shape.");

  const entry = rowsToHistoryEntry(rows, fetchedAt);
  let doc = { version: 1, entries: [] };
  try {
    doc = JSON.parse(await readFile(HISTORY_PATH, "utf8"));
  } catch {
    // First archive run: start a fresh history document.
  }
  const merged = mergeHistory(doc, entry);
  if (!merged.changed) {
    console.log(`No change: period ${entry.reportFrom} → ${entry.reportTo} already archived with identical numbers.`);
    return;
  }
  await writeFile(HISTORY_PATH, `${JSON.stringify(merged.doc, null, 2)}\n`, "utf8");
  console.log(
    `Archived ${entry.reportFrom} → ${entry.reportTo} (next official update ${entry.nextUpdate ?? "unknown"}); ` +
      `history now holds ${merged.doc.entries.length} period(s).`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
