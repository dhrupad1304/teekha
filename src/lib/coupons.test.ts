import { describe, expect, it } from "vitest";
import { COUPONS } from "../data/coupons";
import { bestCoupon, checkManualCode, discountFor, evaluateCoupon, findCoupon, splitCoupons } from "./coupons";
import { resolveLines } from "./pricing";

const NOW = new Date("2026-12-19T10:00:00+05:30");
const c = (code: string) => findCoupon(code)!;
const bag = (...items: Array<[string, string, number]>) =>
  resolveLines(items.map(([productId, variantId, qty]) => ({ id: productId + variantId, productId, variantId, qty })));

describe("discountFor", () => {
  it("applies flat amounts", () => {
    expect(discountFor(c("BURN200"), 1500)).toBe(200);
  });
  it("caps percentage discounts", () => {
    expect(discountFor(c("HEAT15"), 1000)).toBe(150);
    expect(discountFor(c("HEAT15"), 5000)).toBe(300); // 750 capped to 300
  });
  it("rounds percentage discounts down to whole rupees", () => {
    expect(discountFor(c("HEAT15"), 1333)).toBe(199); // 199.95
  });
  it("never discounts more than the base", () => {
    expect(discountFor(c("FIRSTDROP"), 60)).toBe(60);
  });
});

describe("evaluateCoupon", () => {
  it("explains how much more is needed", () => {
    const r = evaluateCoupon(c("HEAT15"), bag(["smoked-salt", "100", 2]), NOW); // ₹398
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.shortBy).toBe(601);
      expect(r.message).toBe("Add ₹601 more to unlock");
    }
  });

  it("unlocks at exactly the minimum", () => {
    // ₹499 Naga 100 ml meets FIRSTDROP's ₹499 minimum exactly
    expect(evaluateCoupon(c("FIRSTDROP"), bag(["naga-garlic", "100", 1]), NOW).ok).toBe(true);
  });

  it("treats the expiry date as valid through the end of that day in IST", () => {
    const lastDay = new Date("2027-03-31T23:59:00+05:30");
    const dayAfter = new Date("2027-04-01T00:00:01+05:30");
    const lines = bag(["chilli-crisp", "400", 2]); // ₹1,398
    expect(evaluateCoupon(c("BURN200"), lines, lastDay).ok).toBe(true);
    expect(evaluateCoupon(c("BURN200"), lines, dayAfter).ok).toBe(false);
  });

  it("marks expired coupons", () => {
    const r = evaluateCoupon(c("DIWALI300"), bag(["chilli-crisp", "400", 3]), NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe("expired");
  });

  it("only counts the coupon's category toward a category coupon", () => {
    const sauceOnly = bag(["bhoot-reserve", "250", 2]);
    const r = evaluateCoupon(c("ACHAAR20"), sauceOnly, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toBe("Add ₹499 of achaar to unlock");

    const mixed = bag(["bhoot-reserve", "250", 1], ["bharwa-achaar", "500", 1]); // achaar ₹599
    const ok = evaluateCoupon(c("ACHAAR20"), mixed, NOW);
    expect(ok.ok && ok.discount).toBe(119); // 20% of 599, not of the whole bag
  });
});

describe("CRUNCH50 (snacks only)", () => {
  it("needs ₹299 of snacks; sauces don't count", () => {
    const r = evaluateCoupon(c("CRUNCH50"), bag(["bhoot-reserve", "250", 2], ["bhut-chips", "150", 1]), NOW); // snacks ₹199
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toBe("Add ₹100 more of snacks to unlock");
    const ok = evaluateCoupon(c("CRUNCH50"), bag(["bhut-chips", "150", 2]), NOW); // ₹398
    expect(ok.ok && ok.discount).toBe(50);
  });
});

describe("bestCoupon", () => {
  it("picks the biggest saving", () => {
    // ₹2,000 of items: HEAT15 → 300, BURN200 → 200, FIRSTDROP → 100
    const lines = bag(["naga-garlic", "100", 4]); // ₹1,996
    expect(bestCoupon(lines, NOW)).toMatchObject({ coupon: { code: "HEAT15" }, discount: 299 });
  });
  it("is null for an empty bag", () => {
    expect(bestCoupon([], NOW)).toBeNull();
  });
});

describe("splitCoupons", () => {
  it("puts every coupon in exactly one list", () => {
    const { available, unavailable } = splitCoupons(bag(["naga-garlic", "100", 2]), NOW);
    expect(available.length + unavailable.length).toBe(COUPONS.length);
    expect(unavailable.at(-1)?.reason).toBe("expired");
  });
});

describe("checkManualCode", () => {
  const lines = bag(["naga-garlic", "100", 2]); // ₹998
  it("rejects empty and malformed input", () => {
    expect(checkManualCode("  ", lines, null, NOW)).toEqual({ ok: false, error: "Enter a coupon code first." });
    expect(checkManualCode("HEAT-15", lines, null, NOW).ok).toBe(false);
  });
  it("is case-insensitive and trims", () => {
    expect(checkManualCode("  firstdrop ", lines, null, NOW).ok).toBe(true);
  });
  it("explains unknown, expired, below-minimum and duplicate codes", () => {
    const err = (code: string, applied: string | null = null) => {
      const r = checkManualCode(code, lines, applied, NOW);
      return r.ok ? "" : r.error;
    };
    expect(err("SPICY")).toMatch(/couldn't find “SPICY”/);
    expect(err("DIWALI300")).toMatch(/expired on 10 Nov 2026/);
    expect(err("HEAT15")).toBe("Add ₹1 more to use HEAT15. It needs a minimum of ₹999.");
    expect(err("FIRSTDROP", "FIRSTDROP")).toMatch(/already applied/);
  });
});
