import s from "./HeatMeter.module.css";

export const HEAT_LABELS = ["Mild", "Warm", "Hot", "Fiery", "Unholy"] as const;

export function HeatMeter({ level, compact }: { level: number; compact?: boolean }) {
  return (
    <span className={s.meter} data-compact={compact || undefined}>
      <span className={s.bars} aria-hidden="true">
        {HEAT_LABELS.map((_, i) => (
          <span key={i} className={s.bar} data-on={i < level || undefined} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </span>
      <span className={s.label}>
        <span className="visually-hidden">Heat: </span>
        {HEAT_LABELS[level - 1]}
        <span className="visually-hidden">, {level} out of 5</span>
      </span>
    </span>
  );
}
