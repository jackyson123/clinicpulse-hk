import type { ClusterId, LocaleText } from "./types";

export interface ClusterMeta {
  id: ClusterId;
  /** Short code used in charts and official text (e.g. HKEC). */
  code: string;
  name: LocaleText;
  /** Distinct map marker / legend colour. */
  color: string;
  /** Head office / coverage hint (traditional Chinese). */
  heart: LocaleText;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "hkec",
    code: "HKEC",
    name: { tc: "港島東", sc: "港岛东", en: "HK East" },
    color: "#0d9488",
    heart: { tc: "東區醫院・律敦治", sc: "东区医院・律敦治", en: "PYNEH · Ruttonjee" },
  },
  {
    id: "hkwc",
    code: "HKWC",
    name: { tc: "港島西", sc: "港岛西", en: "HK West" },
    color: "#0ea5e9",
    heart: { tc: "瑪麗醫院・東華", sc: "玛丽医院・东华", en: "Queen Mary · Tung Wah" },
  },
  {
    id: "kcc",
    code: "KCC",
    name: { tc: "九龍中", sc: "九龙中", en: "Kowloon Central" },
    color: "#6366f1",
    heart: { tc: "伊利沙伯・廣華", sc: "伊利沙伯・广华", en: "QEH · Kwong Wah" },
  },
  {
    id: "kec",
    code: "KEC",
    name: { tc: "九龍東", sc: "九龙东", en: "Kowloon East" },
    color: "#f59e0b",
    heart: { tc: "聯合・將軍澳", sc: "联合・将军澳", en: "UCH · Tseung Kwan O" },
  },
  {
    id: "kwc",
    code: "KWC",
    name: { tc: "九龍西", sc: "九龙西", en: "Kowloon West" },
    color: "#ec4899",
    heart: { tc: "瑪嘉烈・明愛", sc: "玛嘉烈・明爱", en: "PMH · Caritas" },
  },
  {
    id: "ntec",
    code: "NTEC",
    name: { tc: "新界東", sc: "新界东", en: "NT East" },
    color: "#22c55e",
    heart: { tc: "威爾斯・北區", sc: "威尔斯・北区", en: "PWH · North District" },
  },
  {
    id: "ntwc",
    code: "NTWC",
    name: { tc: "新界西", sc: "新界西", en: "NT West" },
    color: "#8b5cf6",
    heart: { tc: "屯門・博愛", sc: "屯门・博爱", en: "TMH · Pok Oi" },
  },
];

export const CLUSTER_IDS: ClusterId[] = CLUSTERS.map((c) => c.id);

export const CLUSTER_BY_ID: Record<ClusterId, ClusterMeta> = Object.fromEntries(
  CLUSTERS.map((c) => [c.id, c]),
) as Record<ClusterId, ClusterMeta>;
