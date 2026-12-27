import { SPECIALTY_IDS } from "./specialties";
import type { SpecialtyId } from "./types";

/** localStorage key for 「我關注嘅專科」 — stored only in the visitor's browser. */
export const FAVOURITES_STORAGE_KEY = "clinicpulse-hk:favourite-specialties:v1";

/** Parse a stored favourites value, dropping unknown/duplicate specialty ids. */
export function parseFavourites(raw: string | null | undefined): SpecialtyId[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set<string>(SPECIALTY_IDS);
    const seen = new Set<SpecialtyId>();
    for (const item of parsed) {
      if (typeof item === "string" && valid.has(item)) seen.add(item as SpecialtyId);
    }
    // Keep the official specialty order regardless of tap order.
    return SPECIALTY_IDS.filter((id) => seen.has(id));
  } catch {
    return [];
  }
}

export function toggleFavourite(list: SpecialtyId[], id: SpecialtyId): SpecialtyId[] {
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  return SPECIALTY_IDS.filter((x) => next.includes(x));
}
