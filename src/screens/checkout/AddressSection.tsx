import { useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Sheet } from "../../components/Sheet";
import { INDIAN_STATES } from "../../data/checkout";
import { required, validatePhone, validatePincode } from "../../lib/validation";
import { useCheckout } from "../../store/checkout";
import { toast } from "../../store/toast";
import type { Address } from "../../types";
import s from "./Checkout.module.css";

export function AddressSection() {
  const { addresses, selectedAddressId, selectAddress } = useCheckout();
  const selected = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0]!;
  const [sheet, setSheet] = useState<"closed" | "list" | "new">("closed");

  return (
    <section className={s.section} aria-labelledby="addr-h">
      <div className={s.sectionHead}>
        <h2 id="addr-h" className={s.sectionTitle}>
          <span className={s.stepNo}>1</span> Delivery address
        </h2>
        <button type="button" className="link-btn" onClick={() => setSheet("list")}>
          Change
        </button>
      </div>
      <AddressCard address={selected} />
      <button type="button" className={s.addNew} onClick={() => setSheet("new")}>
        <Icon name="plus" size={18} /> Add a new address
      </button>

      <Sheet
        open={sheet !== "closed"}
        onClose={() => setSheet("closed")}
        title={sheet === "new" ? "New address" : "Choose an address"}
      >
        {sheet === "list" ? (
          <div className={s.addrList}>
            <fieldset className={s.bare}>
              <legend className="visually-hidden">Saved addresses</legend>
              {addresses.map((a) => (
                <label key={a.id} className={s.radioCard}>
                  <input
                    type="radio"
                    name="address"
                    checked={a.id === selectedAddressId}
                    onChange={() => {
                      selectAddress(a.id);
                      setSheet("closed");
                    }}
                  />
                  <AddressCard address={a} plain />
                </label>
              ))}
            </fieldset>
            <button type="button" className="btn btn--ghost btn--block" onClick={() => setSheet("new")}>
              <Icon name="plus" size={18} /> Add a new address
            </button>
          </div>
        ) : sheet === "new" ? (
          <AddressForm
            onCancel={() => setSheet("closed")}
            onSaved={(a) => {
              setSheet("closed");
              toast(`Delivering to ${a.tag.toLowerCase()} · ${a.city}`, { tone: "success" });
            }}
          />
        ) : null}
      </Sheet>
    </section>
  );
}

function AddressCard({ address: a, plain }: { address: Address; plain?: boolean }) {
  return (
    <div className={plain ? s.addrPlain : s.addrCard}>
      <p className={s.addrName}>
        <Icon name="pin" size={18} /> {a.name} <span className={s.tag}>{a.tag}</span>
      </p>
      <p className={s.addrLines}>
        {a.line1}
        {a.line2 && <>, {a.line2}</>}
        <br />
        {a.city}, {a.state} {a.pincode}
      </p>
      <p className={`${s.addrPhone} num`}>+91 {a.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</p>
    </div>
  );
}

type Fields = Omit<Address, "id">;
const VALIDATORS: Partial<Record<keyof Fields, (v: string) => string | null>> = {
  name: required("the full name"),
  phone: validatePhone,
  pincode: validatePincode,
  line1: required("the house number and street"),
  city: required("the city"),
  state: required("the state"),
};

function AddressForm({ onSaved, onCancel }: { onSaved: (a: Address) => void; onCancel: () => void }) {
  const addAddress = useCheckout((st) => st.addAddress);
  const [v, setV] = useState<Fields>({ name: "", phone: "", pincode: "", line1: "", line2: "", city: "", state: "", tag: "Home" });
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const check = (k: keyof Fields, value: string) => {
    const err = VALIDATORS[k]?.(value) ?? null;
    setErrors((e) => ({ ...e, [k]: err ?? undefined }));
    return err;
  };
  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let value = e.target.value;
    if (k === "phone" || k === "pincode") value = value.replace(/\D/g, "").slice(0, k === "phone" ? 10 : 6);
    setV((prev) => ({ ...prev, [k]: value }));
    if (errors[k]) check(k, value); // re-validate live only once an error is showing
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    for (const k of Object.keys(VALIDATORS) as Array<keyof Fields>) {
      const err = VALIDATORS[k]!(String(v[k] ?? ""));
      if (err) next[k] = err;
    }
    setErrors(next);
    const firstBad = Object.keys(next)[0];
    if (firstBad) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    onSaved(addAddress({ ...v, name: v.name.trim(), line1: v.line1.trim(), line2: v.line2?.trim() || undefined, city: v.city.trim() }));
  };

  const field = (k: keyof Fields, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`addr-${k}`}>{label}</label>
      <input
        id={`addr-${k}`}
        name={k}
        className="input"
        value={String(v[k] ?? "")}
        onChange={set(k)}
        onBlur={(e) => VALIDATORS[k] && check(k, e.target.value)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `addr-${k}-err` : undefined}
        {...props}
      />
      {errors[k] && (
        <p id={`addr-${k}-err`} className="field-error">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <form ref={formRef} className={s.addrForm} onSubmit={submit} noValidate>
      {field("name", "Full name", { autoComplete: "name" })}
      <div className={s.two}>
        {field("phone", "Mobile number", { autoComplete: "tel-national", inputMode: "numeric", placeholder: "10 digits" })}
        {field("pincode", "Pincode", { autoComplete: "postal-code", inputMode: "numeric", placeholder: "6 digits" })}
      </div>
      {field("line1", "House no., building, street", { autoComplete: "address-line1" })}
      {field("line2", "Area, landmark (optional)", { autoComplete: "address-line2" })}
      <div className={s.two}>
        {field("city", "City", { autoComplete: "address-level2" })}
        <div className="field">
          <label htmlFor="addr-state">State</label>
          <select
            id="addr-state"
            name="state"
            className="input"
            value={v.state}
            onChange={set("state")}
            onBlur={(e) => check("state", e.target.value)}
            aria-invalid={!!errors.state}
            aria-describedby={errors.state ? "addr-state-err" : undefined}
            autoComplete="address-level1"
          >
            <option value="">Select</option>
            {INDIAN_STATES.map((st) => (
              <option key={st}>{st}</option>
            ))}
          </select>
          {errors.state && (
            <p id="addr-state-err" className="field-error">
              {errors.state}
            </p>
          )}
        </div>
      </div>
      <fieldset className={s.bare}>
        <legend className="label" style={{ fontSize: 14, fontWeight: 650, marginBottom: 6 }}>
          Save as
        </legend>
        <div className={s.tagRow}>
          {(["Home", "Work", "Other"] as const).map((t) => (
            <label key={t} className={s.tagOpt}>
              <input type="radio" name="tag" checked={v.tag === t} onChange={() => setV((p) => ({ ...p, tag: t }))} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={s.formActions}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn" style={{ flex: 1 }}>
          Save and deliver here
        </button>
      </div>
    </form>
  );
}
