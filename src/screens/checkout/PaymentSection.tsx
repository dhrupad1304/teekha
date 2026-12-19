import { useId, useState, type ReactNode } from "react";
import { CardBrandMark } from "../../components/CardBrandMark";
import { Icon, type IconName } from "../../components/Icon";
import { ALL_BANKS, COD_LIMIT, POPULAR_BANKS, SAVED_CARDS, UPI_APPS } from "../../data/checkout";
import { formatINR } from "../../lib/money";
import { codAllowed, type MethodKind, type PaymentDraft } from "../../lib/payments";
import {
  detectBrand, formatCardNumber, formatExpiry, validateCardName, validateCardNumber, validateCvv, validateExpiry, validateVpa,
} from "../../lib/validation";
import s from "./Checkout.module.css";

interface Props {
  draft: PaymentDraft;
  update: (fn: (d: PaymentDraft) => PaymentDraft) => void;
  payable: number;
}

const METHODS: Array<{ id: MethodKind; label: string; hint: string; icon: IconName }> = [
  { id: "upi", label: "UPI", hint: "Google Pay, PhonePe, Paytm or any UPI ID", icon: "phone" },
  { id: "card", label: "Credit or debit card", hint: "Visa, Mastercard, RuPay", icon: "card" },
  { id: "netbanking", label: "Net banking", hint: "All major Indian banks", icon: "bank" },
  { id: "cod", label: "Cash on delivery", hint: `For orders under ${formatINR(COD_LIMIT)}`, icon: "cash" },
];

export function PaymentSection({ draft, update, payable }: Props) {
  const choose = (id: MethodKind) => update((d) => ({ ...d, method: id }));

  return (
    <section className={s.section} aria-labelledby="pay-h">
      <div className={s.sectionHead}>
        <h2 id="pay-h" className={s.sectionTitle}>
          <span className={s.stepNo}>3</span> Payment
        </h2>
      </div>

      <p className={s.testNote}>
        <Icon name="info" size={16} />
        <span>
          Test mode: nothing is charged. Use card <span className="mono">4242 4242 4242 4242</span>. To see a failure,
          try UPI ID <span className="mono">fail@upi</span> or card <span className="mono">4000 0000 0000 0002</span>.
        </span>
      </p>

      <fieldset className={`${s.bare} ${s.methods}`}>
        <legend className="visually-hidden">Payment method</legend>
        {METHODS.map((m) => {
          const disabled = m.id === "cod" && !codAllowed(payable);
          const open = draft.method === m.id;
          return (
            <div key={m.id} className={s.method} data-open={open || undefined} data-disabled={disabled || undefined}>
              <label className={s.methodHead}>
                <input
                  type="radio"
                  name="method"
                  value={m.id}
                  checked={open}
                  disabled={disabled}
                  onChange={() => choose(m.id)}
                  aria-describedby={`m-${m.id}-hint`}
                />
                <span className={s.methodIcon} aria-hidden="true">
                  <Icon name={m.icon} size={20} />
                </span>
                <span className={s.methodText}>
                  <span className={s.methodLabel}>{m.label}</span>
                  <span id={`m-${m.id}-hint`} className={s.methodHint}>
                    {disabled ? `Not available: your order is ${formatINR(payable)}, the limit is under ${formatINR(COD_LIMIT)}` : m.hint}
                  </span>
                </span>
                {m.id === "card" && (
                  <span className={s.brands} aria-hidden="true">
                    <CardBrandMark brand="visa" size={20} />
                    <CardBrandMark brand="mastercard" size={20} />
                    <CardBrandMark brand="rupay" size={20} />
                  </span>
                )}
              </label>
              {open && (
                <div className={s.methodBody}>
                  {m.id === "upi" && <UpiPane draft={draft} update={update} />}
                  {m.id === "card" && <CardPane draft={draft} update={update} />}
                  {m.id === "netbanking" && <BankPane draft={draft} update={update} />}
                  {m.id === "cod" && (
                    <p className={s.codNote}>
                      Pay <strong className="num">{formatINR(payable)}</strong> in cash or by UPI when your order arrives. Please keep exact change handy.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </fieldset>
    </section>
  );
}

type PaneProps = Pick<Props, "draft" | "update">;

/** Shows the error only after the field has been left once (no shouting while typing). */
function Field({
  id, label, error, touched, children, hint,
}: { id: string; label: string; error: string | null; touched: boolean; children: ReactNode; hint?: string }) {
  const show = touched && error;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {show ? (
        <p id={`${id}-err`} className="field-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>
      )}
    </div>
  );
}

function UpiPane({ draft, update }: PaneProps) {
  const [touched, setTouched] = useState(false);
  const { upi } = draft;
  const err = validateVpa(upi.vpa);
  const set = (patch: Partial<PaymentDraft["upi"]>) => update((d) => ({ ...d, upi: { ...d.upi, ...patch } }));

  return (
    <div className={s.pane}>
      <fieldset className={s.bare}>
        <legend className={s.paneLegend}>Pay with an app</legend>
        <div className={s.apps}>
          {UPI_APPS.map((a) => (
            <label key={a.id} className={s.app}>
              <input
                type="radio"
                name="upi-app"
                checked={upi.mode === "app" && upi.app === a.id}
                onChange={() => set({ mode: "app", app: a.id })}
              />
              <span className={s.appTile}>
                <span className={s.appLogo} style={{ background: a.color }} aria-hidden="true">
                  {a.short}
                </span>
                {a.name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={s.or}>
        <span>or</span>
      </div>
      <Field id="vpa" label="Enter your UPI ID" error={err} touched={touched && upi.mode === "vpa"} hint="Like yourname@okhdfc or 98765xxxxx@ybl">
        <input
          id="vpa"
          className="input"
          value={upi.vpa}
          placeholder="name@bank"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          onFocus={() => set({ mode: "vpa", app: null })}
          onChange={(e) => set({ mode: "vpa", app: null, vpa: e.target.value.trim() })}
          onBlur={() => setTouched(true)}
          aria-invalid={touched && upi.mode === "vpa" && !!err}
          aria-describedby={touched && err ? "vpa-err" : "vpa-hint"}
        />
      </Field>
      {upi.mode === "vpa" && !err && (
        <p className={s.okLine}>
          <Icon name="check" size={16} /> Looks good. You'll approve the request in your UPI app.
        </p>
      )}
    </div>
  );
}

function CardPane({ draft, update }: PaneProps) {
  const { card } = draft;
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));
  const set = (patch: Partial<PaymentDraft["card"]>) => update((d) => ({ ...d, card: { ...d.card, ...patch } }));
  const brand = detectBrand(card.number);
  const uid = useId();

  return (
    <div className={s.pane}>
      {SAVED_CARDS.length > 0 && (
        <fieldset className={s.bare}>
          <legend className={s.paneLegend}>Saved cards</legend>
          <div className={s.savedCards}>
            {SAVED_CARDS.map((c) => {
              const on = card.mode === "saved" && card.savedId === c.id;
              return (
                <div key={c.id} className={s.savedCard} data-on={on || undefined}>
                  <label className={s.savedHead}>
                    <input type="radio" name="card-choice" checked={on} onChange={() => set({ mode: "saved", savedId: c.id, savedCvv: "" })} />
                    <CardBrandMark brand={c.brand} size={24} />
                    <span>
                      <span className={`${s.masked} num`}>•••• {c.last4}</span>
                      <span className={s.cardMeta}>
                        {c.bank} · Expires {c.expiry}
                      </span>
                    </span>
                  </label>
                  {on && (
                    <div className={s.savedCvv}>
                      <Field id={`${uid}-scvv`} label="CVV" error={validateCvv(card.savedCvv)} touched={!!touched.scvv}>
                        <input
                          id={`${uid}-scvv`}
                          className="input num"
                          type="password"
                          inputMode="numeric"
                          autoComplete="off"
                          maxLength={3}
                          placeholder="•••"
                          value={card.savedCvv}
                          onChange={(e) => set({ savedCvv: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                          onBlur={touch("scvv")}
                          aria-invalid={!!touched.scvv && !!validateCvv(card.savedCvv)}
                          aria-describedby={touched.scvv && validateCvv(card.savedCvv) ? `${uid}-scvv-err` : undefined}
                          style={{ maxWidth: 120 }}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              );
            })}
            <label className={s.savedHead} data-new>
              <input type="radio" name="card-choice" checked={card.mode === "new"} onChange={() => set({ mode: "new" })} />
              <Icon name="plus" size={18} /> Use a new card
            </label>
          </div>
        </fieldset>
      )}

      {card.mode === "new" && (
        <div className={s.cardForm}>
          <Field id={`${uid}-num`} label="Card number" error={validateCardNumber(card.number)} touched={!!touched.num}>
            <div className={s.withMark}>
              <input
                id={`${uid}-num`}
                className="input num"
                inputMode="numeric"
                autoComplete="off"
                placeholder="1234 5678 9012 3456"
                value={card.number}
                onChange={(e) => set({ number: formatCardNumber(e.target.value) })}
                onBlur={touch("num")}
                aria-invalid={!!touched.num && !!validateCardNumber(card.number)}
                aria-describedby={touched.num && validateCardNumber(card.number) ? `${uid}-num-err` : undefined}
                maxLength={19}
              />
              <span className={s.mark} aria-live="polite">
                {card.number.length >= 1 && <CardBrandMark brand={brand} size={24} />}
              </span>
            </div>
          </Field>
          <div className={s.two}>
            <Field id={`${uid}-exp`} label="Expiry (MM/YY)" error={validateExpiry(card.expiry)} touched={!!touched.exp}>
              <input
                id={`${uid}-exp`}
                className="input num"
                inputMode="numeric"
                autoComplete="off"
                placeholder="MM/YY"
                value={card.expiry}
                onChange={(e) => set({ expiry: formatExpiry(e.target.value, card.expiry) })}
                onBlur={touch("exp")}
                aria-invalid={!!touched.exp && !!validateExpiry(card.expiry)}
                aria-describedby={touched.exp && validateExpiry(card.expiry) ? `${uid}-exp-err` : undefined}
                maxLength={5}
              />
            </Field>
            <Field id={`${uid}-cvv`} label="CVV" error={validateCvv(card.cvv)} touched={!!touched.cvv} hint="3 digits on the back">
              <input
                id={`${uid}-cvv`}
                className="input num"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="•••"
                value={card.cvv}
                onChange={(e) => set({ cvv: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                onBlur={touch("cvv")}
                aria-invalid={!!touched.cvv && !!validateCvv(card.cvv)}
                aria-describedby={touched.cvv && validateCvv(card.cvv) ? `${uid}-cvv-err` : `${uid}-cvv-hint`}
                maxLength={3}
              />
            </Field>
          </div>
          <Field id={`${uid}-name`} label="Name on card" error={validateCardName(card.name)} touched={!!touched.name}>
            <input
              id={`${uid}-name`}
              className="input"
              autoComplete="off"
              autoCapitalize="words"
              placeholder="As printed on the card"
              value={card.name}
              onChange={(e) => set({ name: e.target.value })}
              onBlur={touch("name")}
              aria-invalid={!!touched.name && !!validateCardName(card.name)}
              aria-describedby={touched.name && validateCardName(card.name) ? `${uid}-name-err` : undefined}
            />
          </Field>
          <p className={s.secureLine}>
            <Icon name="lock" size={14} /> Card details stay on this page and are never saved.
          </p>
        </div>
      )}
    </div>
  );
}

function BankPane({ draft, update }: PaneProps) {
  const setBank = (bank: string) => update((d) => ({ ...d, bank }));
  return (
    <div className={s.pane}>
      <fieldset className={s.bare}>
        <legend className={s.paneLegend}>Popular banks</legend>
        <div className={s.banks}>
          {POPULAR_BANKS.map((b) => (
            <label key={b.id} className={s.bank}>
              <input type="radio" name="bank" checked={draft.bank === b.name} onChange={() => setBank(b.name)} />
              <span>
                <span className={s.bankShort}>{b.short}</span>
                <span className={s.bankName}>{b.name}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="all-banks">Or choose from all banks</label>
        <select id="all-banks" className="input" value={draft.bank ?? ""} onChange={(e) => setBank(e.target.value)}>
          <option value="" disabled>
            Select your bank
          </option>
          {ALL_BANKS.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>
      {draft.bank && (
        <p className={s.okLine}>
          <Icon name="check" size={16} /> You'll be taken to {draft.bank} to approve (mocked).
        </p>
      )}
    </div>
  );
}
