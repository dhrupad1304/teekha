import { addDays, formatDay } from "../../lib/dates";

export interface Slot {
  id: string;
  date: Date;
  window: string;
  full: boolean;
}

const WINDOWS = ["9 am – 12 pm", "12 – 4 pm", "4 – 8 pm"];

/** Delivery slots for the next four days, starting two days out. */
export function buildSlots(now = new Date()): Array<{ day: string; date: Date; slots: Slot[] }> {
  return Array.from({ length: 4 }, (_, i) => {
    const date = addDays(now, i + 2);
    date.setHours(12, 0, 0, 0);
    const key = date.toISOString().slice(0, 10);
    return {
      day: formatDay(date),
      date,
      // Fake one sold-out slot so the "full" state exists.
      slots: WINDOWS.map((window, w) => ({ id: `${key}-${w}`, date, window, full: i === 0 && w === 0 })),
    };
  });
}
