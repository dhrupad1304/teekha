import { getProduct } from "../lib/catalog";
import { ProductArt } from "./ProductArt";
import s from "./HeroArt.module.css";

const PICKS = ["bhoot-reserve", "bhut-chips", "chilli-crisp", "masala-makhana"] as const;

/** A little floating shelf for the hero: decoration only. */
export function HeroArt() {
  return (
    <div className={s.stage} aria-hidden="true">
      <div className={s.glow} />
      {PICKS.map((id, i) => {
        const p = getProduct(id);
        return p ? (
          <div key={id} className={s.item} data-i={i}>
            <ProductArt product={p} />
          </div>
        ) : null;
      })}
      <svg className={s.badge} viewBox="0 0 120 120">
        <defs>
          <path id="badge-circle" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
        </defs>
        <circle cx="60" cy="60" r="58" fill="var(--lime)" stroke="var(--ink)" strokeWidth="3" />
        <text fontFamily="var(--font-mono)" fontWeight="700" fontSize="12" fill="var(--ink)">
          {/* textLength stretches the phrase to exactly one lap of the circle (2π × 44 ≈ 276). */}
          <textPath href="#badge-circle" textLength="272" lengthAdjust="spacing">
            NEW · CHIPS · NAMKEEN ·
          </textPath>
        </text>
        <text x="60" y="68" textAnchor="middle" fontSize="26">🌶</text>
      </svg>
    </div>
  );
}
