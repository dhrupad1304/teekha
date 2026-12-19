const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹1,299 · ₹12,499 · ₹1,24,999 (Indian digit grouping). */
export function formatINR(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return `${sign}₹${inr.format(Math.abs(Math.round(amount)))}`;
}

export function discountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
