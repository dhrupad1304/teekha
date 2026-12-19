import { CATEGORY_LABEL } from "../data/products";
import { getProduct } from "../lib/catalog";
import type { Category, Product } from "../types";
import { ProductArt } from "./ProductArt";
import s from "./CategoryTiles.module.css";

const TILES: Array<{ id: Category; blurb: string; pick: string; isNew?: boolean }> = [
  { id: "snack", blurb: "Chips, namkeen & makhana", pick: "ghost-nachos", isNew: true },
  { id: "sauce", blurb: "Drizzle, dunk, dare", pick: "naga-garlic" },
  { id: "oil", blurb: "Crunchy, spoonable heat", pick: "ghost-oil" },
  { id: "achaar", blurb: "Nani-approved pickles", pick: "bharwa-achaar" },
  { id: "rub", blurb: "For the grill & the brave", pick: "tandoori-rub" },
];

interface Props {
  products: Product[] | null;
  selected: Category[];
  onToggle: (c: Category) => void;
}

/** "Shop by craving": big colourful category toggles. */
export function CategoryTiles({ products, selected, onToggle }: Props) {
  return (
    <section className={s.wrap} aria-labelledby="crave-h">
      <h2 id="crave-h" className={s.heading}>
        Shop by <span>craving</span>
      </h2>
      <div className={s.row} role="group" aria-label="Filter by category">
        {TILES.map((t) => {
          const p = getProduct(t.pick);
          const count = products?.filter((x) => x.category === t.id).length;
          return (
            <button
              key={t.id}
              type="button"
              className={s.tile}
              data-cat={t.id}
              aria-pressed={selected.includes(t.id)}
              aria-label={`${CATEGORY_LABEL[t.id]}${t.isNew ? " (new)" : ""}${count == null ? "" : `, ${count} items`}`}
              onClick={() => onToggle(t.id)}
            >
              {t.isNew && <span className={s.new}>New</span>}
              <span className={s.name}>{CATEGORY_LABEL[t.id]}</span>
              <span className={s.blurb}>{t.blurb}</span>
              <span className={`${s.count} mono`}>{count == null ? " " : `${count} items`}</span>
              {p && (
                <span className={s.art} aria-hidden="true">
                  <ProductArt product={p} />
                </span>
              )}
              <span className={s.check} aria-hidden="true">✓</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
