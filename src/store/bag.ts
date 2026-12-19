import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct, getVariant } from "../lib/catalog";
import type { BagLine } from "../types";

export const MAX_QTY = 10;

interface Removed {
  line: BagLine;
  index: number;
}

interface BagState {
  lines: BagLine[];
  couponCode: string | null;
  wishlist: string[];
  add: (productId: string, variantId: string, qty?: number) => void;
  setQty: (productId: string, variantId: string, qty: number) => void;
  remove: (productId: string, variantId: string) => Removed | null;
  restore: (removed: Removed) => void;
  changeVariant: (productId: string, from: string, to: string) => void;
  moveToWishlist: (productId: string, variantId: string) => Removed | null;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  clear: () => void;
}

const lineId = () => Math.random().toString(36).slice(2, 10);

const same = (l: BagLine, productId: string, variantId: string) =>
  l.productId === productId && l.variantId === variantId;

/** Only keep lines that still point at a real, in-stock variant. */
function sanitize(lines: unknown): BagLine[] {
  if (!Array.isArray(lines)) return [];
  return lines.flatMap((l): BagLine[] => {
    if (!l || typeof l !== "object") return [];
    const { id, productId, variantId, qty } = l as BagLine;
    const p = typeof productId === "string" ? getProduct(productId) : undefined;
    const v = p && typeof variantId === "string" ? getVariant(p, variantId) : undefined;
    if (!v || !v.inStock || !Number.isInteger(qty) || qty < 1) return [];
    return [{ id: typeof id === "string" ? id : lineId(), productId, variantId, qty: Math.min(qty, MAX_QTY) }];
  });
}

/**
 * The bag. Persisted to localStorage so it survives refreshes and restarts.
 *
 * Note on coupons: we store only the code. Whether it currently applies (and
 * for how much) is derived from the lines on every render, so it can never go
 * stale. If the bag drops below a coupon's minimum the coupon stays attached
 * but "paused", and the bag says exactly how much to add to get it back.
 */
export const useBag = create<BagState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      wishlist: [],

      add: (productId, variantId, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => same(l, productId, variantId));
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                same(l, productId, variantId) ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { id: lineId(), productId, variantId, qty: Math.min(qty, MAX_QTY) }] };
        }),

      setQty: (productId, variantId, qty) =>
        set((s) => ({
          lines: s.lines.map((l) =>
            same(l, productId, variantId) ? { ...l, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : l,
          ),
        })),

      remove: (productId, variantId) => {
        const index = get().lines.findIndex((l) => same(l, productId, variantId));
        if (index < 0) return null;
        const line = get().lines[index]!;
        set((s) => ({ lines: s.lines.filter((_, i) => i !== index) }));
        return { line, index };
      },

      restore: ({ line, index }) =>
        set((s) => {
          if (s.lines.some((l) => same(l, line.productId, line.variantId))) return s;
          const lines = [...s.lines];
          lines.splice(Math.min(index, lines.length), 0, line);
          return { lines };
        }),

      changeVariant: (productId, from, to) =>
        set((s) => {
          if (from === to) return s;
          const source = s.lines.find((l) => same(l, productId, from));
          if (!source) return s;
          const target = s.lines.find((l) => same(l, productId, to));
          if (target) {
            // Switching to a size that's already in the bag merges the two lines.
            return {
              lines: s.lines
                .filter((l) => !same(l, productId, from))
                .map((l) => (same(l, productId, to) ? { ...l, qty: Math.min(l.qty + source.qty, MAX_QTY) } : l)),
            };
          }
          return { lines: s.lines.map((l) => (same(l, productId, from) ? { ...l, variantId: to } : l)) };
        }),

      moveToWishlist: (productId, variantId) => {
        const removed = get().remove(productId, variantId);
        if (removed && !get().wishlist.includes(productId)) {
          set((s) => ({ wishlist: [...s.wishlist, productId] }));
        }
        return removed;
      },

      toggleWishlist: (productId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(productId)
            ? s.wishlist.filter((id) => id !== productId)
            : [...s.wishlist, productId],
        })),

      applyCoupon: (code) => set({ couponCode: code.toUpperCase() }),
      removeCoupon: () => set({ couponCode: null }),
      clear: () => set({ lines: [], couponCode: null }),
    }),
    {
      name: "teekha.bag",
      version: 1,
      partialize: (s) => ({ lines: s.lines, couponCode: s.couponCode, wishlist: s.wishlist }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<BagState>;
        return {
          ...current,
          lines: sanitize(p.lines),
          couponCode: typeof p.couponCode === "string" ? p.couponCode : null,
          wishlist: Array.isArray(p.wishlist) ? p.wishlist.filter((id) => typeof id === "string" && getProduct(id)) : [],
        };
      },
    },
  ),
);

// Keep several open tabs in sync: a change in one shows up in the others.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === "teekha.bag") void useBag.persist.rehydrate();
  });
}
