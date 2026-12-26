import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://clinicpulse-hk.vercel.app"),
  title: "🏥 香港醫管局・專科門診輪候實況通｜ClinicPulse HK",
  description:
    "醫院管理局專科門診新症輪候時間實況：8 大專科 × 7 大醫院聯網的緊急、半緊急、穩定新症中位數與第 90 百分位輪候週數，跨聯網省時計算機、49 間專科門診診所互動地圖、轉介信準備清單。資料來自醫管局開放數據，每 15 分鐘更新。",
  applicationName: "ClinicPulse HK",
  authors: [{ name: "Jacky", url: "https://jackyson.great-site.net/" }],
  keywords: [
    "香港醫管局",
    "專科門診",
    "專科門診輪候時間",
    "新症輪候",
    "醫院聯網",
    "專科門診診所",
    "HA Go",
    "預約通",
    "穩定新症",
    "半緊急新症",
    "緊急新症",
    "Hospital Authority",
    "SOP waiting time",
    "specialist outpatient",
    "ClinicPulse HK",
    "香港醫療",
    "開放數據",
  ],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "🏥 香港醫管局・專科門診輪候實況通｜ClinicPulse HK",
    description:
      "8 大專科 × 7 大聯網專科門診新症輪候時間：即時比較中位數與第 90 百分位、跨聯網省時計算機、專科診所地圖與轉介信清單。",
    type: "website",
    locale: "zh_HK",
    siteName: "ClinicPulse HK",
  },
  twitter: {
    card: "summary_large_image",
    title: "🏥 香港醫管局・專科門診輪候實況通｜ClinicPulse HK",
    description: "香港專科門診新症輪候時間比較：8 大專科 × 7 大聯網、跨聯網省時計算機、診所地圖。",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f1f7f6",
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `try{var t=localStorage.getItem('clinicpulse-hk:theme');if(t==='dark'||(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark');}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-HK" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
