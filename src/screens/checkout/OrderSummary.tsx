import { Link } from "react-router";
import { PriceBreakdown } from "../../components/PriceBreakdown";
import { ProductArt } from "../../components/ProductArt";
import { formatINR } from "../../lib/money";
import type { BagView } from "../../store/selectors";
import s from "./Checkout.module.css";

export function OrderSummary({ view }: { view: BagView }) {
  const { lines, totals, coupon } = view;
  return (
    <section className={s.summary} aria-labelledby="sum-h" id="order-summary">
      <div className={s.sectionHead}>
        <h2 id="sum-h" className={s.summaryTitle}>
          Order summary
        </h2>
        <Link to="/bag" className="link-btn" style={{ fontSize: 14 }}>
          Edit bag
        </Link>
      </div>
      <ul className={s.sumItems}>
        {lines.map((l) => (
          <li key={`${l.product.id}-${l.variant.id}`}>
            <span className={s.sumThumb} style={{ "--tile": l.product.art.body } as React.CSSProperties} aria-hidden="true">
              <ProductArt product={l.product} />
            </span>
            <span className={s.sumName}>
              {l.product.name}
              <span className={s.sumMeta}>
                {l.variant.label} · Qty {l.line.qty}
              </span>
            </span>
            <span className="num">{formatINR(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      {coupon && !coupon.ok && (
        <p className={s.pausedCoupon} role="status">
          {coupon.coupon.code} isn't applied: {coupon.message.toLowerCase()}.
        </p>
      )}
      <PriceBreakdown totals={totals} couponCode={coupon?.ok ? coupon.coupon.code : null} />
    </section>
  );
}
