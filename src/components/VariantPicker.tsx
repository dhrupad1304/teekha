import { discountPercent, formatINR } from "../lib/money";
import type { Variant } from "../types";
import s from "./VariantPicker.module.css";

interface Props {
  name: string; // radio group name, unique per picker
  legend: string;
  variants: Variant[];
  value: string;
  onChange: (variantId: string) => void;
  compact?: boolean;
}

/** Native radio buttons styled as chips: arrow keys, labels and state come free. */
export function VariantPicker({ name, legend, variants, value, onChange, compact }: Props) {
  return (
    <fieldset className={s.group} data-compact={compact || undefined}>
      <legend className={compact ? "visually-hidden" : s.legend}>{legend}</legend>
      <div className={s.options}>
        {variants.map((v) => {
          const off = discountPercent(v.price, v.mrp);
          return (
            <label key={v.id} className={s.option} data-disabled={!v.inStock || undefined}>
              <input
                type="radio"
                name={name}
                value={v.id}
                checked={value === v.id}
                disabled={!v.inStock}
                onChange={() => onChange(v.id)}
              />
              <span className={s.chip}>
                <span className={s.size}>{v.label}</span>
                {!compact && (
                  <span className={`${s.meta} num`}>
                    {v.inStock ? (
                      <>
                        {formatINR(v.price)}
                        {off > 0 && <span className={s.off}> · {off}% off</span>}
                      </>
                    ) : (
                      "Sold out"
                    )}
                  </span>
                )}
                {compact && !v.inStock && <span className="visually-hidden"> (sold out)</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
