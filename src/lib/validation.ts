import type { CardBrand } from "../types";

/* ---------- UPI ---------- */

const VPA = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

export function validateVpa(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter your UPI ID.";
  if (!v.includes("@")) return "A UPI ID has an @, like name@okhdfc.";
  if (!VPA.test(v)) return "That doesn't look like a UPI ID. It should look like name@bank.";
  return null;
}

/* ---------- Cards ---------- */

export const digitsOnly = (s: string) => s.replace(/\D/g, "");

export function detectBrand(raw: string): CardBrand {
  const n = digitsOnly(raw);
  if (/^4/.test(n)) return "visa";
  // Mastercard: 51–55, and the 2221–2720 range.
  if (/^5[1-5]/.test(n)) return "mastercard";
  const four = Number(n.slice(0, 4));
  if (n.length >= 4 && four >= 2221 && four <= 2720) return "mastercard";
  // RuPay: 60, 65, 81, 82, 508, 353, 356.
  if (/^(60|65|81|82|508|353|356)/.test(n)) return "rupay";
  return "unknown";
}

/** "4242424242424242" → "4242 4242 4242 4242" (max 16 digits). */
export function formatCardNumber(raw: string): string {
  return digitsOnly(raw).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function luhn(num: string): boolean {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

export function validateCardNumber(raw: string): string | null {
  const n = digitsOnly(raw);
  if (!n) return "Enter your card number.";
  if (n.length < 16) return "Card numbers have 16 digits.";
  if (detectBrand(n) === "unknown") return "We accept Visa, Mastercard and RuPay cards.";
  if (!luhn(n)) return "That card number isn't valid. Check for a typo.";
  return null;
}

/** Typing "0827" gives "08/27"; typing "9" gives "09/" for you. */
export function formatExpiry(raw: string, prev = ""): string {
  let d = digitsOnly(raw);
  // A month can't start with 2–9, so "9" means "09" (typed or pasted).
  if (d.length > 0 && Number(d[0]) > 1) d = `0${d}`;
  d = d.slice(0, 4);
  const deleting = raw.length < prev.length;
  if (d.length >= 3) return `${d.slice(0, 2)}/${d.slice(2)}`;
  if (d.length === 2 && !deleting) return `${d}/`;
  return d;
}

export function validateExpiry(raw: string, now = new Date()): string | null {
  const m = /^(\d{2})\/(\d{2})$/.exec(raw.trim());
  if (!raw.trim()) return "Enter the expiry date.";
  if (!m) return "Use the MM/YY format, like 08/29.";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "The month should be between 01 and 12.";
  // A card is valid through the last day of its expiry month.
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;
  if (year < curYear || (year === curYear && month < curMonth)) return "This card has expired.";
  if (year > curYear + 20) return "Check the expiry year.";
  return null;
}

export function validateCvv(raw: string): string | null {
  if (!raw) return "Enter the CVV.";
  if (!/^\d{3}$/.test(raw)) return "The CVV is the 3 digits on the back of your card.";
  return null;
}

export function validateCardName(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter the name on the card.";
  if (!/^[a-zA-Z][a-zA-Z .'-]{1,49}$/.test(v)) return "Use letters only, as printed on the card.";
  return null;
}

/* ---------- Address ---------- */

export function validatePhone(raw: string): string | null {
  const d = digitsOnly(raw);
  if (!d) return "Enter a mobile number.";
  if (d.length !== 10) return "Mobile numbers have 10 digits.";
  if (!/^[6-9]/.test(d)) return "Indian mobile numbers start with 6, 7, 8 or 9.";
  return null;
}

export function validatePincode(raw: string): string | null {
  const d = raw.trim();
  if (!d) return "Enter a pincode.";
  if (!/^\d{6}$/.test(d)) return "Pincodes have 6 digits.";
  if (d.startsWith("0")) return "Pincodes don't start with 0.";
  return null;
}

export function required(label: string) {
  return (raw: string): string | null => (raw.trim() ? null : `Enter ${label}.`);
}
