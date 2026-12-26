import type { LocaleText, SpecialtyId } from "./types";

export interface SpecialtyMeta {
  id: SpecialtyId;
  icon: string;
  name: LocaleText;
  /** English official label from the HA dataset. */
  officialEn: string;
  /** Short English label shown beside the Chinese name on wide screens. */
  shortEn: string;
}

export const SPECIALTIES: SpecialtyMeta[] = [
  { id: "medicine", icon: "🫀", name: { tc: "內科", sc: "内科", en: "Medicine" }, officialEn: "Medicine", shortEn: "Medicine" },
  { id: "surgery", icon: "🩹", name: { tc: "外科", sc: "外科", en: "Surgery" }, officialEn: "Surgery", shortEn: "Surgery" },
  {
    id: "ortho",
    icon: "🦴",
    name: { tc: "骨科", sc: "骨科", en: "Orthopaedics" },
    officialEn: "Orthopaedics & Traumatology",
    shortEn: "Orthopaedics",
  },
  { id: "eye", icon: "👁️", name: { tc: "眼科", sc: "眼科", en: "Eye" }, officialEn: "Eye", shortEn: "Ophthalmology" },
  { id: "ent", icon: "👂", name: { tc: "耳鼻喉科", sc: "耳鼻喉科", en: "ENT" }, officialEn: "Ear, Nose, Throat", shortEn: "ENT" },
  { id: "gynae", icon: "🌸", name: { tc: "婦科", sc: "妇科", en: "Gynaecology" }, officialEn: "Gynaecology", shortEn: "Gynaecology" },
  { id: "paeds", icon: "🧒", name: { tc: "兒科", sc: "儿科", en: "Paediatrics" }, officialEn: "Paediatrics", shortEn: "Paediatrics" },
  { id: "psych", icon: "🧠", name: { tc: "精神科", sc: "精神科", en: "Psychiatry" }, officialEn: "Psychiatry", shortEn: "Psychiatry" },
];

export const SPECIALTY_IDS: SpecialtyId[] = SPECIALTIES.map((s) => s.id);

export const SPECIALTY_BY_ID: Record<SpecialtyId, SpecialtyMeta> = Object.fromEntries(
  SPECIALTIES.map((s) => [s.id, s]),
) as Record<SpecialtyId, SpecialtyMeta>;
