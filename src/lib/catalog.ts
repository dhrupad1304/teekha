import { PRODUCTS } from "../data/products";
import type { Category, Product, Variant } from "../types";

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(id: string): Product | undefined {
  return byId.get(id);
}

export function getVariant(product: Product, variantId: string): Variant | undefined {
  return product.variants.find((v) => v.id === variantId);
}

/** The variant a card advertises: the first one that's in stock. */
export function defaultVariant(product: Product): Variant {
  return product.variants.find((v) => v.inStock) ?? product.variants[0]!;
}

export function isSoldOut(product: Product): boolean {
  return product.variants.every((v) => !v.inStock);
}

/** Mock "API": resolves after a short delay so loading states are real. */
export function fetchProducts(delayMs = 650): Promise<Product[]> {
  return new Promise((resolve) => setTimeout(() => resolve(PRODUCTS), delayMs));
}

export type SortKey = "relevance" | "price-asc" | "price-desc" | "discount" | "heat";

export interface CatalogQuery {
  search: string;
  categories: Category[];
  heat: number[]; // heat levels to include; empty = all
  maxPrice: number | null;
  sort: SortKey;
  wishlistOnly: boolean;
  wishlist: string[];
}

function matchesSearch(p: Product, q: string): boolean {
  if (!q) return true;
  const hay = `${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")} ${p.notes.join(" ")}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

export function queryCatalog(products: Product[], q: CatalogQuery): Product[] {
  const filtered = products.filter((p) => {
    const v = defaultVariant(p);
    if (q.wishlistOnly && !q.wishlist.includes(p.id)) return false;
    if (q.categories.length && !q.categories.includes(p.category)) return false;
    if (q.heat.length && !q.heat.includes(p.heat)) return false;
    if (q.maxPrice != null && v.price > q.maxPrice) return false;
    return matchesSearch(p, q.search.trim());
  });

  const price = (p: Product) => defaultVariant(p).price;
  const off = (p: Product) => {
    const v = defaultVariant(p);
    return (v.mrp - v.price) / v.mrp;
  };

  const sorted = [...filtered];
  switch (q.sort) {
    case "price-asc":
      sorted.sort((a, b) => price(a) - price(b) || a.createdRank - b.createdRank);
      break;
    case "price-desc":
      sorted.sort((a, b) => price(b) - price(a) || a.createdRank - b.createdRank);
      break;
    case "discount":
      sorted.sort((a, b) => off(b) - off(a) || a.createdRank - b.createdRank);
      break;
    case "heat":
      sorted.sort((a, b) => b.scoville - a.scoville);
      break;
    default:
      sorted.sort((a, b) => a.createdRank - b.createdRank);
  }
  // Sold-out products sink to the bottom whatever the sort.
  return sorted.sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)));
}
