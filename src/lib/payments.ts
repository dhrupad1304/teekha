import { ALL_BANKS, COD_LIMIT, SAVED_CARDS, UPI_APPS } from "../data/checkout";
import type { PaymentMethod } from "../types";
import { formatINR } from "./money";
import {
  detectBrand, digitsOnly, validateCardName, validateCardNumber, validateCvv, validateExpiry, validateVpa,
} from "./validation";

export type MethodKind = PaymentMethod["kind"];

/**
 * Everything typed into the payment form. Lives only in React state for the
 * life of the checkout screen; card fields are never persisted anywhere.
 */
export interface PaymentDraft {
  method: MethodKind | null;
  upi: { mode: "app" | "vpa"; app: string | null; vpa: string };
  card: { mode: "saved" | "new"; savedId: string | null; savedCvv: string; number: string; expiry: string; cvv: string; name: string };
  bank: string | null;
}

export const emptyDraft = (): PaymentDraft => ({
  method: null,
  upi: { mode: "app", app: null, vpa: "" },
  card: { mode: SAVED_CARDS.length ? "saved" : "new", savedId: SAVED_CARDS[0]?.id ?? null, savedCvv: "", number: "", expiry: "", cvv: "", name: "" },
  bank: null,
});

export const codAllowed = (payable: number) => payable < COD_LIMIT;

/** Why the Pay button is disabled, in words, or null when it's good to go. */
export function paymentBlocker(d: PaymentDraft, payable: number, now = new Date()): string | null {
  switch (d.method) {
    case null:
      return "Choose a payment method";
    case "upi":
      if (d.upi.mode === "app") return d.upi.app ? null : "Pick a UPI app or enter your UPI ID";
      return validateVpa(d.upi.vpa);
    case "card":
      if (d.card.mode === "saved") {
        if (!d.card.savedId) return "Pick a saved card";
        return validateCvv(d.card.savedCvv) && "Enter the CVV for your saved card";
      }
      return (
        validateCardNumber(d.card.number) ??
        validateExpiry(d.card.expiry, now) ??
        validateCvv(d.card.cvv) ??
        validateCardName(d.card.name)
      );
    case "netbanking":
      return d.bank && ALL_BANKS.includes(d.bank) ? null : "Choose your bank";
    case "cod":
      return codAllowed(payable) ? null : `Cash on delivery is only for orders under ${formatINR(COD_LIMIT)}`;
  }
}

/** A safe summary of how the order was paid (masked, nothing sensitive). */
export function toPaymentMethod(d: PaymentDraft): PaymentMethod {
  switch (d.method) {
    case "upi":
      return d.upi.mode === "app"
        ? { kind: "upi", app: UPI_APPS.find((a) => a.id === d.upi.app)?.name }
        : { kind: "upi", vpa: d.upi.vpa.trim().toLowerCase() };
    case "card": {
      if (d.card.mode === "saved") {
        const c = SAVED_CARDS.find((x) => x.id === d.card.savedId)!;
        return { kind: "card", brand: c.brand, last4: c.last4, saved: true };
      }
      const n = digitsOnly(d.card.number);
      return { kind: "card", brand: detectBrand(n), last4: n.slice(-4), saved: false };
    }
    case "netbanking":
      return { kind: "netbanking", bank: d.bank! };
    default:
      return { kind: "cod" };
  }
}

const BRAND_NAME = { visa: "Visa", mastercard: "Mastercard", rupay: "RuPay", unknown: "Card" } as const;

export function describeMethod(m: PaymentMethod): string {
  switch (m.kind) {
    case "upi":
      return m.app ? `UPI · ${m.app}` : `UPI · ${m.vpa}`;
    case "card":
      return `${BRAND_NAME[m.brand]} card ending ${m.last4}`;
    case "netbanking":
      return `Net banking · ${m.bank}`;
    case "cod":
      return "Cash on delivery";
  }
}

/* ---------- Mock gateway ---------- */

export const FAIL_VPA = "fail@upi";
export const FAIL_CARD = "4000000000000002";

export type ChargeResult = { ok: true; reference: string } | { ok: false; message: string };

/**
 * Pretends to talk to a payment gateway. Deterministic failures let you test
 * the unhappy path: UPI ID fail@upi, or card 4000 0000 0000 0002.
 */
export function mockCharge(d: PaymentDraft, delayMs = 2200): Promise<ChargeResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (d.method === "upi" && d.upi.mode === "vpa" && d.upi.vpa.trim().toLowerCase() === FAIL_VPA) {
        resolve({ ok: false, message: "Your bank declined this UPI request. No money was taken." });
      } else if (d.method === "card" && d.card.mode === "new" && digitsOnly(d.card.number) === FAIL_CARD) {
        resolve({ ok: false, message: "Your card was declined by the issuing bank. No money was taken." });
      } else {
        resolve({ ok: true, reference: `PAY${Date.now().toString(36).toUpperCase()}` });
      }
    }, delayMs);
  });
}

export function newOrderId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `TK-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}
