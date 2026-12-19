/**
 * Domain types. All money is stored as whole rupees (integers):
 * the catalogue never needs paise, and integers make every total exact.
 */

export type Category = "sauce" | "oil" | "achaar" | "rub" | "snack";

export interface Variant {
  id: string;
  label: string; // "150 ml", "250 g"
  price: number; // selling price, ₹
  mrp: number; // max retail price, ₹
  inStock: boolean;
}

export type Vessel = "bottle" | "jar" | "tin" | "pouch" | "packet";

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: Category;
  heat: 1 | 2 | 3 | 4 | 5;
  scoville: number;
  description: string;
  notes: string[]; // tasting notes / key ingredients
  variants: Variant[];
  art: { vessel: Vessel; body: string; label: string; ink: string; cap: string };
  tags: string[];
  createdRank: number; // for "New" sort / relevance
}

export interface BagLine {
  /** Stable id for the line, kept when its size changes (keeps React keys and focus stable). */
  id: string;
  productId: string;
  variantId: string;
  qty: number;
}

export type CouponKind =
  | { type: "flat"; amount: number }
  | { type: "percent"; percent: number; maxDiscount: number };

export interface Coupon {
  code: string;
  title: string;
  description: string;
  kind: CouponKind;
  minOrder: number;
  expiresOn: string; // ISO date (end of day, IST)
  /** When set, the coupon only counts items from this category. */
  category?: Category;
  terms: string[];
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  tag: "Home" | "Work" | "Other";
}

export type PaymentMethod =
  | { kind: "upi"; app?: string; vpa?: string }
  | { kind: "card"; brand: CardBrand; last4: string; saved: boolean }
  | { kind: "netbanking"; bank: string }
  | { kind: "cod" };

export type CardBrand = "visa" | "mastercard" | "rupay" | "unknown";

export interface PlacedOrder {
  id: string;
  placedAt: string; // ISO timestamp
  lines: Array<{
    productId: string;
    name: string;
    brand: string;
    variantLabel: string;
    qty: number;
    unitPrice: number;
  }>;
  totals: import("./lib/pricing").Totals;
  couponCode: string | null;
  method: PaymentMethod;
  address: Address;
  deliverBy: string; // ISO date
  slotLabel: string;
}
