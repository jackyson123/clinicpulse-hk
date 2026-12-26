"use client";

import { ExternalLink, HeartPulse } from "lucide-react";
import { t } from "@/lib/i18n";
import type { Lang, WaitingFeed } from "@/lib/waiting/types";

interface FooterProps {
  lang: Lang;
  feed: WaitingFeed | null;
}

const LINKS = [
  {
    key: "footerSourceWaiting" as const,
    href: "https://www.ha.org.hk/opendata/sop/sop-waiting-time-tc.json",
    label: "sop-waiting-time-tc.json",
  },
  {
    key: "footerSourceFacility" as const,
    href: "https://www.ha.org.hk/opendata/facility-sop.json",
    label: "facility-sop.json",
  },
  {
    key: "footerSourceHotline" as const,
    href: "https://www.ha.org.hk/visitor/ha_hosp_inst_hotline.asp?Content_ID=622&Parent_ID=10115&Ver=HTML&lang=CHIB5",
    label: "ha_hosp_inst_hotline",
  },
  {
    key: "footerSourceGov" as const,
    href: "https://data.gov.hk/tc-data/dataset/hospital-hadata-sop-waiting-time",
    label: "data.gov.hk",
  },
];

export default function Footer({ lang, feed }: FooterProps) {
  return (
    <footer data-testid="footer" className="mt-5 rounded-3xl border border-teal-100/80 bg-white/80 p-4 shadow-card backdrop-blur-sm dark:border-night-600 dark:bg-night-900/70 sm:p-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="flex items-center gap-2 text-[12.5px] font-extrabold uppercase tracking-wide text-ink-900 dark:text-slate-100">
            <HeartPulse className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            {t(lang, "footerSourceTitle")}
          </h2>
          <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {LINKS.map((link) => (
              <li key={link.key}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-start gap-1 text-[11.5px] font-semibold leading-snug text-teal-700 underline-offset-2 transition-colors hover:text-teal-900 hover:underline dark:text-teal-300 dark:hover:text-teal-100"
                >
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span>
                    {t(lang, link.key)}
                    <span className="ml-1 font-mono text-[10px] font-normal text-slate-400 dark:text-slate-500">{link.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {feed && (
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span data-testid="footer-period">
                {t(lang, "footerPeriod", { from: feed.reportFrom ?? "—", to: feed.reportTo ?? "—" })}
              </span>
              <span data-testid="footer-next-update">
                {t(lang, "footerNextUpdate", { date: feed.nextUpdate ?? "—" })}
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
            {t(lang, "footerDisclaimer")}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <a
              href="https://clinicpulse-hk.vercel.app"
              className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-green transition-transform active:scale-95"
            >
              {t(lang, "footerLive")} ↗
            </a>
            <a
              href="https://github.com/jackyson123/clinicpulse-hk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition-colors hover:border-teal-300 hover:text-teal-700 dark:border-night-600 dark:text-slate-300 dark:hover:border-teal-500/50 dark:hover:text-teal-300"
            >
              {t(lang, "footerRepo")} ↗
            </a>
          </div>
          <p className="mt-2.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
            {t(lang, "footerBuilt")} · © 2026 ClinicPulse HK
          </p>
        </div>
      </div>
    </footer>
  );
}
