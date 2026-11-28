import { describe, expect, it } from "vitest";
import { calculatePrice, DEFAULT_PROVINCE, PROVINCES, round2, taxInfo } from "@/lib/taxes";
import { cad, formatTime, isoDay } from "@/lib/format";
import { dbText, t, tri } from "@/lib/i18n";

describe("lib/taxes", () => {
  it("computes Ontario 13% HST ($120 + $15.60 = $135.60)", () => {
    const res = calculatePrice(120, { province: "ON" });
    expect(res.basePrice).toBe(120);
    expect(res.taxRate).toBe(0.13);
    expect(res.taxAmount).toBe(15.6);
    expect(res.tipAmount).toBe(0);
    expect(res.total).toBe(135.6);
    expect(res.taxLabel).toBe("HST 13%");
  });

  it("computes Quebec GST+QST (14.975%) with 15% tip", () => {
    const res = calculatePrice(100, { province: "QC", tipPercent: 0.15 });
    expect(res.taxRate).toBe(0.14975);
    expect(res.taxAmount).toBe(14.98);
    expect(res.tipAmount).toBe(15);
    expect(res.total).toBe(129.98);
    expect(res.taxLabel).toBe("GST 5% + QST 9.975%");
  });

  it("computes Alberta 5% GST", () => {
    const res = calculatePrice(200, { province: "AB" });
    expect(res.taxRate).toBe(0.05);
    expect(res.taxAmount).toBe(10);
    expect(res.total).toBe(210);
    expect(res.taxLabel).toBe("GST 5%");
  });

  it("falls back to DEFAULT_PROVINCE (ON) for unknown province codes", () => {
    expect(taxInfo("XX")).toEqual(PROVINCES[DEFAULT_PROVINCE]);
    const res = calculatePrice(100, { province: "UNKNOWN" });
    expect(res.taxRate).toBe(0.13);
    expect(res.total).toBe(113);
  });

  it("rounds to 2 decimal places", () => {
    expect(round2(10.005)).toBe(10.01);
    expect(round2(14.975)).toBe(14.98);
  });
});

describe("lib/format", () => {
  it("formats CAD currency", () => {
    expect(cad(120)).toBe("$120.00");
    expect(cad(135.6)).toBe("$135.60");
  });

  it("formats 24-hour time", () => {
    const dt = new Date(2026, 10, 28, 14, 30, 0);
    expect(formatTime(dt)).toBe("14:30");
  });

  it("formats ISO day string", () => {
    const dt = new Date(2026, 0, 5, 9, 0, 0);
    expect(isoDay(dt)).toBe("2026-01-05");
  });
});

describe("lib/i18n", () => {
  it("translates static keys for en, fr, and uk", () => {
    expect(t("en", "nav.treatments")).toBe("Treatments");
    expect(t("fr", "nav.treatments")).toBe("Soins");
    expect(t("uk", "nav.treatments")).toBe("Процедури");
  });

  it("falls back to English or key name when missing", () => {
    expect(t("fr", "non.existent.key")).toBe("non.existent.key");
  });

  it("selects localized DB text with tri() and falls back to EN", () => {
    expect(tri("Nordic Sauna", "Sauna nordique", "Фінська сауна", "en")).toBe("Nordic Sauna");
    expect(tri("Nordic Sauna", "Sauna nordique", "Фінська сауна", "fr")).toBe("Sauna nordique");
    expect(tri("Nordic Sauna", "Sauna nordique", "Фінська сауна", "uk")).toBe("Фінська сауна");
    expect(tri("Nordic Sauna", "", "", "fr")).toBe("Nordic Sauna");
    expect(tri("Nordic Sauna", "", "", "uk")).toBe("Nordic Sauna");
  });

  it("tags missing French DB translation in dbText()", () => {
    expect(dbText(null, "Cedar Tub", "fr")).toBe("Cedar Tub [EN]");
    expect(dbText("Bain de cèdre", "Cedar Tub", "fr")).toBe("Bain de cèdre");
  });
});
