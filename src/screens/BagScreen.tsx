import { Link, useNavigate } from "react-router";
import { EmptyBottle, EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { PriceBreakdown } from "../components/PriceBreakdown";
import { ProductArt } from "../components/ProductArt";
import { QtyStepper } from "../components/QtyStepper";
import { Steps } from "../components/Steps";
import { VariantPicker } from "../components/VariantPicker";
import { bestCoupon } from "../lib/coupons";
import { formatINR } from "../lib/money";
import { FREE_DELIVERY_THRESHOLD, type ResolvedLine } from "../lib/pricing";
import { useBag } from "../store/bag";
import { useBagView } from "../store/selectors";
import { toast } from "../store/toast";
import s from "./BagScreen.module.css";

export function BagScreen() {
  const { lines, totals, coupon } = useBagView();
  const wishCount = useBag((st) => st.wishlist.length);
  const navigate = useNavigate();

  if (lines.length === 0) {
    return (
      <div className="page">
        <EmptyState
          art={<EmptyBottle />}
          title="Your bag is empty"
          body="Not even a drop of sauce in here. Let's fix that."
          action={
            <>
              <Link to="/" className="btn btn--primary">
                Start shopping <Icon name="arrowRight" size={18} />
              </Link>
              {wishCount > 0 && (
                <Link to="/?wishlist=1" className="btn btn--ghost">
                  <Icon name="heart" size={18} /> Saved items ({wishCount})
                </Link>
              )}
            </>
          }
        />
      </div>
    );
  }

  const best = bestCoupon(lines);
  const progress = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div className={`page ${s.page}`}>
      <div className={s.head}>
        <Steps current="bag" />
        <h1 className={s.title}>
          Your bag <span className={`${s.count} num`}>{totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}</span>
        </h1>
      </div>

      <div className={s.layout}>
        <section aria-labelledby="items-h" className={s.items}>
          <h2 id="items-h" className="visually-hidden">Items in your bag</h2>
          <div className={s.delivery} data-free={totals.toFreeDelivery === 0 || undefined}>
            <Icon name="truck" size={22} />
            <div className={s.deliveryText}>
              {totals.toFreeDelivery > 0 ? (
                <p>
                  Add <strong className="num">{formatINR(totals.toFreeDelivery)}</strong> more for free delivery
                </p>
              ) : (
                <p>
                  <strong>Free delivery unlocked.</strong> Nice.
                </p>
              )}
              <div
                className={s.bar}
                role="progressbar"
                aria-label="Progress to free delivery"
                aria-valuemin={0}
                aria-valuemax={FREE_DELIVERY_THRESHOLD}
                aria-valuenow={Math.min(totals.subtotal, FREE_DELIVERY_THRESHOLD)}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          <ul className={s.list}>
            {lines.map((l) => (
              <BagItem key={l.line.id} item={l} />
            ))}
          </ul>
        </section>

        <aside className={s.side} aria-label="Order summary">
          <section className={s.card} aria-labelledby="coupon-h">
            <h2 id="coupon-h" className={s.cardTitle}>
              <Icon name="tag" size={18} /> Coupons
            </h2>
            {coupon ? (
              <div className={s.applied} data-paused={!coupon.ok || undefined}>
                <div>
                  <p className={`${s.code} mono`}>{coupon.coupon.code}</p>
                  {coupon.ok ? (
                    <p className={s.appliedNote}>
                      Applied. You save <strong className="num">{formatINR(coupon.discount)}</strong>
                    </p>
                  ) : (
                    <p className={s.appliedNote} role="status">
                      <Icon name="alert" size={16} /> Not applied: {coupon.message.charAt(0).toLowerCase() + coupon.message.slice(1)}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    useBag.getState().removeCoupon();
                    toast(`${coupon.coupon.code} removed`);
                  }}
                  aria-label={`Remove coupon ${coupon.coupon.code}`}
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link to="/coupons" className={s.couponLink}>
                <span>
                  <strong>Apply a coupon</strong>
                  {best && (
                    <span className={s.hint}>
                      Save {formatINR(best.discount)} with <span className="mono">{best.coupon.code}</span>
                    </span>
                  )}
                </span>
                <Icon name="chevronRight" />
              </Link>
            )}
            {coupon && (
              <Link to="/coupons" className={`link-btn ${s.change}`}>
                See all coupons
              </Link>
            )}
          </section>

          <section className={s.card} aria-labelledby="summary-h">
            <h2 id="summary-h" className={s.cardTitle}>Price details</h2>
            <PriceBreakdown totals={totals} couponCode={coupon?.ok ? coupon.coupon.code : null} />
            <button type="button" className={`btn btn--primary btn--block ${s.desktopCta}`} onClick={() => navigate("/checkout")}>
              Checkout · <span className="num">{formatINR(totals.payable)}</span> <Icon name="arrowRight" size={18} />
            </button>
          </section>
          <p className={s.secure}>
            <Icon name="shield" size={16} /> Safe, mocked checkout. No real money moves.
          </p>
        </aside>
      </div>

      {/* Mobile: the total and the next step are always reachable. */}
      <div className={s.stickyBar} data-sticky-bar>
        <div>
          <p className={`${s.stickyAmt} num`}>{formatINR(totals.payable)}</p>
          {totals.savings > 0 && <p className={`${s.stickySave} num`}>Saving {formatINR(totals.savings)}</p>}
        </div>
        <button type="button" className="btn btn--primary" onClick={() => navigate("/checkout")}>
          Checkout <Icon name="arrowRight" size={18} />
        </button>
      </div>
    </div>
  );
}

function BagItem({ item }: { item: ResolvedLine }) {
  const { product, variant, line } = item;
  const { setQty, remove, restore, changeVariant, moveToWishlist } = useBag.getState();

  const onRemove = () => {
    const removed = remove(product.id, variant.id);
    if (removed)
      toast(`Removed ${product.name} (${variant.label})`, { action: { label: "Undo", run: () => restore(removed) } }, 6000);
  };
  const onWishlist = () => {
    const removed = moveToWishlist(product.id, variant.id);
    if (removed) toast(`Moved ${product.name} to your wishlist`, { action: { label: "Undo", run: () => restore(removed) } }, 6000);
  };

  return (
    <li className={s.item}>
      <Link to={`/?q=${encodeURIComponent(product.name)}`} className={s.thumb} style={{ "--tile": product.art.body } as React.CSSProperties} tabIndex={-1} aria-hidden="true">
        <ProductArt product={product} />
      </Link>
      <div className={s.itemBody}>
        <div className={s.itemTop}>
          <div>
            <p className={`${s.itemBrand} mono`}>{product.brand}</p>
            <h3 className={s.itemName}>{product.name}</h3>
          </div>
          <div className={s.itemPrice}>
            <p className="num">{formatINR(item.lineTotal)}</p>
            {item.lineMrp > item.lineTotal && <s className="num">{formatINR(item.lineMrp)}</s>}
            {line.qty > 1 && <span className="num">{formatINR(variant.price)} each</span>}
          </div>
        </div>

        <VariantPicker
          compact
          name={`bag-size-${line.id}`}
          legend={`Size for ${product.name}`}
          variants={product.variants}
          value={variant.id}
          onChange={(to) => {
            changeVariant(product.id, variant.id, to);
            toast(`Switched to ${product.variants.find((v) => v.id === to)?.label}`);
          }}
        />

        <div className={s.itemActions}>
          <QtyStepper
            value={line.qty}
            label={`${product.name} ${variant.label}`}
            onChange={(q) => setQty(product.id, variant.id, q)}
            onRemove={onRemove}
          />
          <div className={s.itemLinks}>
            <button type="button" className="link-btn" onClick={onWishlist}>
              Move to wishlist
            </button>
            <button type="button" className="link-btn" onClick={onRemove}>
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
