"use client";

import { ArrowRight, Calculator as CalcIcon, Info, MapPin } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import { CLUSTER_BY_ID } from "@/lib/waiting/clusters";
import {
  computeSaving,
  formatMonths,
  formatWeeks,
  metricValue,
  sortClustersByMetric,
  type ClusterExtreme,
} from "@/lib/waiting/metrics";
import type { ClusterId, Lang, WaitingFeed } from "@/lib/waiting/types";

interface CalculatorProps {
  lang: Lang;
  clusters: WaitingFeed["specialties"][keyof WaitingFeed["specialties"]]["clusters"];
  origin: ClusterId;
  compare: ClusterId;
  onOrigin: (id: ClusterId) => void;
  onCompare: (id: ClusterId) => void;
  fastest: ClusterExtreme | null;
  onShowMap: (cluster: ClusterId) => void;
}

export default function Calculator({
  lang,
  clusters,
  origin,
  compare,
  onOrigin,
  onCompare,
  fastest,
  onShowMap,
}: CalculatorProps) {
  const order = sortClustersByMetric(clusters, "stableMedian");
  const originMetric = clusters[origin];
  const compareMetric = clusters[compare];
  const saving = computeSaving(originMetric, compareMetric);
  const isFastest = fastest?.cluster === compare;
  const alreadyFastest = saving.rawMedian <= 0 && fastest?.cluster === origin;
  const fastestName = fastest ? CLUSTER_BY_ID[fastest.cluster].name[lang] : "—";

  const originMedian = metricValue(originMetric, "stableMedian");
  const compareMedian = metricValue(compareMetric, "stableMedian");
  const originP90 = metricValue(originMetric, "stable90");
  const compareP90 = metricValue(compareMetric, "stable90");

  return (
    <section data-testid="calculator" className="cp-card flex min-w-0 flex-col p-3.5 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              <CalcIcon className="h-4 w-4" />
            </span>
            {t(lang, "calcTitle")}
          </h2>
          <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
            {t(lang, "calcSubtitle")}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t(lang, "calcOrigin")}
          </span>
          <select
            data-testid="calc-origin"
            value={origin}
            onChange={(e) => onOrigin(e.target.value as ClusterId)}
            className="calc-select w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-[12.5px] font-bold text-ink-900 outline-none transition-all duration-200 focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-100 dark:border-night-600 dark:bg-night-800 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
          >
            {order.map((id) => (
              <option key={id} value={id}>
                {CLUSTER_BY_ID[id].name[lang]} {CLUSTER_BY_ID[id].code} · {formatWeeks(metricValue(clusters[id], "stableMedian"), lang)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t(lang, "calcCompare")}
            {isFastest && (
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                ⚡ {t(lang, "calcRecommended")}
              </span>
            )}
          </span>
          <select
            data-testid="calc-compare"
            value={compare}
            onChange={(e) => onCompare(e.target.value as ClusterId)}
            className="calc-select w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-[12.5px] font-bold text-ink-900 outline-none transition-all duration-200 focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-100 dark:border-night-600 dark:bg-night-800 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
          >
            {order.map((id) => (
              <option key={id} value={id}>
                {id === fastest?.cluster ? "⚡ " : ""}
                {CLUSTER_BY_ID[id].name[lang]} {CLUSTER_BY_ID[id].code} · {formatWeeks(metricValue(clusters[id], "stableMedian"), lang)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        data-testid="calc-result"
        data-saving={saving.medianWeeks}
        data-raw-median={saving.rawMedian}
        className={cn(
          "mt-3 rounded-2xl border p-3 transition-colors duration-300 sm:p-4",
          saving.rawMedian > 0
            ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/70 dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-teal-500/5"
            : "border-slate-200 bg-slate-50 dark:border-night-600 dark:bg-night-800",
        )}
      >
        {saving.rawMedian > 0 ? (
          <div data-testid="calc-saved">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-[13px] font-bold text-slate-600 dark:text-slate-300">
                {t(lang, "calcSavedHeadline", { weeks: "" }).trim()}
              </span>
              <span
                data-testid="calc-saving-weeks"
                className="text-[28px] font-extrabold leading-none tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400 sm:text-[32px]"
              >
                {formatWeeks(saving.medianWeeks, lang)}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] font-semibold text-emerald-800/80 dark:text-emerald-300/80">
              {t(lang, "calcSavedSub", { months: formatMonths(saving.medianWeeks, lang) })}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white/80 px-2.5 py-2 dark:bg-night-800/70">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {t(lang, "calcMedianLabel")}
                </div>
                <div data-testid="calc-saving-median" className="text-[15px] font-extrabold text-ink-900 tabular-nums dark:text-white">
                  {formatWeeks(saving.medianWeeks, lang)}
                </div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  ≈ {formatMonths(saving.medianWeeks, lang)}
                </div>
              </div>
              <div className="rounded-xl bg-white/80 px-2.5 py-2 dark:bg-night-800/70">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {t(lang, "calcP90Label")}
                </div>
                <div data-testid="calc-saving-p90" className="text-[15px] font-extrabold text-ink-900 tabular-nums dark:text-white">
                  {formatWeeks(saving.p90Weeks, lang)}
                </div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  ≈ {formatMonths(saving.p90Weeks, lang)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div data-testid="calc-no-saving">
            <div className="text-[15px] font-extrabold text-ink-900 dark:text-white">
              {t(lang, alreadyFastest ? "calcAlreadyFastest" : "calcNoSaving")}
            </div>
            <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              {alreadyFastest
                ? t(lang, "calcAlreadyFastestSub")
                : t(lang, "calcNoSavingSub", { cluster: fastestName })}
            </p>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/70 pt-2.5 text-[11px] font-semibold text-slate-600 dark:border-night-700 dark:text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span className="text-slate-400 dark:text-slate-500">{t(lang, "calcOriginWait")}</span>
            <b className="tabular-nums">{formatWeeks(originMedian, lang)}</b>
            <span className="text-slate-400">/</span>
            <b className="tabular-nums">{formatWeeks(originP90, lang)}</b>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-emerald-500" />
          <span className="inline-flex items-center gap-1">
            <span className="text-slate-400 dark:text-slate-500">{t(lang, "calcCompareWait")}</span>
            <b className="tabular-nums">{formatWeeks(compareMedian, lang)}</b>
            <span className="text-slate-400">/</span>
            <b className="tabular-nums">{formatWeeks(compareP90, lang)}</b>
          </span>
          <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
            {t(lang, "calcPairHint")}
          </span>
        </div>
      </div>

      <button
        type="button"
        data-testid="calc-show-map"
        onClick={() => onShowMap(compare)}
        className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-[12.5px] font-bold text-white shadow-green transition-all duration-200 hover:bg-teal-700 active:scale-[0.98]"
      >
        <MapPin className="h-3.5 w-3.5" /> {t(lang, "calcShowMap")}
      </button>

      <div className="mt-3.5 rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-night-800">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <Info className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          {t(lang, "calcNotesTitle")}
        </div>
        <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          {(["calcNote1", "calcNote2", "calcNote3", "calcNote4"] as const).map((key) => (
            <li key={key} className="flex gap-1.5">
              <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-teal-400" />
              <span>{t(lang, key)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
