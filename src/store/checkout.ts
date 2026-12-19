import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SAVED_ADDRESSES } from "../data/checkout";
import type { Address, PlacedOrder } from "../types";

/** What we remember about how you last paid. Never card numbers or CVVs. */
export type LastMethod =
  | { kind: "upi"; app?: string }
  | { kind: "card"; savedCardId?: string }
  | { kind: "netbanking"; bank?: string }
  | { kind: "cod" };

interface CheckoutState {
  addresses: Address[];
  selectedAddressId: string;
  slotId: string | null;
  lastMethod: LastMethod | null;
  lastOrder: PlacedOrder | null;
  addAddress: (a: Omit<Address, "id">) => Address;
  selectAddress: (id: string) => void;
  selectSlot: (id: string) => void;
  rememberMethod: (m: LastMethod) => void;
  setLastOrder: (o: PlacedOrder | null) => void;
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      addresses: SAVED_ADDRESSES,
      selectedAddressId: SAVED_ADDRESSES[0]!.id,
      slotId: null,
      lastMethod: null,
      lastOrder: null,
      addAddress: (a) => {
        const address = { ...a, id: `addr-${Date.now().toString(36)}` };
        set((s) => ({ addresses: [...s.addresses, address], selectedAddressId: address.id }));
        return address;
      },
      selectAddress: (id) => set({ selectedAddressId: id }),
      selectSlot: (id) => set({ slotId: id }),
      rememberMethod: (m) => set({ lastMethod: m }),
      setLastOrder: (o) => set({ lastOrder: o }),
    }),
    { name: "teekha.checkout", version: 1 },
  ),
);
