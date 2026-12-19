import type { CardBrand } from "../types";

/** Simple drawn marks so the brand reads at a glance (not official logos). */
export function CardBrandMark({ brand, size = 28 }: { brand: CardBrand; size?: number }) {
  const h = size;
  const w = Math.round(size * 1.55);
  const label = { visa: "Visa", mastercard: "Mastercard", rupay: "RuPay", unknown: "Card" }[brand];
  return (
    <svg width={w} height={h} viewBox="0 0 62 40" role="img" aria-label={label}>
      <rect x="1" y="1" width="60" height="38" rx="6" fill="#fff" stroke="#d9cfbd" strokeWidth="2" />
      {brand === "visa" && (
        <text x="31" y="27" textAnchor="middle" fontSize="17" fontWeight="900" fontStyle="italic" fill="#1a1f71" fontFamily="Arial, sans-serif">
          VISA
        </text>
      )}
      {brand === "mastercard" && (
        <>
          <circle cx="25" cy="20" r="10" fill="#eb001b" />
          <circle cx="37" cy="20" r="10" fill="#f79e1b" fillOpacity=".9" />
        </>
      )}
      {brand === "rupay" && (
        <>
          <text x="27" y="26" textAnchor="middle" fontSize="13" fontWeight="900" fontStyle="italic" fill="#1b3f8b" fontFamily="Arial, sans-serif">
            RuPay
          </text>
          <path d="M47 13l6 7-6 7z" fill="#f47920" />
          <path d="M43 13l6 7-6 7z" fill="#0c8b44" />
        </>
      )}
      {brand === "unknown" && <path d="M14 15h34M14 25h14" stroke="#b9ad98" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}
