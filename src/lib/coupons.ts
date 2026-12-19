import { COUPONS } from "../data/coupons";
import { CATEGORY_LABEL } from "../data/products";
import type { Coupon } from "../types";
import { endOfDayIST, formatDate } from "./dates";
import { formatINR } from "./money";
import type { ResolvedLine } from "./pricing";

export type CouponResult =
  | { ok: true; coupon: Coupon; discount: number }
  | { ok: false; coupon: Coupon; reason: "expired" | "below-min"; message: string; shortBy?: number };

export function findCoupon(code: string): Coupon | undefined {
  const c = code.trim().toUpperCase();
  return COUPONS.find((x) => x.code === c);
}

/** The amount the coupon's minimum is measured against. */
export function eligibleAmount(coupon: Coupon, lines: ResolvedLine[]): number {
  return lines
    .filter((l) => !coupon.category || l.product.category === coupon.category)
    .reduce((s, l) => s + l.lineTotal, 0);
}

export function discountFor(coupon: Coupon, base: number): number {
  const k = coupon.kind;
  const raw = k.type === "flat" ? k.amount : Math.min(Math.floor((base * k.percent) / 100), k.maxDiscount);
  // A coupon can never take more off than the items it applies to.
  return Math.max(0, Math.min(raw, base));
}

export function isExpired(coupon: Coupon, now = new Date()): boolean {
  return now.getTime() > endOfDayIST(coupon.expiresOn).getTime();
}

export function evaluateCoupon(coupon: Coupon, lines: ResolvedLine[], now = new Date()): CouponResult {
  if (isExpired(coupon, now)) {
    return { ok: false, coupon, reason: "expired", message: `Expired on ${formatDate(endOfDayIST(coupon.expiresOn))}` };
  }
  const base = eligibleAmount(coupon, lines);
  if (base < coupon.minOrder) {
    const shortBy = coupon.minOrder - base;
    const scope = coupon.category ? ` of ${CATEGORY_LABEL[coupon.category].toLowerCase()}` : "";
    const message =
      coupon.category && base === 0
        ? `Add ${formatINR(coupon.minOrder)}${scope} to unlock`
        : `Add ${formatINR(shortBy)} more${scope} to unlock`;
    return { ok: false, coupon, reason: "below-min", message, shortBy };
  }
  return { ok: true, coupon, discount: discountFor(coupon, base) };
}

/** Highest saving wins; on a tie, the one with the lower minimum. */
export function bestCoupon(lines: ResolvedLine[], now = new Date()): { coupon: Coupon; discount: number } | null {
  let best: { coupon: Coupon; discount: number } | null = null;
  for (const c of COUPONS) {
    const r = evaluateCoupon(c, lines, now);
    if (!r.ok || r.discount <= 0) continue;
    if (!best || r.discount > best.discount || (r.discount === best.discount && c.minOrder < best.coupon.minOrder)) {
      best = { coupon: c, discount: r.discount };
    }
  }
  return best;
}

export function splitCoupons(lines: ResolvedLine[], now = new Date()) {
  const available: Array<Extract<CouponResult, { ok: true }>> = [];
  const unavailable: Array<Extract<CouponResult, { ok: false }>> = [];
  for (const c of COUPONS) {
    const r = evaluateCoupon(c, lines, now);
    if (r.ok) available.push(r);
    else unavailable.push(r);
  }
  available.sort((a, b) => b.discount - a.discount);
  // Closest-to-unlocking first; expired ones last.
  unavailable.sort((a, b) => {
    if (a.reason !== b.reason) return a.reason === "expired" ? 1 : -1;
    return (a.shortBy ?? 0) - (b.shortBy ?? 0);
  });
  return { available, unavailable };
}

export type CodeCheck = { ok: true; coupon: Coupon; discount: number } | { ok: false; error: string };

/** Validates a code typed by hand and returns copy a shopper can act on. */
export function checkManualCode(
  input: string,
  lines: ResolvedLine[],
  appliedCode: string | null,
  now = new Date(),
): CodeCheck {
  const code = input.trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a coupon code first." };
  if (!/^[A-Z0-9]+$/.test(code)) {
    return { ok: false, error: "Coupon codes only use letters and numbers. Check for spaces or symbols." };
  }
  if (lines.length === 0) return { ok: false, error: "Your bag is empty. Add something before applying a coupon." };
  const coupon = findCoupon(code);
  if (!coupon) return { ok: false, error: `We couldn't find “${code}”. Check the spelling, or pick a coupon below.` };
  if (appliedCode === coupon.code) return { ok: false, error: `${coupon.code} is already applied to your bag.` };
  const r = evaluateCoupon(coupon, lines, now);
  if (!r.ok) {
    if (r.reason === "expired") return { ok: false, error: `${coupon.code} expired on ${formatDate(endOfDayIST(coupon.expiresOn))}.` };
    const scope = coupon.category ? ` of ${CATEGORY_LABEL[coupon.category].toLowerCase()}` : "";
    return {
      ok: false,
      error: `Add ${formatINR(r.shortBy ?? 0)} more${scope} to use ${coupon.code}. It needs a minimum of ${formatINR(coupon.minOrder)}.`,
    };
  }
  return { ok: true, coupon, discount: r.discount };
}
