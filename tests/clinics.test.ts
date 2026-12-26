import { describe, expect, it } from "vitest";
import {
  CLINICS,
  clinicAddress,
  clinicCountsByCluster,
  clinicName,
  clinicsInCluster,
  filterClinics,
  mapsDirectionsUrl,
} from "@/lib/clinics";

describe("HA specialist outpatient clinic list (facility-sop.json)", () => {
  it("contains all 49 official clinics", () => {
    expect(CLINICS).toHaveLength(49);
    expect(new Set(CLINICS.map((c) => c.id)).size).toBe(49);
  });

  it("splits Hong Kong Island back into the legacy 7-cluster view", () => {
    expect(clinicCountsByCluster()).toEqual({
      hkec: 8,
      hkwc: 7,
      kcc: 10,
      kec: 4,
      kwc: 8,
      ntec: 7,
      ntwc: 5,
    });
  });

  it("has complete TC / SC / EN names and addresses", () => {
    for (const c of CLINICS) {
      for (const lang of ["tc", "sc", "en"] as const) {
        expect(c.name[lang].trim().length, `${c.id} name ${lang}`).toBeGreaterThan(0);
        expect(c.address[lang].trim().length, `${c.id} address ${lang}`).toBeGreaterThan(0);
      }
    }
  });

  it("has real HA coordinates inside Hong Kong", () => {
    for (const c of CLINICS) {
      expect(c.lat, c.id).toBeGreaterThan(22.15);
      expect(c.lat, c.id).toBeLessThan(22.57);
      expect(c.lng, c.id).toBeGreaterThan(113.83);
      expect(c.lng, c.id).toBeLessThan(114.45);
    }
  });

  it("has a verified phone number for every clinic", () => {
    for (const c of CLINICS) {
      expect(c.phone, c.id).toMatch(/^\d{4} \d{4}$/);
      expect(c.phoneSource, c.id).toBeTruthy();
    }
  });

  it("keeps well-known official figures for landmark clinics", () => {
    const qmh = CLINICS.find((c) => c.name.en === "Queen Mary Hospital")!;
    expect(qmh.cluster).toBe("hkwc");
    expect(qmh.phone).toBe("2255 3838");
    expect(qmh.address.tc).toContain("薄扶林道");

    const pyneh = CLINICS.find((c) => c.name.tc === "東區尤德夫人那打素醫院")!;
    expect(pyneh.cluster).toBe("hkec");
    expect(pyneh.phone).toBe("2595 6111");

    const eye = CLINICS.find((c) => c.name.tc === "香港眼科醫院")!;
    expect(eye.cluster).toBe("kcc");
    expect(eye.phone).toBe("2762 3007");
  });
});

describe("clinic filtering and helpers", () => {
  it("filters by cluster", () => {
    expect(clinicsInCluster("kec").map((c) => c.name.tc).sort()).toEqual(
      ["將軍澳醫院", "基督教聯合醫院", "容鳳書紀念中心", "靈實醫院"].sort(),
    );
    expect(clinicsInCluster(null)).toHaveLength(49);
  });

  it("searches names and addresses across languages", () => {
    const mary = filterClinics(CLINICS, { query: "Queen Mary" });
    expect(mary.map((c) => c.name.tc)).toEqual(["瑪麗醫院"]);

    const eyeSearch = filterClinics(CLINICS, { query: "眼科" });
    expect(eyeSearch.some((c) => c.name.tc === "香港眼科醫院")).toBe(true);
    expect(eyeSearch.some((c) => c.name.tc === "屯門眼科中心")).toBe(true);

    const chaiWan = filterClinics(CLINICS, { query: "柴灣" });
    expect(chaiWan.every((c) => `${c.address.tc} ${c.name.tc}`.includes("柴灣"))).toBe(true);
    expect(chaiWan.length).toBeGreaterThan(0);
  });

  it("supports multi-token search and cluster combination", () => {
    const result = filterClinics(CLINICS, { cluster: "hkec", query: "醫院 東" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((c) => c.cluster === "hkec")).toBe(true);

    expect(filterClinics(CLINICS, { query: "   " })).toHaveLength(49);
    expect(filterClinics(CLINICS, { query: "zzzz-no-such-clinic" })).toHaveLength(0);
  });

  it("builds tel-friendly localised strings and Google Maps directions", () => {
    const clinic = CLINICS[0];
    expect(clinicName(clinic, "en")).toBe(clinic.name.en);
    expect(clinicAddress(clinic, "sc")).toBe(clinic.address.sc);
    expect(mapsDirectionsUrl(clinic)).toBe(
      `https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}&travelmode=transit`,
    );
  });
});
