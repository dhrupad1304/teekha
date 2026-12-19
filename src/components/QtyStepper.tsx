import { MAX_QTY } from "../store/bag";
import { Icon } from "./Icon";
import s from "./QtyStepper.module.css";

interface Props {
  value: number;
  onChange: (qty: number) => void;
  /** Called when "−" is pressed at 1; lets the bag offer removal instead. */
  onRemove?: () => void;
  label: string;
  max?: number;
}

export function QtyStepper({ value, onChange, onRemove, label, max = MAX_QTY }: Props) {
  const atMin = value <= 1;
  return (
    <div className={s.stepper} role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        className={s.btn}
        onClick={() => (atMin ? onRemove?.() : onChange(value - 1))}
        disabled={atMin && !onRemove}
        aria-label={atMin && onRemove ? `Remove ${label}` : `Decrease quantity of ${label}`}
      >
        <Icon name={atMin && onRemove ? "trash" : "minus"} size={18} />
      </button>
      <output className={`${s.value} num`} aria-live="polite" aria-label={`Quantity ${value}`}>
        {value}
      </output>
      <button
        type="button"
        className={s.btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase quantity of ${label}`}
        title={value >= max ? `Max ${max} per order` : undefined}
      >
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}
