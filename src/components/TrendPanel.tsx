"use client";

import { useMemo } from "react";
import { History, TrendingDown, TrendingUp } from "lucide-react";
import { pick, t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import { CLUSTERS } from "@/lib/waiting/clusters";
import {
  buildTrendSeries,
  clusterSeries,
  compareSpecialty,
  summarizeTrend,
  type ClusterTrendRow,
} from "@/lib/waiting/history";
import { formatWeeks } from "@/lib/waiting/metrics";
import { SPECIALTY_BY_ID } from "@/lib/waiting/specialties";
import type { Lang, SpecialtyId, WaitingFeed } from "@/lib/waiting/types";

interface TrendPanelProps {
  lang: Lang;
  feed: WaitingFeed;
  specialty: SpecialtyId;
}

/** Delta in weeks, e.g. "3 週" / "0.5 wks" (0.5 here is a real half week, not HA's "<1" bucket). */
export function formatDeltaWeeks(delta: number, lang: Lang): string {
  const n = Number.isInteger(Math.abs(delta)) ? String(Math.abs(delta)) : Math.abs(delta).toFixed(1);
  return lang === "en" ? `${n} ${n === "1" ? "wk" : "wks"}` : `${n} ${lang === "sc" ? "周" : "週"}`;
}

function Sparkline({ values, color }: { values: (number | null)[]; color: string }) {
  const pts = values.filter((v): v is number => v != null);
  if (pts.length < 2) return null;
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const w = 56;
  const h = 18;
  const coords = values
    .map((v, i) =>
      v == null ? null : `${((i / (values.length - 1)) * (w - 4) + 2).toFixed(1)},${(h - 2 - ((v - min) / span) * (h - 4)).toFixed(1)}`,
    )
    .filter(Boolean)
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="shrink-0">
      <polyline points={coords} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function DeltaChip({ lang, row }: { lang: Lang; row: ClusterTrendRow }) {
  if (row.delta == null) return <span className="text-slate-400">—</span>;
  if (row.direction === "flat") {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:bg-night-700 dark:text-slate-400">
        {t(lang, "trendFlat")}
      </span>
    );
  }
  const up = row.direction === "up";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
        up
          ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
          : "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300",
      )}
    >
      {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {t(lang, up ? "trendUp" : "trendDown", { weeks: formatDeltaWeeks(row.delta, lang) })}
    </span>
  );
}

export default function TrendPanel({ lang, feed, specialty }: TrendPanelProps) {
  const series = useMemo(() => buildTrendSeries(feed), [feed]);
  const { current, previous, rows } = useMemo(
    () => compareSpecialty(series, specialty),
    [series, specialty],
  );
  const summary = useMemo(() => summarizeTrend(rows), [rows]);
  const specialtyName = pick(lang, SPECIALTY_BY_ID[specialty].name);
  const clusterName = (id: ClusterTrendRow["cluster"]) =>
    pick(lang, CLUSTERS.find((c) => c.id === id)!.name);

  return (
    <section data-testid="trend-panel" className="cp-card min-w-0 p-3.5 sm:p-5">
      <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
          <History className="h-4 w-4" />
        </span>
        {t(lang, "trendTitle")}
      </h2>
      <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
        {t(lang, "trendSubtitle", { specialty: specialtyName })}
      </p>

      {current && previous ? (
        <>
          <p data-testid="trend-periods" className="mt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {t(lang, "trendPeriods", {
              from: current.reportFrom,
              to: current.reportTo,
              prevFrom: previous.reportFrom,
              prevTo: previous.reportTo,
            })}
          </p>
          <p data-testid="trend-summary" className="mt-1 text-[12px] font-bold text-ink-900 dark:text-slate-100">
            {t(lang, "trendSummary", { up: summary.up, down: summary.down, flat: summary.flat })}
            {summary.biggestRise && (
              <span className="ml-2 font-semibold text-rose-600 dark:text-rose-300">
                {t(lang, "trendBiggestRise", {
                  cluster: clusterName(summary.biggestRise.cluster),
                  weeks: formatDeltaWeeks(summary.biggestRise.delta!, lang),
                })}
              </span>
            )}
            {summary.biggestFall && (
              <span className="ml-2 font-semibold text-teal-700 dark:text-teal-300">
                {t(lang, "trendBiggestFall", {
                  cluster: clusterName(summary.biggestFall.cluster),
                  weeks: formatDeltaWeeks(summary.biggestFall.delta!, lang),
                })}
              </span>
            )}
          </p>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[430px] border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[11px] font-bold text-slate-500 dark:border-night-600 dark:text-slate-400">
                  <th className="py-1.5 pr-2">{lang === "en" ? "Cluster" : lang === "sc" ? "联网" : "聯網"}</th>
                  <th className="py-1.5 pr-2">{t(lang, "trendLastPeriod")}</th>
                  <th className="py-1.5 pr-2">{t(lang, "trendThisPeriod")}</th>
                  <th className="py-1.5 pr-2">{t(lang, "trendChange")}</th>
                  <th className="py-1.5" aria-hidden="true" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const meta = CLUSTERS.find((c) => c.id === row.cluster)!;
                  return (
                    <tr
                      key={row.cluster}
                      data-testid={`trend-row-${row.cluster}`}
                      className="border-b border-slate-100 last:border-0 dark:border-night-700/60"
                    >
                      <td className="py-2 pr-2 font-bold text-ink-900 dark:text-slate-100">
                        <span
                          className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle"
                          style={{ backgroundColor: meta.color }}
                          aria-hidden="true"
                        />
                        {pick(lang, meta.name)}
                        <span className="ml-1 text-[10px] font-semibold text-slate-400">{meta.code}</span>
                      </td>
                      <td className="py-2 pr-2 tabular-nums text-slate-500 dark:text-slate-400">
                        {formatWeeks(row.previous, lang)}
                      </td>
                      <td className="py-2 pr-2 font-bold tabular-nums text-ink-900 dark:text-slate-100">
                        {formatWeeks(row.current, lang)}
                      </td>
                      <td className="py-2 pr-2">
                        <DeltaChip lang={lang} row={row} />
                      </td>
                      <td className="py-2">
                        <Sparkline values={clusterSeries(series, specialty, row.cluster)} color={meta.color} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        current && (
          <div
            data-testid="trend-no-previous"
            className="mt-3 rounded-xl border border-teal-100 bg-teal-50/70 px-3 py-2.5 text-[12px] font-semibold leading-relaxed text-teal-900 dark:border-teal-500/25 dark:bg-teal-500/10 dark:text-teal-100"
          >
            {current.nextUpdate
              ? t(lang, "trendNoPrevious", {
                  from: current.reportFrom,
                  to: current.reportTo,
                  next: current.nextUpdate,
                })
              : t(lang, "trendNoPreviousNoDate", { from: current.reportFrom, to: current.reportTo })}
          </div>
        )
      )}

      <p className="mt-3 text-[10.5px] font-medium leading-relaxed text-slate-400 dark:text-slate-500">
        {t(lang, "trendDisclaimer")}
        <span className="mt-0.5 block">{t(lang, "trendArchived", { n: series.length })}</span>
      </p>
    </section>
  );
}
