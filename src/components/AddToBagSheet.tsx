import { useState } from "react";
import { useNavigate } from "react-router";
import { defaultVariant, getVariant } from "../lib/catalog";
import { formatINR } from "../lib/money";
import { MAX_QTY, useBag } from "../store/bag";
import { toast } from "../store/toast";
import type { Product } from "../types";
import { HeatMeter } from "./HeatMeter";
import { Icon } from "./Icon";
import { Price } from "./Price";
import { ProductArt } from "./ProductArt";
import { QtyStepper } from "./QtyStepper";
import { Sheet } from "./Sheet";
import s from "./AddToBagSheet.module.css";

interface Props {
  product: Product | null;
  onClose: () => void;
}

export function AddToBagSheet({ product, onClose }: Props) {
  return (
    <Sheet open={!!product} onClose={onClose} title={product ? `Add ${product.name}` : "Add to bag"} hideTitle>
      {/* Keyed so the picker resets to the default size for each product. */}
      {product && <AddForm key={product.id} product={product} onDone={onClose} />}
    </Sheet>
  );
}

function AddForm({ product, onDone }: { product: Product; onDone: () => void }) {
  const add = useBag((s) => s.add);
  const lines = useBag((s) => s.lines);
  const navigate = useNavigate();
  const [variantId, setVariantId] = useState(defaultVariant(product).id);
  const [qty, setQty] = useState(1);
  const variant = getVariant(product, variantId)!;
  const already = lines.find((l) => l.productId === product.id && l.variantId === variantId)?.qty ?? 0;
  const room = MAX_QTY - already;

  const submit = () => {
    add(product.id, variantId, Math.min(qty, room));
    onDone();
    toast(`${product.name} (${variant.label}) added to your bag`, {
      tone: "success",
      action: { label: "View bag", run: () => navigate("/bag") },
    });
  };

  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (room > 0) submit();
      }}
    >
      <div className={s.top} style={{ "--tile": product.art.body } as React.CSSProperties}>
        <div className={s.art}>
          <ProductArt product={product} />
        </div>
        <div className={s.meta}>
          <p className="kicker">{product.brand}</p>
          <h2 className={s.name}>{product.name}</h2>
          <HeatMeter level={product.heat} />
          <p className={`${s.shu} mono`}>{product.scoville.toLocaleString("en-IN")} SHU</p>
        </div>
      </div>

      <p className={s.desc}>{product.description}</p>

      <div className={s.variants} role="group" aria-labelledby="size-legend">
        <p id="size-legend" className={s.legend}>Choose a size</p>
        <div className={s.options}>
          {product.variants.map((v) => (
            <label key={v.id} className={s.opt} data-disabled={!v.inStock || undefined}>
              <input
                type="radio"
                name={`size-${product.id}`}
                value={v.id}
                checked={variantId === v.id}
                disabled={!v.inStock}
                onChange={() => {
                  setVariantId(v.id);
                  setQty(1);
                }}
              />
              <span className={s.chip}>
                <span className={s.size}>{v.label}</span>
                {v.inStock ? <Price price={v.price} mrp={v.mrp} size="sm" /> : <span className={s.sold}>Sold out</span>}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className={s.actions}>
        <QtyStepper value={qty} onChange={setQty} label={product.name} max={Math.max(1, room)} />
        <button type="submit" className="btn btn--primary" disabled={room <= 0} style={{ flex: 1 }}>
          <Icon name="bag" size={18} />
          {room <= 0 ? "Max in bag" : <>Add · <span className="num">{formatINR(variant.price * qty)}</span></>}
        </button>
      </div>
      {already > 0 && (
        <p className={s.note}>
          You have {already} of this size in your bag{room <= 0 ? `, the most we allow per order` : ""}.
        </p>
      )}
    </form>
  );
}
