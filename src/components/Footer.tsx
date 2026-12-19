import { MAKER_NAME } from "../config";
import s from "./Footer.module.css";

/** Pinned to the bottom of every screen, always visible. */
export function Footer() {
  return (
    <footer className={s.footer}>
      <p>
        Made with <span role="img" aria-label="love">❤️</span> by {MAKER_NAME}
      </p>
    </footer>
  );
}
