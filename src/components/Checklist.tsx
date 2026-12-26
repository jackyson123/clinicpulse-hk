"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardCheck, RotateCcw } from "lucide-react";
import { t, type StringKey } from "@/lib/i18n";
import { cn } from "@/lib/format";
import type { Lang } from "@/lib/waiting/types";

export const CHECKLIST_STORAGE_KEY = "clinicpulse-hk:checklist:v1";

const ITEMS: { title: StringKey; note: StringKey }[] = [
  { title: "check1Title", note: "check1Note" },
  { title: "check2Title", note: "check2Note" },
  { title: "check3Title", note: "check3Note" },
  { title: "check4Title", note: "check4Note" },
  { title: "check5Title", note: "check5Note" },
];

export default function Checklist({ lang }: { lang: Lang }) {
  const [checked, setChecked] = useState<boolean[]>(() => ITEMS.map(() => false));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setChecked(ITEMS.map((_, i) => Boolean(parsed[i])));
        }
      }
    } catch {
      // ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // storage may be unavailable (private mode)
    }
  }, [checked, hydrated]);

  const done = checked.filter(Boolean).length;
  const total = ITEMS.length;

  const toggle = (index: number) => {
    setChecked((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const reset = () => {
    setChecked(ITEMS.map(() => false));
    try {
      window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <section data-testid="checklist" className="cp-card flex min-w-0 flex-col p-3.5 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <ClipboardCheck className="h-4 w-4" />
            </span>
            {t(lang, "checklistTitle")}
          </h2>
          <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
            {t(lang, "checklistSubtitle")}
          </p>
        </div>
        <button
          type="button"
          data-testid="checklist-reset"
          onClick={reset}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-500 transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95 dark:border-night-600 dark:text-slate-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
        >
          <RotateCcw className="h-3 w-3" /> {t(lang, "checklistReset")}
        </button>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
          <span data-testid="checklist-progress">{t(lang, "checklistProgress", { done, total })}</span>
          <span className="tabular-nums">{Math.round((done / total) * 100)}%</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-night-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-teal-500 transition-[width] duration-500 ease-out"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {ITEMS.map((item, i) => {
          const isDone = checked[i];
          return (
            <label
              key={item.title}
              data-testid={`check-label-${i}`}
              data-checked={isDone}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition-all duration-200 active:scale-[0.99]",
                isDone
                  ? "border-teal-200 bg-teal-50/70 dark:border-teal-500/30 dark:bg-teal-500/10"
                  : "border-slate-200 bg-white hover:border-teal-200 hover:bg-teal-50/30 dark:border-night-600 dark:bg-night-850 dark:hover:border-teal-500/40",
              )}
            >
              <input
                type="checkbox"
                data-testid={`check-${i}`}
                className="peer sr-only"
                checked={isDone}
                onChange={() => toggle(i)}
              />
              <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border-2 border-slate-300 bg-white text-transparent transition-all duration-200 peer-checked:scale-105 peer-checked:border-teal-500 peer-checked:bg-teal-500 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-teal-300 dark:border-night-500 dark:bg-night-800">
                <Check className="h-3 w-3" strokeWidth={3.5} />
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-[12.5px] font-bold leading-snug transition-colors",
                    isDone
                      ? "text-slate-400 line-through decoration-teal-400/70 dark:text-slate-500"
                      : "text-ink-900 dark:text-slate-100",
                  )}
                >
                  {i === 0 && <span className="mr-1 rounded bg-rose-100 px-1 py-0.5 text-[9px] font-bold text-rose-600 no-underline dark:bg-rose-500/20 dark:text-rose-300">{t(lang, "mustBring")}</span>}
                  {t(lang, item.title)}
                </span>
                <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-500 dark:text-slate-400">
                  {t(lang, item.note)}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] font-medium text-slate-400 dark:text-slate-500">
        {t(lang, "checklistLocal")}
      </p>
    </section>
  );
}
