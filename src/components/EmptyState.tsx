import type { ReactNode } from "react";
import s from "./EmptyState.module.css";

interface Props {
  art?: ReactNode;
  title: string;
  body: ReactNode;
  action?: ReactNode;
  /** h1 when the empty state is the whole page; h2 when it sits under a page heading. */
  level?: 1 | 2;
}

export function EmptyState({ art, title, body, action, level = 1 }: Props) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <section className={s.empty}>
      {art && <div className={s.art}>{art}</div>}
      <Heading className={s.title}>{title}</Heading>
      <p className={s.body}>{body}</p>
      {action && <div className={s.action}>{action}</div>}
    </section>
  );
}

/** A sad, empty sauce bottle. */
export function EmptyBottle() {
  return (
    <svg viewBox="0 0 120 150" width="120" aria-hidden="true">
      <ellipse cx="60" cy="142" rx="38" ry="5" fill="rgb(0 0 0 / 10%)" />
      <rect x="44" y="6" width="32" height="18" rx="3" fill="var(--ink)" />
      <path
        d="M36 50c0-8 8-10 8-18V24h32v8c0 8 8 10 8 18v80a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V50Z"
        fill="#fff"
        stroke="var(--ink)"
        strokeWidth="3"
      />
      <path d="M39 124h42v6a5 5 0 0 1-5 5H44a5 5 0 0 1-5-5v-6Z" fill="var(--chilli)" opacity=".85" />
      <circle cx="52" cy="82" r="3" fill="var(--ink)" />
      <circle cx="68" cy="82" r="3" fill="var(--ink)" />
      <path d="M52 98c4-4 12-4 16 0" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
