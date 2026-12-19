import { discountPercent, formatINR } from "../lib/money";
import s from "./Price.module.css";

interface Props {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
}

/** Selling price, struck-through MRP and % off, read sensibly by screen readers. */
export function Price({ price, mrp, size = "md" }: Props) {
  const off = discountPercent(price, mrp);
  return (
    <span className={s.price} data-size={size}>
      <span className={`${s.now} num`}>
        <span className="visually-hidden">Price </span>
        {formatINR(price)}
      </span>
      {off > 0 && (
        <>
          <s className={`${s.mrp} num`}>
            <span className="visually-hidden">MRP </span>
            {formatINR(mrp)}
          </s>
          <span className={s.off}>{off}% off</span>
        </>
      )}
    </span>
  );
}
