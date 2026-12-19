import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { useBag } from "../store/bag";
import { useBagCount } from "../store/selectors";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import s from "./Header.module.css";

export function Header() {
  const count = useBagCount();
  const wishCount = useBag((st) => st.wishlist.length);
  const [bump, setBump] = useState(false);
  const prev = useRef(count);

  // Give the bag a little jolt whenever the count goes up.
  useEffect(() => {
    if (count > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 450);
      prev.current = count;
      return () => clearTimeout(t);
    }
    prev.current = count;
  }, [count]);

  return (
    <header className={s.header}>
      <div className={`page ${s.inner}`}>
        <Link to="/" className={s.brand} aria-label="Teekha, go to the shop">
          <Logo />
        </Link>
        <nav className={s.nav} aria-label="Main">
          <NavLink to="/?wishlist=1" className={s.iconLink} aria-label={`Wishlist, ${wishCount} saved`}>
            <Icon name="heart" size={22} />
            {wishCount > 0 && <span className={`${s.badge} ${s.badgeSoft}`} aria-hidden="true">{wishCount}</span>}
          </NavLink>
          <NavLink
            to="/bag"
            className={`${s.iconLink} ${s.bag}`}
            data-bump={bump || undefined}
            aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <Icon name="bag" size={22} />
            <span className={s.bagText}>Bag</span>
            <span className={`${s.badge} num`} aria-hidden="true" data-empty={count === 0 || undefined}>
              {count}
            </span>
          </NavLink>
        </nav>
      </div>
      {/* Announces count changes to screen readers without moving focus. */}
      <span className="visually-hidden" aria-live="polite">
        {count > 0 ? `${count} ${count === 1 ? "item" : "items"} in bag` : ""}
      </span>
    </header>
  );
}
