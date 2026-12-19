import { useEffect, useMemo, useState } from "react";
import { useCheckout } from "../../store/checkout";
import { buildSlots, type Slot } from "./slots";
import s from "./Checkout.module.css";

export function useSlots() {
  const slots = useMemo(() => buildSlots(), []);
  const { slotId, selectSlot } = useCheckout();
  const all = useMemo(() => slots.flatMap((d) => d.slots), [slots]);
  const current = all.find((x) => x.id === slotId && !x.full);
  // A remembered slot from an earlier visit may be in the past now; fall back to the first open one.
  useEffect(() => {
    if (!current) selectSlot(all.find((x) => !x.full)!.id);
  }, [current, all, selectSlot]);
  return { days: slots, selected: current ?? all.find((x) => !x.full)!, select: selectSlot };
}

export function SlotPicker({ days, selected, select }: { days: ReturnType<typeof buildSlots>; selected: Slot; select: (id: string) => void }) {
  const [day, setDay] = useState(() => Math.max(0, days.findIndex((d) => d.slots.some((x) => x.id === selected.id))));
  const active = days[day]!;

  return (
    <section className={s.section} aria-labelledby="slot-h">
      <div className={s.sectionHead}>
        <h2 id="slot-h" className={s.sectionTitle}>
          <span className={s.stepNo}>2</span> Delivery slot
        </h2>
      </div>
      <div className={s.days} role="tablist" aria-label="Delivery day">
        {days.map((d, i) => (
          <button
            key={d.day}
            type="button"
            role="tab"
            aria-selected={i === day}
            className={s.day}
            onClick={() => setDay(i)}
          >
            {i === 0 ? <><span className={s.dayTop}>Earliest</span>{d.day}</> : d.day}
          </button>
        ))}
      </div>
      <fieldset className={s.bare}>
        <legend className="visually-hidden">Time window on {active.day}</legend>
        <div className={s.windows}>
          {active.slots.map((slot) => (
            <label key={slot.id} className={s.window} data-full={slot.full || undefined}>
              <input
                type="radio"
                name="slot"
                checked={selected.id === slot.id}
                disabled={slot.full}
                onChange={() => select(slot.id)}
              />
              <span>
                {slot.window}
                {slot.full && <small> · Full</small>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
