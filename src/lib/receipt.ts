import type { PlacedOrder } from "../types";
import { formatDate, formatDateTime } from "./dates";
import { formatINR } from "./money";
import { describeMethod } from "./payments";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function receiptText(o: PlacedOrder): string {
  const lines = [
    `Teekha · Order ${o.id}`,
    `Placed ${formatDateTime(o.placedAt)}`,
    "",
    ...o.lines.map((l) => `${l.qty} × ${l.name} (${l.variantLabel})  ${formatINR(l.unitPrice * l.qty)}`),
    "",
    `Total MRP        ${formatINR(o.totals.totalMrp)}`,
    `Discount         −${formatINR(o.totals.productDiscount)}`,
    `Coupon${o.couponCode ? ` (${o.couponCode})` : ""}  −${formatINR(o.totals.couponDiscount)}`,
    `Delivery         ${o.totals.deliveryFee ? formatINR(o.totals.deliveryFee) : "Free"}`,
    `Amount ${o.method.kind === "cod" ? "due on delivery" : "paid"}  ${formatINR(o.totals.payable)}`,
    "",
    `Payment: ${describeMethod(o.method)}`,
    `Arriving ${formatDate(o.deliverBy)}, ${o.slotLabel}`,
  ];
  return lines.join("\n");
}

/** A standalone HTML receipt, downloaded as a file. Opens in any browser. */
export function downloadReceipt(o: PlacedOrder) {
  const rows = o.lines
    .map((l) => `<tr><td>${l.qty} × ${esc(l.name)} <small>${esc(l.variantLabel)}</small></td><td>${formatINR(l.unitPrice * l.qty)}</td></tr>`)
    .join("");
  const html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><title>Receipt ${o.id}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:520px;margin:40px auto;padding:0 20px;color:#1b1511}
h1{font-size:28px;margin:0}table{width:100%;border-collapse:collapse;margin:16px 0}td{padding:6px 0;border-bottom:1px dashed #ccc}
td:last-child{text-align:right}small{color:#6a5d50}.t td{font-weight:700;border-bottom:0;font-size:18px}.m{color:#6a5d50}</style></head>
<body><h1>Teekha</h1><p class="m">Order ${o.id} · ${esc(formatDateTime(o.placedAt))}</p>
<table>${rows}
<tr><td>Total MRP</td><td>${formatINR(o.totals.totalMrp)}</td></tr>
<tr><td>Discount on MRP</td><td>−${formatINR(o.totals.productDiscount)}</td></tr>
<tr><td>Coupon${o.couponCode ? ` (${o.couponCode})` : ""}</td><td>−${formatINR(o.totals.couponDiscount)}</td></tr>
<tr><td>Delivery</td><td>${o.totals.deliveryFee ? formatINR(o.totals.deliveryFee) : "Free"}</td></tr>
<tr class="t"><td>Amount ${o.method.kind === "cod" ? "due on delivery" : "paid"}</td><td>${formatINR(o.totals.payable)}</td></tr></table>
<p><b>Payment</b><br>${esc(describeMethod(o.method))}</p>
<p><b>Delivering to</b><br>${esc(o.address.name)}<br>${esc(o.address.line1)}${o.address.line2 ? ", " + esc(o.address.line2) : ""}<br>${esc(o.address.city)}, ${esc(o.address.state)} ${o.address.pincode}</p>
<p><b>Arriving</b><br>${esc(formatDate(o.deliverBy))}, ${esc(o.slotLabel)}</p>
<p class="m">This is a mock order from a demo store. No payment was made.</p></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `teekha-receipt-${o.id}.html` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
