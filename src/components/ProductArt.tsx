import type { Product } from "../types";

/**
 * Every product is drawn, not photographed: the shape comes from the vessel
 * type and the colours from the catalogue, so the shelf looks consistent and
 * no image can 404. "back" shows the spec label (Scoville + notes).
 */

function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    if (cur && (cur + " " + word).length > max) {
      lines.push(cur);
      cur = word;
    } else cur = cur ? `${cur} ${word}` : word;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

const VESSELS = {
  bottle: {
    body: "M70 72c0-10 10-14 10-24V30h40v18c0 10 10 14 10 24v122a12 12 0 0 1-12 12H82a12 12 0 0 1-12-12V72Z",
    cap: "M78 10h44v24H78z",
    label: { x: 70, y: 96, w: 60, h: 86 },
    capRound: 4,
  },
  jar: {
    body: "M46 70h108a10 10 0 0 1 10 10v108a16 16 0 0 1-16 16H52a16 16 0 0 1-16-16V80a10 10 0 0 1 10-10Z",
    cap: "M42 40h116v30H42z",
    label: { x: 36, y: 100, w: 128, h: 74 },
    capRound: 6,
  },
  tin: {
    body: "M44 56h112v136c0 8-25 14-56 14s-56-6-56-14V56Z",
    cap: "M44 44c0-8 25-14 56-14s56 6 56 14v12c0 8-25 14-56 14s-56-6-56-14V44Z",
    label: { x: 44, y: 92, w: 112, h: 80 },
    capRound: 0,
  },
  pouch: {
    body: "M50 40h100l6 150c0 10-6 16-16 16H60c-10 0-16-6-16-16l6-150Z",
    cap: "M50 40h100v16H50z",
    label: { x: 56, y: 84, w: 88, h: 96 },
    capRound: 2,
  },
  packet: {
    // A puffed-up chip packet with crimped seals top and bottom.
    body: "M38 36Q100 24 162 36L168 184Q100 198 32 184Z",
    cap: "",
    label: { x: 46, y: 66, w: 108, h: 100 },
    capRound: 0,
  },
} as const;

/** Zig-zag seal strip for chip packets. */
function crimp(y: number, x0: number, x1: number) {
  let d = `M${x0} ${y}`;
  for (let x = x0; x < x1; x += 8) d += `l4 6l4 -6`;
  return `${d}V${y - 10}H${x0}Z`;
}

interface Props {
  product: Product;
  side?: "front" | "back";
  className?: string;
}

export function ProductArt({ product, side = "front", className }: Props) {
  const { art, name, brand, heat, scoville, notes } = product;
  const v = VESSELS[art.vessel];
  const L = v.label;
  const cx = L.x + L.w / 2;
  const narrow = L.w < 80;
  const nameLines = wrap(name.toUpperCase(), narrow ? 8 : 13);
  const nameSize = narrow ? 10.5 : 13;

  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true" focusable="false">
      {/* ground shadow */}
      <ellipse cx="100" cy="210" rx="62" ry="6" fill="rgb(0 0 0 / 14%)" />
      {art.vessel === "packet" ? (
        <>
          <path d={v.body} fill={art.body} />
          <path d={crimp(36, 38, 162)} fill={art.cap} />
          <path d={crimp(196, 32, 168)} fill={art.cap} />
          {/* a burst of colour behind the label, like real snack packaging */}
          <circle cx="100" cy="118" r="62" fill="rgb(255 255 255 / 14%)" />
        </>
      ) : art.vessel === "tin" ? (
        <>
          <path d={v.body} fill={art.body} />
          <path d={v.cap} fill={art.cap} />
          <ellipse cx="100" cy="44" rx="56" ry="14" fill="rgb(255 255 255 / 12%)" />
        </>
      ) : (
        <>
          <rect
            x={art.vessel === "bottle" ? 78 : art.vessel === "jar" ? 42 : 50}
            y={art.vessel === "bottle" ? 10 : 40}
            width={art.vessel === "bottle" ? 44 : art.vessel === "jar" ? 116 : 100}
            height={art.vessel === "bottle" ? 24 : art.vessel === "jar" ? 30 : 16}
            rx={v.capRound}
            fill={art.cap}
          />
          <path d={v.body} fill={art.body} />
          {art.vessel === "jar" && (
            <path d="M42 52h116M42 60h116" stroke="rgb(255 255 255 / 18%)" strokeWidth="2" />
          )}
          {art.vessel === "pouch" && <path d="M54 62h92" stroke="rgb(0 0 0 / 25%)" strokeWidth="2" strokeDasharray="4 3" />}
        </>
      )}

      {/* label */}
      <rect
        x={L.x}
        y={L.y}
        width={L.w}
        height={L.h}
        fill={art.label}
        rx={art.vessel === "tin" ? 0 : art.vessel === "packet" ? 14 : 4}
      />

      {side === "front" ? (
        <g fill={art.ink} textAnchor="middle" fontFamily="var(--font-display)">
          <text x={cx} y={L.y + 14} fontSize={narrow ? 4.6 : 6.5} fontFamily="var(--font-mono)" letterSpacing={narrow ? 0.2 : 0.8}>
            {brand.toUpperCase().slice(0, 22)}
          </text>
          {nameLines.map((line, i) => (
            <text
              key={i}
              x={cx}
              y={L.y + 30 + i * (nameSize + 1)}
              fontSize={nameSize}
              fontWeight="800"
              style={{ fontVariationSettings: '"wdth" 75' }}
            >
              {line}
            </text>
          ))}
          <g transform={`translate(${cx - heat * 5.5} ${L.y + L.h - 16})`}>
            {Array.from({ length: heat }, (_, i) => (
              <path
                key={i}
                transform={`translate(${i * 11} 0)`}
                d="M7 1c-1 1-1 2 0 3-3 0-5 3-6 6 3 1 6 0 7-3 1-2 0-4-1-6Z"
                fill={art.ink}
              />
            ))}
          </g>
        </g>
      ) : (
        <g fill={art.ink} fontFamily="var(--font-mono)" textAnchor="middle">
          <text x={cx} y={L.y + 13} fontSize="6" letterSpacing="0.8">SCOVILLE</text>
          <text x={cx} y={L.y + 30} fontSize={narrow ? 11 : 15} fontWeight="700">
            {scoville.toLocaleString("en-IN")}
          </text>
          <line x1={L.x + 8} x2={L.x + L.w - 8} y1={L.y + 37} y2={L.y + 37} stroke={art.ink} strokeWidth="0.8" />
          {notes.slice(0, 3).map((n, i) => (
            <text key={n} x={cx} y={L.y + 49 + i * 10} fontSize={narrow ? 5.2 : 6.5}>
              {n.slice(0, narrow ? 16 : 26)}
            </text>
          ))}
        </g>
      )}

      {/* glass highlight */}
      <path
        d={art.vessel === "bottle" ? "M78 80v100" : art.vessel === "jar" ? "M48 84v96" : art.vessel === "tin" ? "M54 64v120" : art.vessel === "packet" ? "M46 50l-4 120" : "M60 70l-3 110"}
        stroke="rgb(255 255 255 / 28%)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
