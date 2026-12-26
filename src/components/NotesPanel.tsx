"use client";

import { BookOpenCheck, Smartphone } from "lucide-react";
import { t, type StringKey } from "@/lib/i18n";
import type { Lang } from "@/lib/waiting/types";

const NOTES: { title: StringKey; body: StringKey; icon: string; tone: string }[] = [
  { title: "note1Title", body: "note1Body", icon: "📝", tone: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300" },
  { title: "note2Title", body: "note2Body", icon: "🚦", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  { title: "note3Title", body: "note3Body", icon: "🔀", tone: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" },
  { title: "note4Title", body: "note4Body", icon: "✉️", tone: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300" },
  { title: "note5Title", body: "note5Body", icon: "🚑", tone: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300" },
  { title: "note6Title", body: "note6Body", icon: "🗓️", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
];

export default function NotesPanel({ lang }: { lang: Lang }) {
  return (
    <section data-testid="notes-panel" className="cp-card flex min-w-0 flex-col p-3.5 sm:p-5">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            <BookOpenCheck className="h-4 w-4" />
          </span>
          {t(lang, "notesTitle")}
        </h2>
        <p className="mt-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
          {t(lang, "notesSubtitle")}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {NOTES.map((note, i) => (
          <article
            key={note.title}
            style={{ animationDelay: `${i * 40}ms` }}
            className="animate-riseIn rounded-2xl border border-slate-100 bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-card dark:border-night-700 dark:bg-night-850 dark:hover:border-teal-500/40"
          >
            <div className="flex items-center gap-2">
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[14px] ${note.tone}`}>
                {note.icon}
              </span>
              <h3 className="text-[13px] font-extrabold leading-tight text-ink-900 dark:text-slate-50">
                {t(lang, note.title)}
              </h3>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              {t(lang, note.body)}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-3 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50/80 to-white p-3 dark:border-teal-500/30 dark:from-teal-500/10 dark:to-night-850 sm:p-4">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-teal-600 text-white shadow-green">
            <Smartphone className="h-3.5 w-3.5" />
          </span>
          <h3 className="text-[13px] font-extrabold text-ink-900 dark:text-slate-50">{t(lang, "stepsTitle")}</h3>
        </div>
        <ol className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(["step1", "step2", "step3", "step4"] as const).map((key, i) => (
            <li key={key} className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-600 dark:text-slate-300">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-600/10 text-[10.5px] font-extrabold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
                {i + 1}
              </span>
              <span>{t(lang, key)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
