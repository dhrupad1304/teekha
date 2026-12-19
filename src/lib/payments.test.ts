import { describe, expect, it } from "vitest";
import { emptyDraft, paymentBlocker, toPaymentMethod, describeMethod, type PaymentDraft } from "./payments";

const NOW = new Date("2026-12-19");
const draft = (patch: (d: PaymentDraft) => void) => {
  const d = emptyDraft();
  patch(d);
  return d;
};

describe("paymentBlocker", () => {
  it("needs a method", () => {
    expect(paymentBlocker(emptyDraft(), 500, NOW)).toBe("Choose a payment method");
  });

  it("validates UPI app and UPI ID modes", () => {
    expect(paymentBlocker(draft((d) => (d.method = "upi")), 500, NOW)).toMatch(/Pick a UPI app/);
    expect(paymentBlocker(draft((d) => { d.method = "upi"; d.upi.app = "gpay"; }), 500, NOW)).toBeNull();
    expect(paymentBlocker(draft((d) => { d.method = "upi"; d.upi.mode = "vpa"; d.upi.vpa = "bad"; }), 500, NOW)).not.toBeNull();
    expect(paymentBlocker(draft((d) => { d.method = "upi"; d.upi.mode = "vpa"; d.upi.vpa = "me@ok"; }), 500, NOW)).toBeNull();
  });

  it("needs every new-card field to be valid", () => {
    const card = (n: string, e: string, c: string, name: string) =>
      draft((d) => {
        d.method = "card";
        d.card = { ...d.card, mode: "new", number: n, expiry: e, cvv: c, name };
      });
    expect(paymentBlocker(card("4242 4242 4242 4242", "08/29", "123", "Aarav Mehta"), 500, NOW)).toBeNull();
    expect(paymentBlocker(card("4242 4242 4242 4241", "08/29", "123", "Aarav"), 500, NOW)).toMatch(/isn't valid/);
    expect(paymentBlocker(card("4242 4242 4242 4242", "08/25", "123", "Aarav"), 500, NOW)).toMatch(/expired/);
    expect(paymentBlocker(card("4242 4242 4242 4242", "08/29", "1", "Aarav"), 500, NOW)).toMatch(/CVV/);
    expect(paymentBlocker(card("4242 4242 4242 4242", "08/29", "123", ""), 500, NOW)).toMatch(/name/);
  });

  it("asks for CVV on a saved card", () => {
    const d = draft((x) => (x.method = "card"));
    expect(paymentBlocker(d, 500, NOW)).toMatch(/CVV/);
    d.card.savedCvv = "321";
    expect(paymentBlocker(d, 500, NOW)).toBeNull();
  });

  it("only allows a known bank", () => {
    expect(paymentBlocker(draft((d) => { d.method = "netbanking"; d.bank = "HDFC Bank"; }), 500, NOW)).toBeNull();
    expect(paymentBlocker(draft((d) => { d.method = "netbanking"; d.bank = "Fake Bank"; }), 500, NOW)).not.toBeNull();
  });

  it("allows cash on delivery only under ₹5,000", () => {
    const cod = draft((d) => (d.method = "cod"));
    expect(paymentBlocker(cod, 4999, NOW)).toBeNull();
    expect(paymentBlocker(cod, 5000, NOW)).toMatch(/under ₹5,000/);
  });
});

describe("toPaymentMethod", () => {
  it("keeps only masked card data", () => {
    const d = draft((x) => {
      x.method = "card";
      x.card = { ...x.card, mode: "new", number: "5555 5555 5555 4444", expiry: "08/29", cvv: "123", name: "A" };
    });
    const m = toPaymentMethod(d);
    expect(m).toEqual({ kind: "card", brand: "mastercard", last4: "4444", saved: false });
    expect(JSON.stringify(m)).not.toContain("123");
    expect(describeMethod(m)).toBe("Mastercard card ending 4444");
  });
});
