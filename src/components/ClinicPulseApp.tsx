"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Stethoscope } from "lucide-react";
import Header from "./Header";
import StatStrip from "./StatStrip";
import SpecialtyPills from "./SpecialtyPills";
import ClusterChart from "./ClusterChart";
import MapPanel from "./MapPanel";
import Calculator from "./Calculator";
import Checklist from "./Checklist";
import NotesPanel from "./NotesPanel";
import TrendPanel from "./TrendPanel";
import FavouriteSpecialties from "./FavouriteSpecialties";
import Footer from "./Footer";
import { t } from "@/lib/i18n";
import { formatHktDate } from "@/lib/format";
import { fastestStable, slowestStable } from "@/lib/waiting/metrics";
import { FAVOURITES_STORAGE_KEY, parseFavourites, toggleFavourite } from "@/lib/waiting/favourites";
import type { ClusterId, Lang, MetricKey, SpecialtyId, WaitingFeed } from "@/lib/waiting/types";

const LANG_KEY = "clinicpulse-hk:lang";
const THEME_KEY = "clinicpulse-hk:theme";
const LANG_HTML: Record<Lang, string> = { tc: "zh-HK", sc: "zh-CN", en: "en" };
const EMPTY_CLUSTERS: WaitingFeed["specialties"][SpecialtyId]["clusters"] = {};

function readLang(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === "tc" || stored === "sc" || stored === "en") return stored;
  } catch {
    // ignore
  }
  return "tc";
}

export default function ClinicPulseApp() {
  const [lang, setLang] = useState<Lang>("tc");
  const [dark, setDark] = useState(false);
  const [feed, setFeed] = useState<WaitingFeed | null>(null);
  const [error, setError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [specialty, setSpecialty] = useState<SpecialtyId>("medicine");
  const [metric, setMetric] = useState<MetricKey>("stableMedian");
  const [selectedCluster, setSelectedCluster] = useState<ClusterId | null>(null);
  const [origin, setOrigin] = useState<ClusterId | null>(null);
  const [compare, setCompare] = useState<ClusterId | null>(null);
  const [selectedClinicId, setSelectedClinicId] = useState<string | null>(null);
  const [favourites, setFavourites] = useState<SpecialtyId[]>([]);
  const [favouritesHydrated, setFavouritesHydrated] = useState(false);

  // Restore 「我關注嘅專科」 after mount (localStorage only, never sent anywhere).
  useEffect(() => {
    try {
      setFavourites(parseFavourites(window.localStorage.getItem(FAVOURITES_STORAGE_KEY)));
    } catch {
      // ignore malformed storage
    }
    setFavouritesHydrated(true);
  }, []);

  useEffect(() => {
    if (!favouritesHydrated) return;
    try {
      window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites));
    } catch {
      // storage may be unavailable (private mode)
    }
  }, [favourites, favouritesHydrated]);

  const handleToggleFavourite = useCallback((id: SpecialtyId) => {
    setFavourites((prev) => toggleFavourite(prev, id));
  }, []);

  // Restore saved language / theme after mount (keeps the first paint deterministic).
  useEffect(() => {
    setLang(readLang());
    const prefersDark =
      document.documentElement.classList.contains("dark") ||
      (() => {
        try {
          const stored = window.localStorage.getItem(THEME_KEY);
          if (stored === "dark") return true;
          if (stored === "light") return false;
        } catch {
          // ignore
        }
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
      })();
    setDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANG_HTML[lang];
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const toggleTheme = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Load the waiting-time feed from our own API route (live HA fetch + 15-min server cache).
  useEffect(() => {
    let cancelled = false;
    setError(false);
    fetch("/api/waiting", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<WaitingFeed>;
      })
      .then((data) => {
        if (!cancelled) setFeed(data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const specialtyData = feed?.specialties[specialty] ?? null;
  const clusters = useMemo(() => specialtyData?.clusters ?? EMPTY_CLUSTERS, [specialtyData]);

  const fastest = useMemo(() => fastestStable(clusters), [clusters]);
  const slowest = useMemo(() => slowestStable(clusters), [clusters]);

  const effectiveOrigin: ClusterId = origin ?? slowest?.cluster ?? "ntwc";
  const effectiveCompare: ClusterId = compare ?? fastest?.cluster ?? "hkec";

  const stableMedianByCluster = useMemo(() => {
    const out: Partial<Record<ClusterId, number | null>> = {};
    for (const id of Object.keys(clusters) as ClusterId[]) {
      out[id] = clusters[id]?.stableMedian ?? null;
    }
    return out;
    // `clusters` is a new object each feed refresh; key on the feed so the map only rebuilds when data changes.
  }, [clusters]);

  const handleSpecialty = useCallback((id: SpecialtyId) => {
    setSpecialty(id);
    setOrigin(null);
    setCompare(null);
  }, []);

  const showClusterOnMap = useCallback((cluster: ClusterId) => {
    setSelectedCluster(cluster);
    window.setTimeout(() => {
      document.querySelector('[data-testid="map-panel"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }, []);

  const retry = useCallback(() => {
    setFeed(null);
    setError(false);
    setReloadTick((n) => n + 1);
  }, []);

  return (
    <div className="app-bg min-h-screen">
      <Header
        lang={lang}
        onLang={setLang}
        dark={dark}
        onToggleTheme={toggleTheme}
        source={feed?.source ?? null}
        fetchedAt={feed?.fetchedAt ?? null}
      />

      <main className="mx-auto w-full max-w-[1440px] px-3 pb-10 pt-3 sm:px-5 sm:pt-4">
        <SpecialtyPills lang={lang} active={specialty} onChange={handleSpecialty} favourites={favourites} onToggleFavourite={handleToggleFavourite} />

        {!feed && !error && (
          <div
            data-testid="loading"
            className="cp-card mt-3 flex items-center justify-center gap-3 px-4 py-16 text-[13px] font-semibold text-slate-500 dark:text-slate-400"
          >
            <span className="loader-ring" aria-hidden="true" />
            <Stethoscope className="h-4 w-4 text-teal-500" />
            {t(lang, "loading")}
          </div>
        )}

        {!feed && error && (
          <div
            data-testid="load-error"
            className="cp-card mt-3 flex flex-col items-center gap-3 px-4 py-14 text-center text-[13px] font-semibold text-rose-600 dark:text-rose-300"
          >
            {t(lang, "loadError")}
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-3.5 py-1.5 text-[12px] font-bold text-white shadow-green transition-transform active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" /> {t(lang, "retry")}
            </button>
          </div>
        )}

        {feed && specialtyData && (
          <>
            {feed.source === "snapshot" && (
              <div
                data-testid="snapshot-notice"
                className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
              >
                {t(lang, "snapshotNotice", { date: formatHktDate(feed.fetchedAt) })}
              </div>
            )}

            <div className="mt-3">
              <StatStrip lang={lang} data={specialtyData} />
            </div>

            <div className="mt-4">
              <FavouriteSpecialties
                lang={lang}
                feed={feed}
                favourites={favourites}
                active={specialty}
                onSelect={handleSpecialty}
                onToggleFavourite={handleToggleFavourite}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-7">
                <ClusterChart
                  lang={lang}
                  clusters={clusters}
                  specialty={specialty}
                  metric={metric}
                  onMetric={setMetric}
                  selectedCluster={selectedCluster}
                  onSelectCluster={setSelectedCluster}
                  feed={feed}
                />
              </div>
              <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
                <MapPanel
                  lang={lang}
                  dark={dark}
                  selectedCluster={selectedCluster}
                  onSelectCluster={setSelectedCluster}
                  selectedClinicId={selectedClinicId}
                  onSelectClinic={setSelectedClinicId}
                  stableMedianByCluster={stableMedianByCluster}
                />
                <Calculator
                  lang={lang}
                  clusters={clusters}
                  origin={effectiveOrigin}
                  compare={effectiveCompare}
                  onOrigin={setOrigin}
                  onCompare={setCompare}
                  fastest={fastest}
                  onShowMap={showClusterOnMap}
                />
              </div>
            </div>

            <div className="mt-4">
              <TrendPanel lang={lang} feed={feed} specialty={specialty} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-5">
                <Checklist lang={lang} />
              </div>
              <div className="min-w-0 lg:col-span-7">
                <NotesPanel lang={lang} />
              </div>
            </div>

            <Footer lang={lang} feed={feed} />
          </>
        )}
      </main>
    </div>
  );
}
