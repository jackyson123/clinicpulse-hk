"use client";

import { Star } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/format";
import { SPECIALTIES } from "@/lib/waiting/specialties";
import type { Lang, SpecialtyId } from "@/lib/waiting/types";

interface SpecialtyPillsProps {
  lang: Lang;
  active: SpecialtyId;
  onChange: (id: SpecialtyId) => void;
  favourites: SpecialtyId[];
  onToggleFavourite: (id: SpecialtyId) => void;
}

export default function SpecialtyPills({ lang, active, onChange, favourites, onToggleFavourite }: SpecialtyPillsProps) {
  return (
    <div
      data-testid="specialty-pills"
      role="tablist"
      aria-label="Specialty"
      className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      {SPECIALTIES.map((s) => {
        const selected = s.id === active;
        const isFavourite = favourites.includes(s.id);
        return (
          <span key={s.id} className="inline-flex shrink-0 items-stretch gap-1">
          <button
            type="button"
            role="tab"
            data-testid={`specialty-${s.id}`}
            aria-selected={selected}
            onClick={() => onChange(s.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-[12.5px] font-bold transition-all duration-200 active:scale-95 sm:px-3.5 sm:text-[13px]",
              selected
                ? "border-teal-600 bg-teal-600 text-white shadow-green"
                : "border-slate-200 bg-white/90 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 dark:border-night-600 dark:bg-night-800/90 dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:bg-night-700 dark:hover:text-teal-200",
            )}
          >
            <span className="mr-1" aria-hidden="true">
              {s.icon}
            </span>
            {s.name[lang]}
            {lang !== "en" && (
              <span
                className={cn(
                  "ml-1 hidden text-[10.5px] font-medium md:inline",
                  selected ? "text-teal-50/90" : "text-slate-400 dark:text-slate-500",
                )}
              >
                {s.shortEn}
              </span>
            )}
          </button>
          <button
            type="button"
            data-testid={`fav-${s.id}`}
            aria-pressed={isFavourite}
            aria-label={t(lang, isFavourite ? "favRemove" : "favAdd", { specialty: s.name[lang] })}
            onClick={() => onToggleFavourite(s.id)}
            className={cn(
              "grid w-8 shrink-0 place-items-center rounded-full border transition-all duration-200 active:scale-90",
              isFavourite
                ? "border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-500/40 dark:bg-amber-500/10"
                : "border-slate-200 bg-white/90 text-slate-300 hover:border-amber-300 hover:text-amber-500 dark:border-night-600 dark:bg-night-800/90 dark:text-slate-600 dark:hover:border-amber-500/40",
            )}
          >
            <Star className="h-3.5 w-3.5" fill={isFavourite ? "currentColor" : "none"} />
          </button>
          </span>
        );
      })}
    </div>
  );
}
