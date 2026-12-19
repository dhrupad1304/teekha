import type { Coupon } from "../types";

/**
 * Coupon rules live here as data; `lib/coupons.ts` decides what they mean
 * for a given bag. Expiry dates are inclusive (valid through that day, IST).
 */
export const COUPONS: Coupon[] = [
  {
    code: "FIRSTDROP",
    title: "₹100 off your first bottle",
    description: "A small thank-you for trying us.",
    kind: { type: "flat", amount: 100 },
    minOrder: 499,
    expiresOn: "2027-06-30",
    terms: [
      "Flat ₹100 off on orders of ₹499 or more.",
      "Calculated on item prices after product discounts.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "BURN200",
    title: "Flat ₹200 off",
    description: "For when you're stocking the whole shelf.",
    kind: { type: "flat", amount: 200 },
    minOrder: 1299,
    expiresOn: "2027-03-31",
    terms: [
      "Flat ₹200 off on orders of ₹1,299 or more.",
      "Calculated on item prices after product discounts.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "HEAT15",
    title: "15% off, up to ₹300",
    description: "Turn it up. Save more as your bag grows.",
    kind: { type: "percent", percent: 15, maxDiscount: 300 },
    minOrder: 999,
    expiresOn: "2027-04-15",
    terms: [
      "15% off on orders of ₹999 or more.",
      "Maximum discount ₹300 per order.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "SCOVILLE25",
    title: "25% off, up to ₹750",
    description: "Our biggest deal, for serious chilliheads.",
    kind: { type: "percent", percent: 25, maxDiscount: 750 },
    minOrder: 2999,
    expiresOn: "2027-02-28",
    terms: [
      "25% off on orders of ₹2,999 or more.",
      "Maximum discount ₹750 per order.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "ACHAAR20",
    title: "20% off achaar, up to ₹150",
    description: "Nani-approved. Only on pickles.",
    kind: { type: "percent", percent: 20, maxDiscount: 150 },
    minOrder: 499,
    category: "achaar",
    expiresOn: "2027-05-31",
    terms: [
      "20% off the achaar in your bag, up to ₹150.",
      "Needs ₹499 or more of achaar in the bag; other items don't count.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "CRUNCH50",
    title: "₹50 off snacks",
    description: "Stock the snack drawer. Only on snacks.",
    kind: { type: "flat", amount: 50 },
    minOrder: 299,
    category: "snack",
    expiresOn: "2027-06-30",
    terms: [
      "Flat ₹50 off when you have ₹299 or more of snacks in your bag.",
      "Only snacks count toward the minimum.",
      "Cannot be combined with other coupons.",
    ],
  },
  {
    code: "DIWALI300",
    title: "Flat ₹300 off",
    description: "Festive offer. It was a good run.",
    kind: { type: "flat", amount: 300 },
    minOrder: 1499,
    expiresOn: "2026-11-10",
    terms: [
      "Flat ₹300 off on orders of ₹1,499 or more.",
      "Valid till 10 Nov 2026.",
    ],
  },
];
