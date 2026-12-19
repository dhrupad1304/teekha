const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
});

/** "10 Nov 2026" */
export const formatDate = (d: Date | string) => dateFmt.format(new Date(d));
/** "Mon, 22 Dec" */
export const formatDay = (d: Date | string) => dayFmt.format(new Date(d));
/** "19 Dec 2026, 4:05 pm" */
export const formatDateTime = (d: Date | string) => dateTimeFmt.format(new Date(d));

/** Coupons are valid through the end of their expiry day, Indian time. */
export function endOfDayIST(isoDate: string): Date {
  return new Date(`${isoDate}T23:59:59.999+05:30`);
}

export function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}
