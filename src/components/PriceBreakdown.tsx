import { formatINR } from "../lib/money";
import type { Totals } from "../lib/pricing";
import s from "./PriceBreakdown.module.css";

interface Props {
  totals: Totals;
  couponCode?: string | null;
  /** Show the "you're saving" ribbon. */
  showSavings?: boolean;
  totalLabel?: string;
}

/** The receipt-style breakdown. Every row comes from computeTotals(). */
export function PriceBreakdown({ totals: t, couponCode, showSavings = true, totalLabel = "Amount payable" }: Props) {
  return (
    <div className={s.wrap}>
      <dl className={s.list}>
        <div className={s.row}>
          <dt>
            Total MRP <span className={s.dim}>({t.itemCount} {t.itemCount === 1 ? "item" : "items"})</span>
          </dt>
          <dd className="num">{formatINR(t.totalMrp)}</dd>
        </div>
        <div className={s.row}>
          <dt>Discount on MRP</dt>
          <dd className={`num ${s.good}`}>{t.productDiscount > 0 ? `− ${formatINR(t.productDiscount)}` : formatINR(0)}</dd>
        </div>
        <div className={s.row}>
          <dt>
            Coupon discount
            {couponCode && t.couponDiscount > 0 && <span className={`${s.code} mono`}>{couponCode}</span>}
          </dt>
          <dd className={`num ${t.couponDiscount > 0 ? s.good : ""}`}>
            {t.couponDiscount > 0 ? `− ${formatINR(t.couponDiscount)}` : formatINR(0)}
          </dd>
        </div>
        <div className={s.row}>
          <dt>Delivery fee</dt>
          <dd className="num">
            {t.deliveryFee === 0 && t.itemCount > 0 ? (
              <>
                <s className={s.dim}>{formatINR(49)}</s> <span className={s.good}>Free</span>
              </>
            ) : (
              formatINR(t.deliveryFee)
            )}
          </dd>
        </div>
        <div className={`${s.row} ${s.total}`}>
          <dt>{totalLabel}</dt>
          <dd className="num">{formatINR(t.payable)}</dd>
        </div>
      </dl>
      {showSavings && t.savings > 0 && (
        <p className={s.savings}>
          <span aria-hidden="true">🌶&nbsp;</span>You're saving <strong className="num">{formatINR(t.savings)}</strong> on this order
        </p>
      )}
    </div>
  );
}
