import { useMemo } from "react";
import { evaluateCoupon, findCoupon, type CouponResult } from "../lib/coupons";
import { computeTotals, resolveLines, type ResolvedLine, type Totals } from "../lib/pricing";
import { useBag } from "./bag";

export interface BagView {
  lines: ResolvedLine[];
  totals: Totals;
  /** The attached coupon's status for the current bag, or null if none. */
  coupon: CouponResult | null;
}

/** Everything a screen needs to show the bag, derived from one source. */
export function useBagView(): BagView {
  const rawLines = useBag((s) => s.lines);
  const code = useBag((s) => s.couponCode);
  return useMemo(() => {
    const lines = resolveLines(rawLines);
    const c = code ? findCoupon(code) : undefined;
    return {
      lines,
      totals: computeTotals(lines, c ?? null),
      coupon: c ? evaluateCoupon(c, lines) : null,
    };
  }, [rawLines, code]);
}

export const useBagCount = () => useBag((s) => s.lines.reduce((n, l) => n + l.qty, 0));
