import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { EmptyBottle, EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { Steps } from "../components/Steps";
import { SAVED_CARDS } from "../data/checkout";
import { formatINR } from "../lib/money";
import {
  codAllowed, describeMethod, emptyDraft, mockCharge, newOrderId, paymentBlocker, toPaymentMethod, type PaymentDraft,
} from "../lib/payments";
import { useBag } from "../store/bag";
import { useCheckout, type LastMethod } from "../store/checkout";
import { useBagView } from "../store/selectors";
import type { PlacedOrder } from "../types";
import { AddressSection } from "./checkout/AddressSection";
import { OrderSummary } from "./checkout/OrderSummary";
import { FailureSheet, ProcessingOverlay } from "./checkout/PayOverlays";
import { PaymentSection } from "./checkout/PaymentSection";
import { SlotPicker, useSlots } from "./checkout/SlotPicker";
import s from "./checkout/Checkout.module.css";

/** Pre-select whatever the shopper used last time (never card numbers). */
function draftFrom(last: LastMethod | null, payable: number): PaymentDraft {
  const d = emptyDraft();
  if (!last) return d;
  if (last.kind === "cod" && !codAllowed(payable)) return d;
  d.method = last.kind;
  if (last.kind === "upi" && last.app) d.upi = { ...d.upi, mode: "app", app: last.app };
  if (last.kind === "netbanking" && last.bank) d.bank = last.bank;
  if (last.kind === "card" && last.savedCardId && SAVED_CARDS.some((c) => c.id === last.savedCardId)) {
    d.card = { ...d.card, mode: "saved", savedId: last.savedCardId };
  }
  return d;
}

function rememberable(d: PaymentDraft): LastMethod {
  switch (d.method) {
    case "upi":
      return { kind: "upi", app: d.upi.mode === "app" ? (d.upi.app ?? undefined) : undefined };
    case "card":
      return { kind: "card", savedCardId: d.card.mode === "saved" ? (d.card.savedId ?? undefined) : undefined };
    case "netbanking":
      return { kind: "netbanking", bank: d.bank ?? undefined };
    default:
      return { kind: "cod" };
  }
}

export function CheckoutScreen() {
  const view = useBagView();
  const { lines, totals, coupon } = view;
  const navigate = useNavigate();
  const checkout = useCheckout();
  const address = checkout.addresses.find((a) => a.id === checkout.selectedAddressId) ?? checkout.addresses[0]!;
  const slots = useSlots();

  const [draft, setDraft] = useState(() => draftFrom(checkout.lastMethod, totals.payable));
  const [phase, setPhase] = useState<"idle" | "processing" | "failed">("idle");
  const [failMsg, setFailMsg] = useState("");
  const inFlight = useRef(false); // blocks double taps even before React re-renders
  const placed = useRef(false);

  if (placed.current) return null;

  if (lines.length === 0) {
    return (
      <div className="page">
        <EmptyState
          art={<EmptyBottle />}
          title="Nothing to check out"
          body="Your bag is empty. Add a few things and come back."
          action={<Link to="/" className="btn btn--primary">Go shopping</Link>}
        />
      </div>
    );
  }

  const blocker = paymentBlocker(draft, totals.payable);
  const method = draft.method ? toPaymentMethod(draft) : null;

  const pay = async () => {
    if (inFlight.current || blocker) return;
    inFlight.current = true;
    // Snapshot now: what we charge is exactly what was on screen when Pay was pressed.
    const snapshot = { lines, totals, coupon, method: toPaymentMethod(draft), address, slot: slots.selected };
    setPhase("processing");
    const result = await mockCharge(draft);
    if (!result.ok) {
      setFailMsg(result.message);
      setPhase("failed");
      inFlight.current = false;
      return;
    }
    const order: PlacedOrder = {
      id: newOrderId(),
      placedAt: new Date().toISOString(),
      lines: snapshot.lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        brand: l.product.brand,
        variantLabel: l.variant.label,
        qty: l.line.qty,
        unitPrice: l.variant.price,
      })),
      totals: snapshot.totals,
      couponCode: snapshot.coupon?.ok ? snapshot.coupon.coupon.code : null,
      method: snapshot.method,
      address: snapshot.address,
      deliverBy: snapshot.slot.date.toISOString(),
      slotLabel: snapshot.slot.window,
    };
    checkout.setLastOrder(order);
    checkout.rememberMethod(rememberable(draft));
    placed.current = true;
    navigate(`/order/${order.id}`, { replace: true });
    // The order is placed, so the bag is done. Clearing now also means the
    // back button can't lead to paying for the same bag twice.
    useBag.getState().clear();
  };

  const payLabel = (
    <>
      <Icon name="lock" size={18} />
      {draft.method === "cod" ? "Place order" : "Pay"} <span className="num">{formatINR(totals.payable)}</span>
    </>
  );

  return (
    <div className={`page ${s.page}`}>
      <div className={s.head}>
        <Steps current="checkout" />
        <h1 className={s.title}>Checkout</h1>
        <p className={s.trust}>
          <Icon name="shield" size={18} /> Secure, mocked payment. Nothing here is charged or stored.
        </p>
      </div>

      <form
        className={s.layout}
        onSubmit={(e) => {
          e.preventDefault();
          void pay();
        }}
        noValidate
      >
        <div className={s.main}>
          <AddressSection />
          <SlotPicker days={slots.days} selected={slots.selected} select={slots.select} />
          <PaymentSection draft={draft} update={setDraft} payable={totals.payable} />
        </div>

        <aside className={s.aside}>
          <OrderSummary view={view} />
          <div className={s.payBox}>
            <button type="submit" className={`btn btn--primary btn--block ${s.payBtn}`} disabled={!!blocker || phase === "processing"} aria-describedby="pay-why">
              {payLabel}
            </button>
            <p id="pay-why" className={s.payWhy} aria-live="polite">
              {blocker ?? (method ? `Paying with ${describeMethod(method)}` : "")}
            </p>
          </div>
        </aside>

        {/* Mobile: amount + Pay are always on screen. */}
        <div className={s.stickyPay} data-sticky-bar>
          <a href="#order-summary" className={s.stickyAmt}>
            <span className="num">{formatINR(totals.payable)}</span>
            <span className={s.stickyLink}>View details</span>
          </a>
          <button type="submit" className={`btn btn--primary ${s.payBtn}`} disabled={!!blocker || phase === "processing"} aria-describedby="pay-why-m">
            {payLabel}
          </button>
          <p id="pay-why-m" className="visually-hidden">
            {blocker ?? ""}
          </p>
        </div>
      </form>

      {phase === "processing" && method && <ProcessingOverlay amount={totals.payable} method={describeMethod(method)} />}
      <FailureSheet
        open={phase === "failed"}
        message={failMsg}
        amount={totals.payable}
        onRetry={() => {
          setPhase("idle");
          void pay();
        }}
        onChange={() => {
          setPhase("idle");
          document.getElementById("pay-h")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </div>
  );
}
