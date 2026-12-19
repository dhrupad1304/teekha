import { Link, useNavigate, useParams } from "react-router";
import { EmptyBottle, EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { PriceBreakdown } from "../components/PriceBreakdown";
import { ProductArt } from "../components/ProductArt";
import { getProduct } from "../lib/catalog";
import { formatDate, formatDateTime } from "../lib/dates";
import { formatINR } from "../lib/money";
import { describeMethod } from "../lib/payments";
import { downloadReceipt, receiptText } from "../lib/receipt";
import { useBag } from "../store/bag";
import { useCheckout } from "../store/checkout";
import { toast } from "../store/toast";
import s from "./SuccessScreen.module.css";

export function SuccessScreen() {
  const { orderId } = useParams();
  const order = useCheckout((st) => st.lastOrder);
  const navigate = useNavigate();

  if (!order || order.id !== orderId) {
    return (
      <div className="page">
        <EmptyState
          art={<EmptyBottle />}
          title="We can't find that order"
          body="It may have been placed on another device. Your latest order always shows up here right after you pay."
          action={<Link to="/" className="btn">Back to the shop</Link>}
        />
      </div>
    );
  }

  const cod = order.method.kind === "cod";

  const continueShopping = () => {
    useBag.getState().clear();
    navigate("/");
  };

  const share = async () => {
    const text = receiptText(order);
    try {
      if (navigator.share) await navigator.share({ title: `Teekha order ${order.id}`, text });
      else {
        await navigator.clipboard.writeText(text);
        toast("Receipt copied to clipboard");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("Couldn't share. Try downloading instead.", { tone: "error" });
    }
  };

  return (
    <div className={`page ${s.page}`}>
      <section className={s.hero} aria-labelledby="ok-title">
        <div className={s.burst} aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} style={{ "--a": `${(i * 360) / 14}deg`, "--d": `${70 + (i % 3) * 26}px` } as React.CSSProperties} />
          ))}
          <svg className={s.check} viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" />
            <path d="M24 41l11 11 21-23" />
          </svg>
        </div>
        <p className={s.stamp} aria-hidden="true">Order placed</p>
        <h1 id="ok-title" className={s.title}>
          {cod ? "Order confirmed." : "Payment successful."}
          <span> It's on its way to you.</span>
        </h1>
        <p className={s.lede}>
          {cod ? (
            <>Keep <strong className="num">{formatINR(order.totals.payable)}</strong> ready for when it arrives.</>
          ) : (
            <>We've received <strong className="num">{formatINR(order.totals.payable)}</strong>. A confirmation would be on its way to your inbox, if this were real.</>
          )}
        </p>
      </section>

      <div className={s.grid}>
        <section className={s.card} aria-labelledby="facts-h">
          <h2 id="facts-h" className="visually-hidden">Order details</h2>
          <dl className={s.facts}>
            <div>
              <dt>Order ID</dt>
              <dd className="mono">
                {order.id}
                <button
                  type="button"
                  className={s.copy}
                  onClick={() => navigator.clipboard?.writeText(order.id).then(() => toast("Order ID copied"))}
                  aria-label="Copy order ID"
                >
                  <Icon name="copy" size={16} />
                </button>
              </dd>
            </div>
            <div>
              <dt>{cod ? "Amount to pay" : "Amount paid"}</dt>
              <dd className="num">{formatINR(order.totals.payable)}</dd>
            </div>
            <div>
              <dt>Payment method</dt>
              <dd>{describeMethod(order.method)}</dd>
            </div>
            <div>
              <dt>Date &amp; time</dt>
              <dd>{formatDateTime(order.placedAt)}</dd>
            </div>
          </dl>

          <div className={s.delivery}>
            <Icon name="truck" size={24} />
            <div>
              <p className={s.deliveryWhen}>
                Arriving {formatDate(order.deliverBy)}
              </p>
              <p className={s.deliveryWhere}>
                {order.slotLabel} · {order.address.name}, {order.address.city} {order.address.pincode}
              </p>
            </div>
          </div>

          <div className={s.actions}>
            <button type="button" className="btn btn--primary btn--block" onClick={continueShopping}>
              Continue shopping <Icon name="arrowRight" size={18} />
            </button>
            <div className={s.secondary}>
              <button type="button" className="btn btn--ghost" onClick={() => downloadReceipt(order)}>
                <Icon name="download" size={18} /> Receipt
              </button>
              <button type="button" className="btn btn--ghost" onClick={share}>
                <Icon name="share" size={18} /> Share
              </button>
            </div>
          </div>
        </section>

        <section className={s.card} aria-labelledby="items-h">
          <h2 id="items-h" className={s.cardTitle}>
            {order.lines.reduce((n, l) => n + l.qty, 0)} items in this order
          </h2>
          <ul className={s.items}>
            {order.lines.map((l) => {
              const p = getProduct(l.productId);
              return (
                <li key={`${l.productId}-${l.variantLabel}`}>
                  {p && (
                    <span className={s.thumb} style={{ "--tile": p.art.body } as React.CSSProperties} aria-hidden="true">
                      <ProductArt product={p} />
                    </span>
                  )}
                  <span className={s.itemName}>
                    {l.name}
                    <span>
                      {l.variantLabel} · Qty {l.qty}
                    </span>
                  </span>
                  <span className="num">{formatINR(l.unitPrice * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <PriceBreakdown totals={order.totals} couponCode={order.couponCode} totalLabel={cod ? "To pay on delivery" : "Amount paid"} />
        </section>
      </div>
    </div>
  );
}
