"use client";

import { Hourglass, Route, Timer, Zap } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import { clinicCountsByCluster } from "@/lib/clinics";
import { CLUSTER_BY_ID } from "@/lib/waiting/clusters";
import {
  fastestStable,
  formatMonths,
  formatNumber,
  formatWeeks,
  maxStableSaving,
  medianOfClusters,
  slowestStable,
  type MaxSaving,
} from "@/lib/waiting/metrics";
import type { Lang, SpecialtyData } from "@/lib/waiting/types";

interface StatStripProps {
  lang: Lang;
  data: SpecialtyData;
}

export default function StatStrip({ lang, data }: StatStripProps) {
  const clusters = data.clusters;
  const median = medianOfClusters(clusters, "stableMedian");
  const fastest = fastestStable(clusters);
  const slowest = slowestStable(clusters);
  const saving: MaxSaving | null = maxStableSaving(clusters);
  const counts = clinicCountsByCluster();
  const total = data.overall?.total ?? null;

  const gap = fastest && slowest ? Math.round((slowest.value - fastest.value) * 10) / 10 : 0;

  return (
    <section data-testid="stat-strip" className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      <StatCard
        icon={<Timer className="h-4 w-4" />}
        tone="teal"
        label={t(lang, "statMedianLabel")}
        value={formatWeeks(median, lang)}
        sub={t(lang, "statMedianSub", { total: total != null ? formatNumber(total) : "—" })}
        testId="stat-hk-median"
      />
      <StatCard
        icon={<Zap className="h-4 w-4" />}
        tone="green"
        label={t(lang, "statFastestLabel")}
        value={fastest ? CLUSTER_BY_ID[fastest.cluster].name[lang] : "—"}
        sub={t(lang, "statFastestSub", { clinics: fastest ? counts[fastest.cluster] : 0 })}
        badge={t(lang, "shortestBadge")}
        badgeValue={fastest ? formatWeeks(fastest.value, lang) : undefined}
        testId="stat-fastest"
      />
      <StatCard
        icon={<Hourglass className="h-4 w-4" />}
        tone="rose"
        label={t(lang, "statSlowestLabel")}
        value={slowest ? CLUSTER_BY_ID[slowest.cluster].name[lang] : "—"}
        sub={t(lang, "statSlowestSub", {
          weeks: formatWeeks(gap, lang),
          months: formatMonths(gap, lang),
        })}
        testId="stat-slowest"
      />
      <StatCard
        icon={<Route className="h-4 w-4" />}
        tone="sky"
        label={t(lang, "statSavingLabel")}
        value={saving ? formatWeeks(saving.weeks, lang) : "—"}
        sub={saving ? t(lang, "statSavingSub", { months: formatMonths(saving.weeks, lang) }) : "—"}
        testId="stat-max-saving"
      />
    </section>
  );
}

const TONES = {
  teal: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
} as const;

function StatCard({
  icon,
  tone,
  label,
  value,
  sub,
  badge,
  badgeValue,
  testId,
}: {
  icon: React.ReactNode;
  tone: keyof typeof TONES;
  label: string;
  value: string;
  sub: string;
  badge?: string;
  badgeValue?: string;
  testId: string;
}) {
  return (
    <article
      data-testid={testId}
      className="cp-card cp-card-hover group flex min-w-0 flex-col p-3 sm:p-4"
    >
      <div className="flex items-center gap-2">
        <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg", TONES[tone])}>{icon}</span>
        <h2 className="min-w-0 text-[11.5px] font-bold leading-tight text-slate-500 dark:text-slate-400 sm:text-xs">
          {label}
        </h2>
      </div>
      <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <span className="truncate text-[20px] font-extrabold leading-tight tracking-tight text-ink-900 tabular-nums dark:text-white sm:text-[26px]">
          {value}
        </span>
        {badge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            ⚡ {badge}
            {badgeValue ? ` · ${badgeValue}` : ""}
          </span>
        )}
      </div>
      <p className="mt-1 text-[10.5px] leading-snug text-slate-500 dark:text-slate-400 sm:text-[11.5px]">{sub}</p>
    </article>
  );
}
