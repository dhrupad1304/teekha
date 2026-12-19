import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { AddToBagSheet } from "../components/AddToBagSheet";
import { CategoryTiles } from "../components/CategoryTiles";
import { HeroArt } from "../components/HeroArt";
import { Marquee } from "../components/Marquee";
import { EmptyBottle, EmptyState } from "../components/EmptyState";
import { HEAT_LABELS } from "../components/HeatMeter";
import { Icon } from "../components/Icon";
import { ProductCard, ProductCardSkeleton } from "../components/ProductCard";
import { CATEGORY_LABEL } from "../data/products";
import { fetchProducts, queryCatalog, type SortKey } from "../lib/catalog";
import { useBag } from "../store/bag";
import { toast } from "../store/toast";
import type { Category, Product } from "../types";
import s from "./ListingScreen.module.css";

const SORTS: Array<{ id: SortKey; label: string }> = [
  { id: "relevance", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "discount", label: "Biggest discount" },
  { id: "heat", label: "Hottest first" },
];

const PRICE_CAPS = [300, 500];
const CATEGORIES = Object.keys(CATEGORY_LABEL) as Category[];

/** Filters live in the URL, so they survive refresh and can be shared. */
function useCatalogParams() {
  const [params, setParams] = useSearchParams();
  const list = (k: string) => params.get(k)?.split(",").filter(Boolean) ?? [];
  const state = {
    search: params.get("q") ?? "",
    categories: list("cat").filter((c): c is Category => (CATEGORIES as string[]).includes(c)),
    heat: list("heat").map(Number).filter((n) => n >= 1 && n <= 5),
    maxPrice: params.get("max") ? Number(params.get("max")) || null : null,
    sort: (SORTS.some((x) => x.id === params.get("sort")) ? params.get("sort") : "relevance") as SortKey,
    wishlistOnly: params.get("wishlist") === "1",
  };
  const update = (patch: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === "") next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );
  const toggleIn = (key: string, current: Array<string | number>, value: string | number) => {
    const has = current.includes(value);
    const next = has ? current.filter((x) => x !== value) : [...current, value];
    update({ [key]: next.length ? next.join(",") : null });
  };
  return { state, update, toggleIn };
}

export function ListingScreen() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  const [adding, setAdding] = useState<Product | null>(null);
  const { state, update, toggleIn } = useCatalogParams();
  const wishlist = useBag((st) => st.wishlist);
  const toggleWishlist = useBag((st) => st.toggleWishlist);
  const lines = useBag((st) => st.lines);

  const load = () => {
    setError(false);
    setProducts(null);
    fetchProducts().then(setProducts, () => setError(true));
  };
  useEffect(load, []);

  // 15 products: filtering on every render is cheaper than memo bookkeeping.
  const results = products ? queryCatalog(products, { ...state, wishlist }) : [];

  const activeFilters = state.categories.length + state.heat.length + (state.maxPrice ? 1 : 0) + (state.search ? 1 : 0);
  const clearAll = () => update({ q: null, cat: null, heat: null, max: null, wishlist: null });
  const qtyInBag = (id: string) => lines.filter((l) => l.productId === id).reduce((n, l) => n + l.qty, 0);

  return (
    <>
      <Marquee />
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={`page ${s.heroInner}`}>
          <div className={s.heroText}>
            <p className={s.kicker}>Small-batch heat · Now with snacks</p>
            <h1 id="hero-title" className={s.title}>
              Pick <span className={s.outline}>your</span> <em>poison.</em>
            </h1>
            <p className={s.lede}>
              Sauces, chilli oils, achaar, rubs and now crunchy snacks from kitchens across India. Graded on our
              five-step heat scale, from a breakfast drizzle to a dare.
            </p>

            <div className={s.scale} role="group" aria-label="Filter by heat">
              {HEAT_LABELS.map((label, i) => {
                const lvl = i + 1;
                const on = state.heat.includes(lvl);
                return (
                  <button
                    key={label}
                    type="button"
                    className={s.step}
                    aria-pressed={on}
                    style={{ "--i": i } as React.CSSProperties}
                    onClick={() => toggleIn("heat", state.heat, lvl)}
                  >
                    <span className={`${s.stepN} mono`}>0{lvl}</span>
                    <span className={s.stepLabel}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <div className="page">
        <CategoryTiles
          products={products}
          selected={state.categories}
          onToggle={(c) => toggleIn("cat", state.categories, c)}
        />
      </div>

      <div className={`page ${s.toolbar}`}>
        <div className={s.searchWrap}>
          <label htmlFor="search" className="visually-hidden">
            Search products
          </label>
          <Icon name="search" className={s.searchIcon} />
          <input
            id="search"
            type="search"
            className={`input ${s.search}`}
            placeholder="Search “chips”, “garlic”, “ghost”…"
            value={state.search}
            onChange={(e) => update({ q: e.target.value })}
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>

        <div className={s.chips} role="group" aria-label="More filters">
          {PRICE_CAPS.map((cap) => (
            <button
              key={cap}
              type="button"
              className={s.chip}
              aria-pressed={state.maxPrice === cap}
              onClick={() => update({ max: state.maxPrice === cap ? null : String(cap) })}
            >
              Under ₹{cap}
            </button>
          ))}
          <button
            type="button"
            className={s.chip}
            aria-pressed={state.wishlistOnly}
            onClick={() => update({ wishlist: state.wishlistOnly ? null : "1" })}
          >
            <Icon name="heart" size={16} filled={state.wishlistOnly} /> Saved
          </button>
        </div>

        <div className={s.meta}>
          <p className={s.count} aria-live="polite">
            {products ? (
              <>
                <strong>{results.length}</strong> of {products.length} products
                {state.wishlistOnly && " in your wishlist"}
              </>
            ) : (
              "Loading the shelf…"
            )}
          </p>
          {activeFilters > 0 && (
            <button type="button" className="link-btn" onClick={clearAll}>
              Clear filters
            </button>
          )}
          <label className={s.sort}>
            <span className={s.sortLabel}>Sort</span>
            <select className={s.select} value={state.sort} onChange={(e) => update({ sort: e.target.value === "relevance" ? null : e.target.value })}>
              {SORTS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <Icon name="chevronDown" size={16} className={s.selectIcon} />
          </label>
        </div>
      </div>

      <section className="page" aria-labelledby="products-h" aria-busy={!products}>
        <h2 id="products-h" className="visually-hidden">Products</h2>
        {error ? (
          <EmptyState
            level={2}
            title="The shelf didn't load"
            body="Something went wrong fetching products. It's probably us, not you."
            action={<button className="btn" onClick={load}><Icon name="refresh" size={18} /> Try again</button>}
          />
        ) : !products ? (
          <div className={s.grid}>
            {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : results.length === 0 ? (
          state.wishlistOnly && activeFilters === 0 ? (
            <EmptyState
            level={2}
              art={<EmptyBottle />}
              title="Nothing saved yet"
              body="Tap the heart on anything that catches your eye and it'll wait for you here."
              action={<button className="btn" onClick={() => update({ wishlist: null })}>Browse everything</button>}
            />
          ) : (
            <EmptyState
            level={2}
              art={<EmptyBottle />}
              title="Too hot to find"
              body={
                state.search
                  ? <>Nothing matches “{state.search}” with these filters. Try fewer filters or a different word.</>
                  : "No products match all of these filters. Try loosening one."
              }
              action={<button className="btn" onClick={clearAll}>Clear all filters</button>}
            />
          )
        ) : (
          <div className={s.grid}>
            {results.map((p, i) => (
              <ProductCard
                key={p.id}
                index={i}
                product={p}
                wished={wishlist.includes(p.id)}
                inBagQty={qtyInBag(p.id)}
                onWish={() => {
                  const was = wishlist.includes(p.id);
                  toggleWishlist(p.id);
                  toast(was ? `Removed ${p.name} from your wishlist` : `Saved ${p.name} to your wishlist`);
                }}
                onAdd={() => setAdding(p)}
              />
            ))}
          </div>
        )}
      </section>

      <AddToBagSheet product={adding} onClose={() => setAdding(null)} />
    </>
  );
}
