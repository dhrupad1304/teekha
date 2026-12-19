import type { BagLine, Coupon, Product, Variant } from "../types";
import { getProduct, getVariant } from "./catalog";
import { evaluateCoupon } from "./coupons";

export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;

export interface ResolvedLine {
  line: BagLine;
  product: Product;
  variant: Variant;
  lineTotal: number; // price × qty
  lineMrp: number; // mrp × qty
}

export interface Totals {
  itemCount: number;
  totalMrp: number;
  productDiscount: number; // MRP − selling price, summed
  subtotal: number; // what the items cost after product discounts
  couponDiscount: number;
  deliveryFee: number;
  payable: number;
  /** ₹ still needed for free delivery; 0 once it's unlocked. */
  toFreeDelivery: number;
  /** Everything the shopper saves vs. MRP: product discounts + coupon. */
  savings: number;
}

/** Drop lines whose product or variant no longer exists (e.g. stale storage). */
export function resolveLines(lines: BagLine[]): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const line of lines) {
    const product = getProduct(line.productId);
    const variant = product && getVariant(product, line.variantId);
    if (!product || !variant || line.qty < 1) continue;
    out.push({
      line,
      product,
      variant,
      lineTotal: variant.price * line.qty,
      lineMrp: variant.mrp * line.qty,
    });
  }
  return out;
}

/**
 * The one place totals are computed. Every screen calls this with the same
 * inputs, so the bag, coupon page, checkout and receipt can never disagree.
 *
 * Decision: free delivery is judged on the item subtotal *before* the coupon,
 * so applying a coupon can never suddenly add a delivery fee.
 */
export function computeTotals(lines: ResolvedLine[], coupon: Coupon | null, now = new Date()): Totals {
  const itemCount = lines.reduce((n, l) => n + l.line.qty, 0);
  const totalMrp = lines.reduce((s, l) => s + l.lineMrp, 0);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const productDiscount = totalMrp - subtotal;

  const result = coupon ? evaluateCoupon(coupon, lines, now) : null;
  const couponDiscount = result?.ok ? result.discount : 0;

  const empty = itemCount === 0;
  const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = empty || freeDelivery ? 0 : DELIVERY_FEE;
  const toFreeDelivery = empty || freeDelivery ? 0 : FREE_DELIVERY_THRESHOLD - subtotal;

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    payable: subtotal - couponDiscount + deliveryFee,
    toFreeDelivery,
    savings: productDiscount + couponDiscount,
  };
}
