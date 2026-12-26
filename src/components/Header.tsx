"use client";

import { Moon, Sun } from "lucide-react";
import { LANGS, t } from "@/lib/i18n";
import { cn, formatHktTime } from "@/lib/format";
import type { Lang } from "@/lib/waiting/types";

interface HeaderProps {
  lang: Lang;
  onLang: (lang: Lang) => void;
  dark: boolean;
  onToggleTheme: () => void;
  source: "live" | "snapshot" | null;
  fetchedAt: string | null;
}

function MedicalCross() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 drop-shadow-sm">
      <path
        d="M9.2 2.6h5.6a1 1 0 0 1 1 1v4.6h4.6a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1h-4.6v4.6a1 1 0 0 1-1 1H9.2a1 1 0 0 1-1-1v-4.6H3.6a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1h4.6V3.6a1 1 0 0 1 1-1Z"
        fill="currentColor"
      />
      <path d="M8.6 11.1h2.2l1.1-2.6 1.6 4.2 1-1.6h1.9" fill="none" stroke="#0f766e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Header({ lang, onLang, dark, onToggleTheme, source, fetchedAt }: HeaderProps) {
  return (
    <header className="sticky top-0 z-[1100] border-b border-teal-100/80 bg-white/85 shadow-[0_6px_24px_-20px_rgba(15,118,110,0.55)] backdrop-blur-md dark:border-night-600 dark:bg-night-900/90">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-5">
        <div className="flex w-full min-w-0 items-center gap-2.5 sm:w-auto sm:flex-1">
          <span className="brand-tile relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-400 via-teal-500 to-teal-700 text-white shadow-green sm:h-10 sm:w-10">
            <MedicalCross />
            <span className="brand-ring" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-[14px] font-extrabold leading-tight tracking-tight text-ink-900 dark:text-slate-50 min-[380px]:text-[15px] sm:text-[19px]">
              <span aria-hidden="true" className="mr-1">🏥</span>{" "}
              香港醫管局・專科門診輪候實況通
            </h1>
            <p className="text-[10.5px] font-medium leading-snug text-slate-500 dark:text-slate-400 sm:text-[11.5px]">
              <span className="font-bold tracking-wide text-teal-700 dark:text-teal-300">ClinicPulse HK</span>
              <span className="hidden sm:inline"> · {t(lang, "subtitle")}</span>
            </p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <span
            data-testid="mode-badge"
            data-mode={source ?? "loading"}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
              source === "snapshot"
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                : "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300",
            )}
          >
            <span className={cn("relative flex h-2 w-2", source !== "snapshot" && "live-dot")}>
              <span className="h-2 w-2 rounded-full bg-current" />
            </span>
            <span className="hidden min-[360px]:inline">
              {source === "snapshot" ? t(lang, "snapshot") : t(lang, "live")}
            </span>
            {fetchedAt && (
              <span data-testid="fetched-at" className="hidden font-semibold tabular-nums opacity-70 md:inline">
                {t(lang, "updatedAt", { time: formatHktTime(fetchedAt) })}
              </span>
            )}
          </span>

          <div
            role="group"
            aria-label={t(lang, "switchLang")}
            className="inline-flex items-center rounded-full border border-slate-200 bg-white p-0.5 shadow-chip dark:border-night-600 dark:bg-night-800"
          >
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                data-testid={`lang-${l.id}`}
                aria-pressed={lang === l.id}
                aria-label={l.full}
                title={l.full}
                onClick={() => onLang(l.id)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11.5px] font-bold transition-all duration-200 active:scale-95",
                  lang === l.id
                    ? "bg-teal-600 text-white shadow-green"
                    : "text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:text-slate-300 dark:hover:bg-night-700 dark:hover:text-teal-200",
                )}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="theme-toggle"
            onClick={onToggleTheme}
            aria-label={t(lang, "switchTheme")}
            aria-pressed={dark}
            title={t(lang, "switchTheme")}
            className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-chip transition-all duration-200 hover:border-teal-300 hover:text-teal-700 active:scale-90 dark:border-night-600 dark:bg-night-800 dark:text-amber-300 dark:hover:border-teal-500/50"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
