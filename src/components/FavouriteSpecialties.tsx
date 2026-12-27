"use client";

import { useMemo } from "react";
import { Star, TrendingDown, TrendingUp } from "lucide-react";
import { pick, t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import { CLUSTER_BY_ID } from "@/lib/waiting/clusters";
import {
  buildTrendSeries,
  directionOf,
  specialtyMedian,
  specialtyMedianDelta,
} from "@/lib/waiting/history";
import { fastestStable, formatWeeks } from "@/lib/waiting/metrics";
import { SPECIALTY_BY_ID } from "@/lib/waiting/specialties";
import type { Lang, SpecialtyId, WaitingFeed } from "@/lib/waiting/types";
import { formatDeltaWeeks } from "./TrendPanel";

interface FavouriteSpecialtiesProps {
  lang: Lang;
  feed: WaitingFeed;
  favourites: SpecialtyId[];
  active: SpecialtyId;
  onSelect: (id: SpecialtyId) => void;
  onToggleFavourite: (id: SpecialtyId) => void;
}

export default function FavouriteSpecialties({
  lang,
  feed,
  favourites,
  active,
  onSelect,
  onToggleFavourite,
}: FavouriteSpecialtiesProps) {
  const series = useMemo(() => buildTrendSeries(feed), [feed]);
  const currentEntry = series.length ? series[series.length - 1] : null;

  return (
    <section data-testid="favourite-specialties" className="cp-card min-w-0 p-3.5 sm:p-5">
      <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
          <Star className="h-4 w-4" fill="currentColor" />
        </span>
        {t(lang, "favTitle")}
      </h2>
      <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
        {t(lang, "favSubtitle")}
      </p>

      {favourites.length === 0 ? (
        <p
          data-testid="fav-empty"
          className="mt-3 rounded-xl border border-dashed border-slate-200 px-3 py-3 text-[12px] font-semibold leading-relaxed text-slate-500 dark:border-night-600 dark:text-slate-400"
        >
          {t(lang, "favEmpty")}
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {favourites.map((id) => {
            const meta = SPECIALTY_BY_ID[id];
            const name = pick(lang, meta.name);
            const median = specialtyMedian(currentEntry, id);
            const fastest = fastestStable(feed.specialties[id]?.clusters ?? {});
            const delta = specialtyMedianDelta(series, id);
            const direction = directionOf(delta);
            return (
              <div
                key={id}
                data-testid={`fav-card-${id}`}
                className={cn(
                  "relative rounded-2xl border p-3 transition-all duration-200",
                  id === active
                    ? "border-teal-300 bg-teal-50/70 dark:border-teal-500/40 dark:bg-teal-500/10"
                    : "border-slate-200 bg-white hover:border-teal-200 dark:border-night-600 dark:bg-night-850 dark:hover:border-teal-500/40",
                )}
              >
                <button
                  type="button"
                  data-testid={`fav-view-${id}`}
                  aria-label={t(lang, "favView", { specialty: name })}
                  onClick={() => onSelect(id)}
                  className="block w-full text-left active:scale-[0.99]"
                >
                  <span className="text-[14px] font-extrabold text-ink-900 dark:text-slate-100">
                    <span className="mr-1" aria-hidden="true">
                      {meta.icon}
                    </span>
                    {name}
                  </span>
                  <span className="mt-1 block text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    {t(lang, "favMedian")}
                  </span>
                  <span className="block text-[20px] font-extrabold leading-tight tabular-nums text-teal-700 dark:text-teal-300">
                    {formatWeeks(median, lang)}
                  </span>
                  {fastest && (
                    <span className="mt-0.5 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t(lang, "favFastest", {
                        cluster: pick(lang, CLUSTER_BY_ID[fastest.cluster].name),
                        weeks: formatWeeks(fastest.value, lang),
                      })}
                    </span>
                  )}
                  <span className="mt-1.5 block">
                    {delta == null ? (
                      <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                        {t(lang, "favTrendPending")}
                      </span>
                    ) : direction === "flat" ? (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:bg-night-700 dark:text-slate-400">
                        {t(lang, "trendFlat")}
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                          direction === "up"
                            ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                            : "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300",
                        )}
                      >
                        {direction === "up" ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {t(lang, direction === "up" ? "trendUp" : "trendDown", {
                          weeks: formatDeltaWeeks(delta, lang),
                        })}
                      </span>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  data-testid={`fav-remove-${id}`}
                  aria-label={t(lang, "favRemove", { specialty: name })}
                  onClick={() => onToggleFavourite(id)}
                  className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-amber-500 transition-all duration-200 hover:bg-amber-50 active:scale-90 dark:hover:bg-amber-500/10"
                >
                  <Star className="h-4 w-4" fill="currentColor" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
