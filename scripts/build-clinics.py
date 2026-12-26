#!/usr/bin/env python3
"""Build src/lib/clinics/clinics.json from official Hospital Authority open data.

Sources (all fetched 2026-12-26 HKT):
  1. https://www.ha.org.hk/opendata/facility-sop.json
     Hospital Authority Specialist Outpatient Clinic List (name / address / cluster / lat / lng)
  2. https://www.ha.org.hk/visitor/ha_hosp_inst_hotline.asp?Content_ID=622&Parent_ID=10115&Ver=HTML&lang=CHIB5
     Hospital Authority "Hospital Hotlines" (hospital main line, TC)
  3. Hospital Authority Specialist Outpatient Clinic list (by specialty)
     https://www.ha.org.hk/visitor/ha_isf_result.asp?Lang=CHIB5&location=&service_code_id=460&service_type=SC
     + HAConnect family medicine clinics page (for the few clinics not in the hotline table).

Cluster note: HA merged Hong Kong East + Hong Kong West clusters into the Hong Kong
Island Cluster on 2026-04-01, so facility-sop.json lists 6 clusters. The waiting-time
dataset still uses the legacy 7 clusters. We split the Hong Kong Island facilities by
their legacy cluster membership so the map filter matches the waiting-time table.
"""
import json
import re
import html
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src" / "lib" / "clients" if False else ROOT / "src" / "lib" / "clinics"

LEGACY_HK_ISLAND_SPLIT = {
    # Hong Kong East Cluster (pre-2026-04-01)
    "舂磡角慈氏護養院": "hkec",
    "葛量洪醫院": "hkec",
    "東區尤德夫人那打素醫院": "hkec",
    "律敦治及鄧肇堅醫院": "hkec",
    "西灣河家庭醫學診所": "hkec",
    "長洲醫院": "hkec",
    "鄧肇堅醫院社區日間醫療中心": "hkec",
    "東華東院": "hkec",
    # Hong Kong West Cluster (pre-2026-04-01)
    "戴麟趾康復中心": "hkwc",
    "麥理浩復康院": "hkwc",
    "瑪麗醫院": "hkwc",
    "大口環根德公爵夫人兒童醫院": "hkwc",
    "贊育醫院": "hkwc",
    "東華三院馮堯敬醫院": "hkwc",
    "東華醫院": "hkwc",
}

CLUSTER_MAP = {
    "香港島醫院聯網": None,  # split by LEGACY_HK_ISLAND_SPLIT
    "九龍中醫院聯網": "kcc",
    "九龍東醫院聯網": "kec",
    "九龍西醫院聯網": "kwc",
    "新界東醫院聯網": "ntec",
    "新界西醫院聯網": "ntwc",
}

# Phones verified on official HA pages (not present in the hospital hotline table).
MANUAL_PHONES = {
    "戴麟趾康復中心": ("2517 8131", "HA SOP clinic list (Psychiatry)"),
    "律敦治及鄧肇堅醫院": ("2291 2000", "HA Hospital Hotlines (Ruttonjee / Tang Shiu Kin Hospitals)"),
    "西灣河家庭醫學診所": ("3620 3314", "HA HAConnect Family Medicine clinic list"),
    "鄧肇堅醫院社區日間醫療中心": ("2291 2000", "HA Hospital Hotlines (Tang Shiu Kin Hospital)"),
    "醫院管理局社區復康中心": ("2462 4228", "QEH healthcare-professionals page"),
    "油麻地賽馬會家庭醫學診所": ("2272 2400", "HA HAConnect Family Medicine clinic list"),
    "容鳳書紀念中心": ("2727 8260", "HA SOP clinic list (Psychiatry)"),
    "東九龍精神科中心": ("3960 2100", "HA SOP clinic list (Psychiatry)"),
    "葵涌老齡精神科門診部暨照顧者支援中心": ("2752 4212", "HA SOP clinic list (Psychiatry)"),
    "油麻地兒童及青少年精神健康服務": ("2384 9774", "HA psychiatric SOP clinic list"),
    "屯門眼科中心": ("2478 5122", "HA SOP clinic list (Ophthalmology)"),
}


def parse_hotlines(path: Path) -> dict:
    s = path.read_text(encoding="utf-8", errors="replace")
    hot = {}
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S | re.I):
        cells = [
            html.unescape(re.sub(r"<[^>]+>", "", c)).strip()
            for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", row, re.S | re.I)
        ]
        if len(cells) >= 4 and re.search(r"\d{4}\s*\d{4}", cells[2]):
            hot[cells[0]] = cells[2].split("/")[0].strip()
    # The merged Ruttonjee & Tang Shiu Kin entry maps to the same switchboard.
    hot.setdefault("律敦治及鄧肇堅醫院", hot.get("律敦治醫院") or hot.get("鄧肇堅醫院"))
    return hot


def slugify(en: str) -> str:
    s = en.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60]


def main() -> None:
    official = json.loads((SRC / "facility-sop.official.json").read_text(encoding="utf-8"))
    hotlines = parse_hotlines(SRC / "hotlines.official.html")
    out = []
    seen = set()
    for row in official:
        name_tc = row["institution_tc"].strip()
        cluster_tc = row["cluster_tc"].strip()
        if cluster_tc in CLUSTER_MAP:
            cluster = CLUSTER_MAP[cluster_tc] or LEGACY_HK_ISLAND_SPLIT[name_tc]
        else:
            raise SystemExit(f"Unknown cluster {cluster_tc} for {name_tc}")
        if name_tc in hotlines:
            phone, phone_src = hotlines[name_tc], "HA Hospital Hotlines"
        elif name_tc in MANUAL_PHONES:
            phone, phone_src = MANUAL_PHONES[name_tc]
        else:
            phone, phone_src = None, None
        cid = slugify(row["institution_eng"])
        base = cid
        i = 2
        while cid in seen:
            cid = f"{base}-{i}"
            i += 1
        seen.add(cid)
        out.append(
            {
                "id": cid,
                "cluster": cluster,
                "legacyClusterTc": cluster_tc,
                "name": {"tc": name_tc, "sc": row["institution_sc"].strip(), "en": row["institution_eng"].strip()},
                "address": {
                    "tc": row["address_tc"].strip(),
                    "sc": row["address_sc"].strip(),
                    "en": row["address_eng"].strip(),
                },
                "lat": round(float(row["latitude"]), 6),
                "lng": round(float(row["longitude"]), 6),
                "phone": phone,
                "phoneSource": phone_src,
            }
        )
    out.sort(key=lambda c: (c["cluster"], c["name"]["tc"]))
    missing = [c["name"]["tc"] for c in out if not c["phone"]]
    if missing:
        raise SystemExit("Missing phone: " + ", ".join(missing))
    dest = SRC / "clinics.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    from collections import Counter

    print("wrote", dest, len(out), "clinics", dict(Counter(c["cluster"] for c in out)))


if __name__ == "__main__":
    main()
