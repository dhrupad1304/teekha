import s from "./Marquee.module.css";

const ITEMS = [
  "Free delivery over ₹999",
  "New: chips & namkeen",
  "15% off with HEAT15",
  "Small batches, big heat",
  "₹50 off snacks with CRUNCH50",
  "Shipped in 48 hrs",
];

/** A scrolling offers ticker. The copy is read once; the repeat is decoration. */
export function Marquee() {
  const row = (hidden: boolean) => (
    <ul className={s.row} aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <li key={t}>
          <span className={s.star} aria-hidden="true">✺</span>
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <div className={s.marquee} role="region" aria-label="Current offers">
      <div className={s.track}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
