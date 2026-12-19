import { useRef, useState } from "react";
import { CATEGORY_LABEL } from "../data/products";
import { defaultVariant, isSoldOut } from "../lib/catalog";
import { discountPercent } from "../lib/money";
import type { Product } from "../types";
import { HeatMeter } from "./HeatMeter";
import { Icon } from "./Icon";
import { Price } from "./Price";
import { ProductArt } from "./ProductArt";
import s from "./ProductCard.module.css";

interface Props {
  product: Product;
  wished: boolean;
  onWish: () => void;
  onAdd: () => void;
  inBagQty: number;
  index: number;
}

export function ProductCard({ product, wished, onWish, onAdd, inBagQty, index }: Props) {
  const v = defaultVariant(product);
  const off = discountPercent(v.price, v.mrp);
  const soldOut = isSoldOut(product);
  const [side, setSide] = useState<"front" | "back">("front");
  const startX = useRef<number | null>(null);

  return (
    <article
      className={s.card}
      style={{ "--tile": product.art.body, "--delay": `${Math.min(index, 12) * 40}ms` } as React.CSSProperties}
      aria-labelledby={`p-${product.id}`}
    >
      <div
        className={s.media}
        data-side={side}
        onMouseEnter={() => setSide("back")}
        onMouseLeave={() => setSide("front")}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current == null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 30) setSide(dx < 0 ? "back" : "front");
        }}
      >
        <ProductArt product={product} side="front" className={s.front} />
        <ProductArt product={product} side="back" className={s.back} />
        {product.tags.includes("new") && <span className={s.newTag}>New</span>}
        {off > 0 && (
          <span className={s.sticker} aria-hidden="true">
            <span className="num">−{off}%</span>
          </span>
        )}
        <button
          type="button"
          className={s.wish}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={onWish}
        >
          <Icon name="heart" size={20} filled={wished} />
        </button>
        <div className={s.dots} role="group" aria-label="Label side">
          {(["front", "back"] as const).map((sd) => (
            <button
              key={sd}
              type="button"
              aria-pressed={side === sd}
              aria-label={sd === "front" ? "Show front label" : "Show Scoville label"}
              onClick={() => setSide(sd)}
            />
          ))}
        </div>
      </div>

      <div className={s.info}>
        <div className={s.row}>
          <p className={`${s.brand} mono`}>{product.brand}</p>
          <span className={s.cat}>{CATEGORY_LABEL[product.category]}</span>
        </div>
        <h3 id={`p-${product.id}`} className={s.name}>
          {product.name}
        </h3>
        <HeatMeter level={product.heat} compact />
        <div className={s.bottom}>
          <div>
            <Price price={v.price} mrp={v.mrp} size="sm" />
            <p className={s.from}>{v.label}{product.variants.length > 1 ? ` · ${product.variants.length} sizes` : ""}</p>
          </div>
          <button
            type="button"
            className={s.add}
            onClick={onAdd}
            disabled={soldOut}
            aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
          >
            {soldOut ? (
              "Sold out"
            ) : (
              <>
                <Icon name="plus" size={18} />
                <span>Add</span>
                {inBagQty > 0 && <span className={`${s.inBag} num`} aria-hidden="true">{inBagQty}</span>}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className={`${s.card} ${s.skeleton}`} aria-hidden="true">
      <div className={s.media} />
      <div className={s.info}>
        <span className={s.bone} style={{ width: "40%" }} />
        <span className={s.bone} style={{ width: "80%", height: 22 }} />
        <span className={s.bone} style={{ width: "30%" }} />
        <span className={s.bone} style={{ width: "55%", height: 20 }} />
      </div>
    </div>
  );
}
