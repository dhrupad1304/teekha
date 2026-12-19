import { Link } from "react-router";
import s from "./Steps.module.css";

const STEPS = [
  { id: "bag", label: "Bag", to: "/bag" },
  { id: "coupons", label: "Offers", to: "/coupons" },
  { id: "checkout", label: "Pay", to: "/checkout" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

/** Where you are in the flow. Earlier steps are links; later ones aren't. */
export function Steps({ current }: { current: StepId }) {
  const idx = STEPS.findIndex((st) => st.id === current);
  return (
    <nav aria-label="Checkout progress" className={s.steps}>
      <ol>
        {STEPS.map((st, i) => {
          const state = i < idx ? "done" : i === idx ? "current" : "todo";
          return (
            <li key={st.id} data-state={state}>
              {state === "done" ? (
                <Link to={st.to}>
                  <span className={s.n}>{i + 1}</span>
                  {st.label}
                </Link>
              ) : (
                <span aria-current={state === "current" ? "step" : undefined}>
                  <span className={s.n}>{i + 1}</span>
                  {st.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
