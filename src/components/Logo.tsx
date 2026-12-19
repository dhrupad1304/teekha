export function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <svg viewBox="0 0 150 36" height="32" aria-hidden="true" focusable="false">
      <g transform="translate(0 2)">
        <path d="M20 2c-1.5 2.5-1 4.5 1 6-5 .5-9.5 4.5-12 11S1.5 28.5-2 29.5c7 3 18 1.5 23.5-5.5S25 10 20 8c1-2 .5-4-1.5-6z" transform="translate(5 0)" fill="var(--chilli)" />
        <path d="M24 3c2-1.5 4.5-1.5 6.5 0" stroke="#5f9e4a" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <text
        x="40"
        y="27"
        fontFamily="var(--font-display)"
        fontWeight="800"
        fontSize="28"
        letterSpacing="-1"
        fill={inverted ? "var(--paper)" : "var(--ink)"}
        style={{ fontVariationSettings: '"wdth" 75' }}
      >
        TEEKHA<tspan fill="var(--turmeric)">.</tspan>
      </text>
    </svg>
  );
}
