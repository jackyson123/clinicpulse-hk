import { HA_WAITING_URL, isFeedComplete, looksLikeHaRows, normalizeHaRows } from "./parse";
import type { HaRow, WaitingFeed } from "./types";
import snapshotRows from "./snapshot/sop-waiting-time-tc.json";

/** Server-side cache TTL: the HA page updates quarterly, 15 minutes is plenty. */
export const FEED_TTL_MS = 15 * 60 * 1000;

interface CacheEntry {
  feed: WaitingFeed;
  at: number;
}

// Module-level cache survives between requests on the same serverless instance.
// `globalThis` keeps it shared across route module reloads in dev.
const globalCache = globalThis as typeof globalThis & {
  __clinicpulseFeedCache?: CacheEntry | null;
};

function snapshotFeed(fetchedAt: string): WaitingFeed {
  return normalizeHaRows(snapshotRows as unknown as HaRow[], "snapshot", fetchedAt);
}

export function forceSnapshot(): boolean {
  return process.env.CLINICPULSE_FORCE_SNAPSHOT === "1";
}

async function fetchLive(): Promise<WaitingFeed> {
  const res = await fetch(HA_WAITING_URL, {
    headers: { accept: "application/json", "user-agent": "ClinicPulseHK/1.0 (+https://clinicpulse-hk.vercel.app)" },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HA open data HTTP ${res.status}`);
  const json: unknown = await res.json();
  if (!looksLikeHaRows(json)) throw new Error("HA open data returned an unexpected shape");
  const feed = normalizeHaRows(json, "live", new Date().toISOString());
  if (!isFeedComplete(feed)) throw new Error("HA open data is missing some specialty/cluster rows");
  return feed;
}

/**
 * Returns the live HA specialist outpatient waiting-time feed, cached for 15 minutes
 * on the server, with the bundled official snapshot as fallback.
 */
export async function getWaitingFeed(): Promise<WaitingFeed> {
  const now = Date.now();
  if (forceSnapshot()) {
    globalCache.__clinicpulseFeedCache = null;
    return snapshotFeed(new Date(now).toISOString());
  }
  const cached = globalCache.__clinicpulseFeedCache;
  if (cached && now - cached.at < FEED_TTL_MS) return cached.feed;

  try {
    const feed = await fetchLive();
    globalCache.__clinicpulseFeedCache = { feed, at: now };
    return feed;
  } catch {
    // Keep serving the last good live payload if we have one; otherwise the bundled snapshot.
    if (cached) return cached.feed;
    return snapshotFeed(new Date(now).toISOString());
  }
}
