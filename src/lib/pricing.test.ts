import { describe, expect, it } from "vitest";
import { findCoupon } from "./coupons";
import { formatINR, discountPercent } from "./money";
import { computeTotals, resolveLines, DELIVERY_FEE } from "./pricing";

const NOW = new Date("2026-12-19T10:00:00+05:30");
const coupon = (code: string) => findCoupon(code)!;

describe("formatINR", () => {
  it("uses Indian digit grouping", () => {
    expect(formatINR(1299)).toBe("₹1,299");
    expect(formatINR(12499)).toBe("₹12,499");
    expect(formatINR(124999)).toBe("₹1,24,999");
    expect(formatINR(0)).toBe("₹0");
  });
  it("rounds and signs", () => {
    expect(formatINR(49.6)).toBe("₹50");
    expect(formatINR(-200)).toBe("−₹200");
  });
});

describe("discountPercent", () => {
  it("rounds to the nearest whole percent and never goes negative", () => {
    expect(discountPercent(449, 599)).toBe(25);
    expect(discountPercent(279, 279)).toBe(0);
    expect(discountPercent(300, 200)).toBe(0);
  });
});

describe("computeTotals", () => {
  it("is all zeros for an empty bag (no delivery fee on nothing)", () => {
    const t = computeTotals([], null, NOW);
    expect(t).toMatchObject({ itemCount: 0, payable: 0, deliveryFee: 0, toFreeDelivery: 0 });
  });

  it("charges delivery under ₹999 and says how much more is needed", () => {
    // Smoked Chilli Salt 100 g: ₹199 (MRP ₹249)
    const lines = resolveLines([{ id: "smoked-salt", productId: "smoked-salt", variantId: "100", qty: 2 }]);
    const t = computeTotals(lines, null, NOW);
    expect(t.subtotal).toBe(398);
    expect(t.totalMrp).toBe(498);
    expect(t.productDiscount).toBe(100);
    expect(t.deliveryFee).toBe(DELIVERY_FEE);
    expect(t.toFreeDelivery).toBe(999 - 398);
    expect(t.payable).toBe(398 + 49);
  });

  it("makes delivery free at exactly ₹999", () => {
    // 3 × ₹333 isn't in the catalogue, so: 649 (Bhoot 250) + 349 (Byadgi 200) = 998, +1 short
    const short = computeTotals(
      resolveLines([
        { id: "bhoot-reserve", productId: "bhoot-reserve", variantId: "250", qty: 1 },
        { id: "byadgi-oil", productId: "byadgi-oil", variantId: "200", qty: 1 },
      ]),
      null,
      NOW,
    );
    expect(short.subtotal).toBe(998);
    expect(short.toFreeDelivery).toBe(1);
    expect(short.deliveryFee).toBe(49);
  });

  it("keeps every line of the breakdown consistent", () => {
    const lines = resolveLines([
      { id: "naga-garlic", productId: "naga-garlic", variantId: "100", qty: 2 },
      { id: "chilli-crisp", productId: "chilli-crisp", variantId: "400", qty: 1 },
    ]);
    const t = computeTotals(lines, coupon("HEAT15"), NOW);
    expect(t.totalMrp - t.productDiscount).toBe(t.subtotal);
    expect(t.subtotal - t.couponDiscount + t.deliveryFee).toBe(t.payable);
    expect(t.savings).toBe(t.productDiscount + t.couponDiscount);
  });

  it("ignores lines whose product or variant no longer exists", () => {
    const lines = resolveLines([
      { id: "ghost", productId: "ghost", variantId: "x", qty: 1 },
      { id: "smoked-salt", productId: "smoked-salt", variantId: "nope", qty: 1 },
      { id: "smoked-salt", productId: "smoked-salt", variantId: "100", qty: 1 },
    ]);
    expect(lines).toHaveLength(1);
  });

  it("drops an invalid coupon's discount instead of trusting it", () => {
    const lines = resolveLines([{ id: "smoked-salt", productId: "smoked-salt", variantId: "100", qty: 1 }]);
    const t = computeTotals(lines, coupon("HEAT15"), NOW);
    expect(t.couponDiscount).toBe(0);
  });
});
