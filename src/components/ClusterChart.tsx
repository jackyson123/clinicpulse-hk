"use client";

import { BarChart3 } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import { CLUSTER_BY_ID } from "@/lib/waiting/clusters";
import { SPECIALTY_BY_ID } from "@/lib/waiting/specialties";
import {
  fastestStable,
  formatWeeks,
  metricValue,
  sortClustersByMetric,
} from "@/lib/waiting/metrics";
import type { ClusterId, Lang, MetricKey, SpecialtyId, WaitingFeed } from "@/lib/waiting/types";

interface ClusterChartProps {
  lang: Lang;
  clusters: WaitingFeed["specialties"][SpecialtyId]["clusters"];
  specialty: SpecialtyId;
  metric: MetricKey;
  onMetric: (m: MetricKey) => void;
  selectedCluster: ClusterId | null;
  onSelectCluster: (id: ClusterId | null) => void;
  feed: WaitingFeed;
}

const METRICS: MetricKey[] = ["stableMedian", "stable90", "semiMedian", "urgentMedian"];

export default function ClusterChart({
  lang,
  clusters,
  specialty,
  metric,
  onMetric,
  selectedCluster,
  onSelectCluster,
  feed,
}: ClusterChartProps) {
  const order = sortClustersByMetric(clusters, metric);
  const fastest = fastestStable(clusters);

  // Scale so the 90th-percentile marker of every row always fits when showing the median.
  let scaleMax = 1;
  for (const id of order) {
    const m = clusters[id];
    if (!m) continue;
    const v = metric === "stableMedian" ? (m.stable90 ?? 0) : (metricValue(m, metric) ?? 0);
    if (v > scaleMax) scaleMax = v;
  }

  return (
    <section data-testid="chart-panel" className="cp-card flex h-full min-w-0 flex-col p-3.5 sm:p-5">
      <div className="flex flex-col gap-2.5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
              <BarChart3 className="h-4 w-4" />
            </span>
            {t(lang, "chartTitle")}
          </h2>
          <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
            {t(lang, "chartSubtitle", {
              specialty: SPECIALTY_BY_ID[specialty].name[lang],
              from: feed.reportFrom ?? "—",
              to: feed.reportTo ?? "—",
            })}
          </p>
        </div>
        <div
          role="group"
          aria-label={t(lang, "metricTabsLabel")}
          className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 md:mx-0 md:shrink-0 md:px-0"
        >
          {METRICS.map((m) => (
            <button
              key={m}
              type="button"
              data-testid={`metric-${m}`}
              aria-pressed={metric === m}
              onClick={() => onMetric(m)}
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition-all duration-200 active:scale-95",
                metric === m
                  ? "bg-ink-900 text-white shadow-sm dark:bg-teal-500 dark:text-night-900"
                  : "bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-night-700 dark:text-slate-300 dark:hover:bg-night-600 dark:hover:text-teal-200",
              )}
            >
              {t(lang, `metric_${m}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-2">
        {order.map((id, index) => {
          const meta = CLUSTER_BY_ID[id];
          const m = clusters[id];
          const value = metricValue(m, metric) ?? 0;
          const p90 = m?.stable90 ?? 0;
          const widthPct = Math.max(1.5, Math.min(100, (value / scaleMax) * 100));
          const p90Pct = Math.max(0, Math.min(100, (p90 / scaleMax) * 100));
          const selected = selectedCluster === id;
          const dim = selectedCluster !== null && !selected;
          const isFastest = fastest?.cluster === id;

          return (
            <button
              key={id}
              type="button"
              data-testid={`cluster-row-${id}`}
              data-cluster={id}
              aria-pressed={selected}
              onClick={() => onSelectCluster(selected ? null : id)}
              title={t(lang, "chartHint")}
              style={{ animationDelay: `${index * 45}ms` }}
              className={cn(
                "chart-row group w-full rounded-2xl border px-2.5 py-2.5 text-left transition-all duration-300 sm:px-3.5 sm:py-3",
                selected
                  ? "border-teal-500 bg-teal-50/80 shadow-glow dark:border-teal-400/70 dark:bg-teal-500/10"
                  : "border-slate-100 bg-white hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50/40 hover:shadow-card dark:border-night-700 dark:bg-night-850 dark:hover:border-teal-500/40 dark:hover:bg-night-800",
                dim && "opacity-50 saturate-50 hover:opacity-80",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="mt-0.5 h-3 w-3 shrink-0 rounded-full ring-2 ring-white shadow-sm dark:ring-night-800"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                      <span className="text-[14.5px] font-extrabold leading-none text-ink-900 dark:text-slate-50 sm:text-[15.5px]">
                        {meta.name[lang]}
                      </span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-slate-500 dark:bg-night-700 dark:text-slate-400">
                        {meta.code}
                      </span>
                      {isFastest && (
                        <span
                          data-testid="shortest-badge"
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-green"
                        >
                          ⚡ {t(lang, "shortestBadge")}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 truncate text-[10.5px] text-slate-400 dark:text-slate-500">
                      {meta.heart[lang]}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-[20px] font-extrabold leading-none tracking-tight text-ink-900 tabular-nums dark:text-white sm:text-[23px]">
                    {formatWeeks(value, lang)}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {t(lang, metric === "stable90" ? "rowStable" : "rowP90")}{" "}
                    {formatWeeks(metric === "stable90" ? m?.stableMedian : m?.stable90, lang)}
                  </div>
                </div>
              </div>

              <div className="relative mt-2 h-2.5 w-full rounded-full bg-slate-100 dark:bg-night-700">
                <div
                  data-testid={`bar-${id}`}
                  className={cn(
                    "cp-bar h-full rounded-full",
                    isFastest
                      ? "bg-gradient-to-r from-emerald-400 to-emerald-600"
                      : "bg-gradient-to-r from-teal-400 to-teal-600",
                    selected && "brightness-105",
                  )}
                  style={{ width: `${widthPct}%` }}
                />
                {metric === "stableMedian" && (
                  <span
                    data-testid={`p90-marker-${id}`}
                    aria-hidden="true"
                    className="absolute top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-ink-900/75 shadow-sm dark:bg-white/85"
                    style={{ left: `calc(${p90Pct}% - 1.5px)` }}
                  />
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-slate-500 dark:text-slate-400">
                <ValueChip label={t(lang, "rowUrgent")} value={formatWeeks(m?.urgentMedian, lang)} />
                <ValueChip label={t(lang, "rowSemi")} value={formatWeeks(m?.semiMedian, lang)} />
                <ValueChip label={t(lang, "rowStable")} value={formatWeeks(m?.stableMedian, lang)} />
                <ValueChip label={t(lang, "rowP90")} value={formatWeeks(m?.stable90, lang)} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-[10.5px] font-medium text-slate-500 dark:border-night-700 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-gradient-to-r from-teal-400 to-teal-600" />
          {t(lang, "medianLegend")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-[3px] rounded-full bg-ink-900/75 dark:bg-white/85" />
          {t(lang, "p90Legend")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600" />
          {t(lang, "shortestLegend")}
        </span>
        <span className="w-full text-[10px] leading-snug text-slate-400 dark:text-slate-500">{t(lang, "p90Note")}</span>
      </div>
    </section>
  );
}

function ValueChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span className="text-slate-400 dark:text-slate-500">{label}</span>
      <b className="font-bold text-slate-700 tabular-nums dark:text-slate-200">{value}</b>
    </span>
  );
}
