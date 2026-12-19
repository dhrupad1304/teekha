# Thought process

> Draft: rewrite this in your own words before submitting. Every decision here should be one you can defend in the review call.

## The store

Teekha sells Indian heat: hot sauces, chilli oils, achaar, spice rubs, and spicy snacks like ghost-pepper chips, Ratlami sev and masala makhana. I wanted products with real variants (bottle and jar sizes priced differently), a natural extra filter (heat), and a personality the UI could lean into. A chilli shop gets to be loud.

## Design direction

**The shop is loud; checkout is calm.**

- **Palette.** Chilli-leaf green, chilli red and turmeric on warm white. Green carries the brand and the trust moments (checkout, success); red is only for the primary action; turmeric marks deals and savings. The shop page adds pop colours (pink, lime, mango, grape, blue) for category tiles and badges. They are decoration only, never text colours, and each pairing passes contrast checks.
- **Type.** Bricolage Grotesque, squeezed to its condensed width for big uppercase headlines, normal width for body text. JetBrains Mono for the "spec label" details: brands, Scoville numbers, coupon codes, section kickers.
- **Shapes.** Thick ink outlines and hard offset shadows on cards and buttons in the shop. Discount badges are starbursts; coupons are tickets with a perforated edge and notches.
- **The shop page is meant to feel like a snack aisle:** a scrolling offers ticker, a hero with floating products and a spinning "new snacks" badge, and big "Shop by craving" category tiles in loud colours.
- **The heat scale** is the signature element: a five-step bar in the hero (Mild → Unholy) that works as a filter. The same scale shows up as a small meter on every card.
- **Products are drawn, not photographed.** Each one is an SVG built from its vessel type (bottle, jar, tin, pouch, chip packet) and its colours in the catalogue, so the shelf looks consistent and no image can break. Hovering a card (or swiping it on a phone) turns the bottle to its back label, with the Scoville rating and tasting notes.
- **Checkout drops the theatrics.** Thin borders, soft shadows, more space, a green trust line, and a test-mode note that tells you exactly which test values do what. It's the screen that has to feel safe.
- **Small things.** A sad empty bottle for empty states. The bag button jolts when something is added. The success screen draws a check mark, bursts chillies and stamps "Order placed". All motion is switched off under `prefers-reduced-motion`.

## Key decisions

1. **One function computes every total.** `computeTotals()` takes the bag lines and the coupon and returns MRP, discount, coupon discount, delivery and payable. The bag, coupons page, checkout and receipt all call it, so they can't disagree. It's pure and unit tested.
2. **Store choices, derive everything else.** The bag stores lines and a coupon *code*, never a discount amount. Whether the coupon applies, and for how much, is worked out on every render. A stale discount is impossible.
3. **Paused coupons instead of silently dropping them.** If you lower a quantity and fall under a coupon's minimum, the coupon stays attached and the bag says "Not applied: add ₹50 more to unlock". Go back up and it applies again. Silently removing it felt like the app taking something away.
4. **Free delivery is judged before the coupon.** Otherwise applying a coupon could push you under ₹999 and add a ₹49 fee, making the coupon feel like a trap. The rule is ₹999 or more (so "Add ₹1 more" never shows at ₹999 exactly).
5. **Integers for money.** All prices are whole rupees; percentage coupons round down, so we never over-promise a discount.
6. **The bag clears when the order is placed,** not only on "Continue shopping". The order is saved, so the success page still works after a refresh, but the back button can't lead to paying for the same bag twice.
7. **Card data never leaves the page.** Card fields live in component state only. Storage keeps the last *method* (UPI app, bank, or which saved card), never a number or CVV. The order keeps brand and last four.
8. **Errors you can act on.** Not "Invalid coupon" but "Add ₹101 more to use HEAT15. It needs a minimum of ₹999." Not "Invalid input" but "Indian mobile numbers start with 6, 7, 8 or 9." Field errors appear after you leave a field, not while you type. The Pay button says why it's disabled.
9. **Use the platform.** Sheets are native `<dialog>` (focus trap, Esc, inert background for free), rendered in a portal so a form inside a sheet never nests inside the checkout form. Size, payment and slot pickers are real radio buttons, so arrow keys and screen readers just work.
10. **Filters in the URL.** Refresh, back, and sharing a filtered view all work.

## Trade-offs

- **SVG product art instead of photos.** Consistent, fast and never broken, but less mouth-watering than good photography. With a real catalogue I'd use photos and keep the drawn style for empty states and badges.
- **No backend means the "server" rules live in the client.** Coupon validation, stock and COD limits would be re-checked on a server in real life; here the mock gateway trusts the client.
- **Saved addresses and cards are mock data.** New addresses are persisted locally; there's no account.
- **The bag is capped at 10 per item** and stock is just in-stock or sold out, not counts.
- **Two Pay buttons** (side panel on desktop, sticky bar on mobile) share one handler and one guard. It's simpler than moving one button between layouts.

## How I checked it

- 46 unit tests for money formatting, totals, every coupon rule (minimums, caps, rounding, category scope, IST expiry edges), validation (Luhn, brands, expiry, UPI, phone, pincode), payment readiness and the bag store (merge, undo, variant switch).
- An end-to-end script drives real Chrome through the whole flow at phone and desktop sizes, including a failed payment and retry, and asserts the totals on each screen.
- axe-core reports no WCAG A/AA violations on any screen; everything works with the keyboard alone.

## With more time

- A real product page, and image galleries if I moved to photos.
- Server-side order and coupon validation, real stock counts, and an order-history page.
- Pincode lookup to fill in city and state, and delivery estimates by pincode.
- Component tests (React Testing Library) for the trickier interactions, and running the e2e script in CI.
- A dark theme, and checking the copy with real users.

<!-- TODO(you): state honestly how you used AI tools; the brief allows them as long as you can explain every line. -->
