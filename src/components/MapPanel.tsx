"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Phone, Search, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import {
  CLINICS,
  clinicAddress,
  clinicCountsByCluster,
  clinicName,
  filterClinics,
  mapsDirectionsUrl,
  type Clinic,
} from "@/lib/clinics";
import { CLUSTERS, CLUSTER_BY_ID } from "@/lib/waiting/clusters";
import { formatWeeks } from "@/lib/waiting/metrics";
import type { ClusterId, Lang } from "@/lib/waiting/types";

const ClinicsMap = dynamic(() => import("./ClinicsMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-slate-50 text-xs font-medium text-slate-400 dark:bg-night-800">
      <span className="inline-flex items-center gap-2">
        <MapPin className="h-4 w-4 animate-softBob" /> Leaflet…
      </span>
    </div>
  ),
});

interface MapPanelProps {
  lang: Lang;
  dark: boolean;
  selectedCluster: ClusterId | null;
  onSelectCluster: (id: ClusterId | null) => void;
  selectedClinicId: string | null;
  onSelectClinic: (id: string | null) => void;
  stableMedianByCluster: Partial<Record<ClusterId, number | null>>;
}

export default function MapPanel({
  lang,
  dark,
  selectedCluster,
  onSelectCluster,
  selectedClinicId,
  onSelectClinic,
  stableMedianByCluster,
}: MapPanelProps) {
  const [query, setQuery] = useState("");

  const counts = useMemo(() => clinicCountsByCluster(), []);
  const filtered = useMemo(
    () => filterClinics(CLINICS, { cluster: selectedCluster, query }),
    [selectedCluster, query],
  );

  const selectedClinic: Clinic | null = useMemo(() => {
    if (!selectedClinicId) return null;
    return filtered.find((c) => c.id === selectedClinicId) ?? null;
  }, [filtered, selectedClinicId]);

  // Drop the selection when filters hide it.
  useEffect(() => {
    if (selectedClinicId && !filtered.some((c) => c.id === selectedClinicId)) {
      onSelectClinic(null);
    }
  }, [filtered, selectedClinicId, onSelectClinic]);

  return (
    <section data-testid="map-panel" className="cp-card flex min-w-0 flex-col p-3.5 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
              <MapPin className="h-4 w-4" />
            </span>
            {t(lang, "mapTitle")}
          </h2>
          <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
            {t(lang, "mapSubtitle", { n: CLINICS.length })}
          </p>
        </div>
        <span
          data-testid="map-count"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
        >
          {t(lang, "mapShowing", { shown: filtered.length, total: CLINICS.length })}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-testid="map-filter-all"
          aria-pressed={selectedCluster === null}
          onClick={() => onSelectCluster(null)}
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all duration-200 active:scale-95",
            selectedCluster === null
              ? "border-teal-600 bg-teal-600 text-white shadow-green"
              : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-700 dark:border-night-600 dark:bg-night-800 dark:text-slate-300 dark:hover:border-teal-500/50",
          )}
        >
          {t(lang, "mapFilterAll")}
        </button>
        {CLUSTERS.map((c) => {
          const active = selectedCluster === c.id;
          return (
            <button
              key={c.id}
              type="button"
              data-testid={`map-filter-${c.id}`}
              aria-pressed={active}
              onClick={() => onSelectCluster(active ? null : c.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all duration-200 active:scale-95",
                active
                  ? "border-transparent text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-700 dark:border-night-600 dark:bg-night-800 dark:text-slate-300",
              )}
              style={active ? { backgroundColor: c.color } : undefined}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: active ? "#fff" : c.color }} />
              {c.name[lang]}
              <span className={cn("tabular-nums", active ? "text-white/80" : "text-slate-400 dark:text-slate-500")}>
                {counts[c.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          data-testid="map-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(lang, "mapSearchPlaceholder")}
          aria-label={t(lang, "mapSearchPlaceholder")}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-9 text-[13px] font-medium text-ink-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-100 dark:border-night-600 dark:bg-night-800 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:bg-night-700 dark:focus:ring-teal-500/20"
        />
        {query && (
          <button
            type="button"
            data-testid="map-search-clear"
            aria-label={t(lang, "mapSearchClear")}
            onClick={() => setQuery("")}
            className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-night-600 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {filtered.length === 0 && (
        <p
          data-testid="map-empty"
          className="mt-3 rounded-xl border border-dashed border-slate-200 px-3 py-2.5 text-[12px] font-medium text-slate-500 dark:border-night-600 dark:text-slate-400"
        >
          {t(lang, "mapNoResults")}
        </p>
      )}

      <div
        data-testid="map-container"
        className="relative mt-3 h-[280px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-inner dark:border-night-600 dark:bg-night-800 sm:h-[330px]"
      >
        <ClinicsMap
          clinics={filtered}
          selectedId={selectedClinicId}
          onSelect={(id) => onSelectClinic(id)}
          lang={lang}
          dark={dark}
          fitKey={`${selectedCluster ?? "all"}|${query.trim().toLowerCase()}`}
          stableMedianByCluster={stableMedianByCluster}
        />
        <div className="map-legend-overlay pointer-events-none absolute bottom-2 left-2 z-[500] hidden max-w-[calc(100%-110px)] flex-wrap gap-x-2 gap-y-1 rounded-lg bg-white/85 px-2 py-1.5 text-[9.5px] font-semibold text-slate-600 shadow-chip backdrop-blur-sm sm:flex dark:bg-night-900/80 dark:text-slate-300">
          {CLUSTERS.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.color }} />
              {c.name[lang]}
            </span>
          ))}
        </div>
      </div>

      <div data-testid="selected-clinic" className="mt-3">
        {selectedClinic ? (
          <div className="animate-popIn rounded-2xl border border-teal-200 bg-teal-50/60 p-3 dark:border-teal-500/30 dark:bg-teal-500/10">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  {t(lang, "selectedClinic")}
                </div>
                <h3 className="mt-0.5 text-[14px] font-extrabold leading-snug text-ink-900 dark:text-white">
                  {clinicName(selectedClinic, lang)}
                </h3>
              </div>
              <span
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold text-white"
                style={{ backgroundColor: CLUSTER_BY_ID[selectedClinic.cluster].color }}
              >
                {CLUSTER_BY_ID[selectedClinic.cluster].name[lang]} · {CLUSTER_BY_ID[selectedClinic.cluster].code}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] leading-snug text-slate-600 dark:text-slate-300">
              {clinicAddress(selectedClinic, lang)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {selectedClinic.phone && (
                <a
                  href={`tel:${selectedClinic.phone.replace(/[^\d+]/g, "")}`}
                  data-testid="selected-clinic-phone"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-teal-700 shadow-chip transition-transform active:scale-95 dark:bg-night-800 dark:text-teal-300"
                >
                  <Phone className="h-3 w-3" /> {selectedClinic.phone}
                </a>
              )}
              <a
                href={mapsDirectionsUrl(selectedClinic)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-2.5 py-1 text-[11.5px] font-bold text-white shadow-green transition-transform active:scale-95"
              >
                <MapPin className="h-3 w-3" /> {t(lang, "directions")} ↗
              </a>
              {stableMedianByCluster[selectedClinic.cluster] != null && (
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t(lang, "mapPopupStable")}：{formatWeeks(stableMedianByCluster[selectedClinic.cluster], lang)}
                </span>
              )}
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-200 px-3 py-2.5 text-[11.5px] font-medium text-slate-400 dark:border-night-600 dark:text-slate-500">
            {t(lang, "selectedClinicHint")}
          </p>
        )}
      </div>
    </section>
  );
}
