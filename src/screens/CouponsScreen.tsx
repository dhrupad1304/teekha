import { useId, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Icon } from "../components/Icon";
import { Steps } from "../components/Steps";
import { checkManualCode, splitCoupons } from "../lib/coupons";
import { formatDate, endOfDayIST } from "../lib/dates";
import { formatINR } from "../lib/money";
import { useBag } from "../store/bag";
import { useBagView } from "../store/selectors";
import { toast } from "../store/toast";
import type { Coupon } from "../types";
import s from "./CouponsScreen.module.css";

export function CouponsScreen() {
  const { lines, totals } = useBagView();
  const appliedCode = useBag((st) => st.couponCode);
  const { applyCoupon, removeCoupon } = useBag.getState();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  const { available, unavailable } = splitCoupons(lines);
  const bestCode = available[0]?.discount ? available[0].coupon.code : null;

  const apply = (c: Coupon, discount: number) => {
    applyCoupon(c.code);
    toast(`${c.code} applied. You save ${formatINR(discount)}`, { tone: "success" });
    navigate("/bag");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = checkManualCode(code, lines, appliedCode);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError(null);
    apply(r.coupon, r.discount);
  };

  return (
    <div className={`page ${s.page}`}>
      <div className={s.head}>
        <Steps current="coupons" />
        <Link to="/bag" className={s.back}>
          <Icon name="arrowLeft" size={18} /> Back to bag
        </Link>
        <h1 className={s.title}>Coupons</h1>
        <p className={s.sub}>
          {lines.length ? (
            <>
              Your bag is <strong className="num">{formatINR(totals.subtotal)}</strong>. One coupon per order.
            </>
          ) : (
            <>Your bag is empty, so nothing can be applied yet. <Link to="/">Add something</Link> first.</>
          )}
        </p>
      </div>

      <form className={s.form} onSubmit={submit} noValidate>
        <label htmlFor="coupon-code" className={s.formLabel}>
          Have a code?
        </label>
        <div className={s.formRow}>
          <input
            id="coupon-code"
            className={`input mono ${s.codeInput}`}
            placeholder="Enter coupon code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (error) setError(null);
            }}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
          />
          <button type="submit" className="btn">
            Apply
          </button>
        </div>
        {error && (
          <p id={errorId} className="field-error" role="alert">
            <Icon name="alert" size={16} /> {error}
          </p>
        )}
      </form>

      <section aria-labelledby="avail-h" className={s.section}>
        <h2 id="avail-h" className={s.sectionTitle}>
          Available <span className="num">({available.length})</span>
        </h2>
        {available.length === 0 ? (
          <p className={s.none}>
            {lines.length ? "None yet. Add a little more to unlock the ones below." : "Add items to your bag to unlock coupons."}
          </p>
        ) : (
          <ul className={s.list}>
            {available.map((r) => (
              <CouponTicket
                key={r.coupon.code}
                coupon={r.coupon}
                best={r.coupon.code === bestCode}
                applied={r.coupon.code === appliedCode}
                saving={r.discount}
                onApply={() => apply(r.coupon, r.discount)}
                onRemove={() => {
                  removeCoupon();
                  toast(`${r.coupon.code} removed`);
                }}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="unavail-h" className={s.section}>
        <h2 id="unavail-h" className={s.sectionTitle}>
          Unavailable <span className="num">({unavailable.length})</span>
        </h2>
        <ul className={s.list}>
          {unavailable.map((r) => (
            <CouponTicket
              key={r.coupon.code}
              coupon={r.coupon}
              reason={r.message}
              expired={r.reason === "expired"}
              applied={r.coupon.code === appliedCode}
              onRemove={() => {
                removeCoupon();
                toast(`${r.coupon.code} removed`);
              }}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}

interface TicketProps {
  coupon: Coupon;
  best?: boolean;
  applied?: boolean;
  saving?: number;
  reason?: string;
  expired?: boolean;
  onApply?: () => void;
  onRemove?: () => void;
}

function CouponTicket({ coupon, best, applied, saving, reason, expired, onApply, onRemove }: TicketProps) {
  const [open, setOpen] = useState(false);
  const termsId = useId();
  const locked = !!reason;
  const k = coupon.kind;
  const headline = k.type === "flat" ? formatINR(k.amount) : `${k.percent}%`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      toast(`Copied ${coupon.code}`);
    } catch {
      toast("Couldn't copy. Long-press the code instead.", { tone: "error" });
    }
  };

  return (
    <li className={s.ticket} data-locked={locked || undefined} data-best={best || undefined} data-applied={applied || undefined}>
      <div className={s.stub} aria-hidden="true">
        <span className={s.big}>{headline}</span>
        <span className={s.offLabel}>OFF</span>
      </div>
      <div className={s.body}>
        <div className={s.topRow}>
          <div className={s.codeRow}>
            <span className={`${s.code} mono`}>{coupon.code}</span>
            <button type="button" className={s.copy} onClick={copy} aria-label={`Copy code ${coupon.code}`}>
              <Icon name="copy" size={16} />
            </button>
            {best && <span className={s.badge}>Best offer</span>}
            {applied && <span className={`${s.badge} ${s.badgeApplied}`}>Applied</span>}
          </div>
        </div>
        <h3 className={s.ticketTitle}>{coupon.title}</h3>
        <p className={s.desc}>{coupon.description}</p>

        {saving != null && (
          <p className={s.save}>
            You save <strong className="num">{formatINR(saving)}</strong> on this order
          </p>
        )}
        {reason && (
          <p className={s.reason} data-expired={expired || undefined}>
            <Icon name={expired ? "clock" : "info"} size={16} /> {reason}
          </p>
        )}

        <p className={`${s.facts} mono`}>
          <span>Min. order {formatINR(coupon.minOrder)}</span>
          <span aria-hidden="true">·</span>
          <span>{expired ? "Expired" : "Valid till"} {formatDate(endOfDayIST(coupon.expiresOn))}</span>
        </p>

        <div className={s.actions}>
          <button
            type="button"
            className="link-btn"
            aria-expanded={open}
            aria-controls={termsId}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Hide terms" : "Terms"}
            <Icon name="chevronDown" size={14} style={{ display: "inline", verticalAlign: "middle", transform: open ? "rotate(180deg)" : undefined, transition: "transform .2s" }} />
          </button>
          {applied ? (
            <button type="button" className="btn btn--sm btn--ghost" onClick={onRemove}>
              Remove
            </button>
          ) : (
            !locked && (
              <button type="button" className="btn btn--sm btn--primary" onClick={onApply} aria-label={`Apply ${coupon.code}`}>
                Apply
              </button>
            )
          )}
        </div>
        <ul id={termsId} className={s.terms} hidden={!open}>
          {coupon.terms.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}
