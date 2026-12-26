import type { ClusterId, Lang, LocaleText } from "@/lib/waiting/types";
import clinicsJson from "./clinics.json";

export interface Clinic {
  id: string;
  cluster: ClusterId;
  /** Cluster label in the official facility list (Hong Kong Island is merged there since 2026-04-01). */
  legacyClusterTc: string;
  name: LocaleText;
  address: LocaleText;
  lat: number;
  lng: number;
  phone: string | null;
  phoneSource: string | null;
}

export const CLINICS: Clinic[] = clinicsJson as Clinic[];

export function clinicName(clinic: Clinic, lang: Lang): string {
  return clinic.name[lang];
}

export function clinicAddress(clinic: Clinic, lang: Lang): string {
  return clinic.address[lang];
}

export function clinicCountsByCluster(clinics: Clinic[] = CLINICS): Record<ClusterId, number> {
  const counts = {
    hkec: 0,
    hkwc: 0,
    kcc: 0,
    kec: 0,
    kwc: 0,
    ntec: 0,
    ntwc: 0,
  } as Record<ClusterId, number>;
  for (const c of clinics) counts[c.cluster] += 1;
  return counts;
}

export function clinicsInCluster(cluster: ClusterId | null, clinics: Clinic[] = CLINICS): Clinic[] {
  return cluster ? clinics.filter((c) => c.cluster === cluster) : clinics;
}

/** Case-insensitive substring search across all 3 languages' names and addresses. */
export function filterClinics(
  clinics: Clinic[],
  opts: { cluster?: ClusterId | null; query?: string } = {},
): Clinic[] {
  const cluster = opts.cluster ?? null;
  const q = (opts.query ?? "").trim().toLowerCase();
  return clinics.filter((c) => {
    if (cluster && c.cluster !== cluster) return false;
    if (!q) return true;
    const hay = [c.name.tc, c.name.sc, c.name.en, c.address.tc, c.address.sc, c.address.en]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((token) => hay.includes(token));
  });
}

export function mapsDirectionsUrl(clinic: Clinic): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}&travelmode=transit`;
}
