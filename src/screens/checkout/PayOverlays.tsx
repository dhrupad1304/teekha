import { useEffect, useRef } from "react";
import { Icon } from "../../components/Icon";
import { Sheet } from "../../components/Sheet";
import { formatINR } from "../../lib/money";
import s from "./Checkout.module.css";

export function ProcessingOverlay({ amount, method }: { amount: number; method: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
    // Warn before leaving mid-payment, and swallow Esc.
    const beforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && e.preventDefault();
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("keydown", esc, true);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("keydown", esc, true);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className={s.processing} role="alertdialog" aria-modal="true" aria-labelledby="proc-t" aria-describedby="proc-d" tabIndex={-1} ref={ref}>
      <div className={s.procCard}>
        <div className={s.spinner} aria-hidden="true">
          <svg viewBox="0 0 50 50">
            <circle cx="25" cy="25" r="20" />
          </svg>
          <Icon name="lock" size={22} />
        </div>
        <h2 id="proc-t" className={s.procTitle}>
          Processing <span className="num">{formatINR(amount)}</span>
        </h2>
        <p id="proc-d" className={s.procText}>
          Confirming {method}. This takes a few seconds. Please don't close or refresh this page.
        </p>
      </div>
    </div>
  );
}

export function FailureSheet({
  open, message, amount, onRetry, onChange,
}: { open: boolean; message: string; amount: number; onRetry: () => void; onChange: () => void }) {
  return (
    <Sheet open={open} onClose={onChange} title="Payment failed">
      <div className={s.fail}>
        <div className={s.failIcon} aria-hidden="true">
          <Icon name="close" size={30} />
        </div>
        <p className={s.failMsg}>{message}</p>
        <p className={s.failSub}>Your bag and coupon are saved. You can try again or pay another way.</p>
        <div className={s.failActions}>
          <button type="button" className="btn btn--primary btn--block" onClick={onRetry}>
            <Icon name="refresh" size={18} /> Retry · <span className="num">{formatINR(amount)}</span>
          </button>
          <button type="button" className="btn btn--ghost btn--block" onClick={onChange}>
            Use another payment method
          </button>
        </div>
      </div>
    </Sheet>
  );
}
