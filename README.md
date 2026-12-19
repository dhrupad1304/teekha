# Teekha 🌶️ · Engineering assignment submission

**Built by Dhrupad Gupta** for the Quickeee engineering assignment.

Teekha is a made-up store selling small-batch Indian hot sauces, chilli oils, achaar, rubs and spicy snacks (chips, namkeen, makhana). This repo covers the last five screens before "order placed": **product listing → bag → coupons → checkout → order success**, with a mocked payment gateway.

## Submission links

| What | Link |
| --- | --- |
| 🚀 **Live app** | **https://teekha.vercel.app** |
| 🎥 **Video walkthrough** | **[Watch on Google Drive](https://drive.google.com/file/d/1QvHpHNDD2yzUNt7R6RN-MfM28sIIcutz/view?usp=drive_link)** |
| 💻 **Source code** | https://github.com/dhrupad1304/teekha |
| 🖼️ **Screenshots** (all five screens, mobile + desktop) | [`docs/screenshots`](docs/screenshots) and below |
| 🧠 **Thought process** | [`THOUGHT_PROCESS.md`](THOUGHT_PROCESS.md) |
| 📘 **Setup & stack** | [Run it](#run-it) and [Stack, and why](#stack-and-why) in this README |

## Try it in two minutes

1. Open **https://teekha.vercel.app** and filter by a heat level or tap a **Shop by craving** tile (try **Snacks**).
2. Add a few products. Pick a size in the sheet and watch the bag count in the header.
3. In the **bag**, change quantities and sizes. Refresh the page: the bag is still there.
4. Open **coupons** and apply `HEAT15`, or try `SCOVILLE25` to see the "Add ₹X more to unlock" message.
5. At **checkout**, pay with UPI ID `fail@upi` to see a failed payment, then retry with Google Pay or card `4242 4242 4242 4242`.
6. The **success** screen shows the order ID, amount paid, payment method and estimated delivery.

| To see | Use |
| --- | --- |
| A successful card payment | `4242 4242 4242 4242`, any future expiry, any 3-digit CVV |
| A declined card | `4000 0000 0000 0002` |
| A failed UPI payment | UPI ID `fail@upi` |
| Cash on delivery switched off | Put more than ₹5,000 in the bag |

Nothing is ever charged: the payment gateway is a mock.

## Screenshots

**Mobile (390 px)**

| Listing | Bag | Coupons | Checkout | Success |
| --- | --- | --- | --- | --- |
| ![Listing on mobile](docs/screenshots/01-listing-mobile.png) | ![Bag on mobile](docs/screenshots/02-bag-mobile.png) | ![Coupons on mobile](docs/screenshots/03-coupons-mobile.png) | ![Checkout on mobile](docs/screenshots/04-checkout-mobile.png) | ![Success on mobile](docs/screenshots/05-success-mobile.png) |

**Desktop (1440 px)**

| Listing | Bag |
| --- | --- |
| ![Listing on desktop](docs/screenshots/01-listing-desktop.png) | ![Bag on desktop](docs/screenshots/02-bag-desktop.png) |
| **Coupons** | **Checkout** |
| ![Coupons on desktop](docs/screenshots/03-coupons-desktop.png) | ![Checkout on desktop](docs/screenshots/04-checkout-desktop.png) |
| **Success** | |
| ![Success on desktop](docs/screenshots/05-success-desktop.png) | |

## Highlights

- **Totals always match.** One pure function, `computeTotals()` in `src/lib/pricing.ts`, produces every number on the bag, coupons, checkout and receipt.
- **Bag persists** across refreshes and stays in sync across browser tabs.
- **Coupons:** flat and percentage-with-cap types, minimum orders, expiry and category-only offers, with clear reasons when one can't be used.
- **Checkout:** UPI, card (with Visa/Mastercard/RuPay detection), net banking and cash on delivery. The Pay button shows the exact amount, explains what's missing, and blocks double taps.
- **Failure path:** a failed payment keeps the bag and offers retry or another method.
- **Responsive** from 360 px to 1440 px; **accessible**, with labels, visible focus, keyboard support and zero axe-core WCAG A/AA violations.
- **Tested:** 47 unit tests for the pricing and coupon logic, plus a browser test that runs the whole flow at mobile and desktop sizes.

## Run it

Needs Node 20 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Unit tests (Vitest): pricing, coupons, validation, payments, bag store |
| `npm run e2e` | Drives real Chrome through the whole flow at 390 px and 1440 px and checks the totals on every screen. Needs `npm run dev` running and Chrome installed (`BASE_URL`, `CHROME_PATH` to override) |
| `npm run screenshots` | Same as `e2e`, and saves screenshots of all five screens to `docs/screenshots` |

### Deploy

It's a static single-page app. Routing rewrites are already set up for both hosts:

- **Vercel:** import the repo, framework "Vite". `vercel.json` sends every path to `index.html`.
- **Netlify:** build command `npm run build`, publish directory `dist`. `public/_redirects` handles routing.

## Stack, and why

| Choice | Why |
| --- | --- |
| **React 19 + TypeScript + Vite** | Fast to build with, strict types for money and payment state, and a static build that deploys anywhere. |
| **Zustand** (with `persist`) | A tiny store with no providers. Its `persist` middleware keeps the bag in `localStorage`, so it survives a refresh or restart. |
| **React Router** | Real URLs for each screen, so back/forward, refresh and deep links all work. Filters on the listing live in the URL too. |
| **CSS Modules + design tokens** | No UI kit, so nothing looks like a template. Tokens live in one file (`src/styles/global.css`); each component owns its styles. |
| **Vitest** | Unit tests for the pure logic, where "the totals always add up" actually gets decided. |
| **puppeteer-core** | One end-to-end script against the user's own Chrome; no 300 MB browser download. |

There is no backend. Products, coupons, banks and addresses are local data in `src/data`. The product "API" (`fetchProducts`) resolves after a short delay so the loading state is real.

## How it's organised

```
src/
  data/          Catalogue, coupons, banks, saved addresses/cards (pure data)
  lib/           Pure logic, no React: money, pricing, coupons, validation, payments, receipt
  store/         Zustand stores: bag (persisted), checkout (persisted), toasts; derived selectors
  components/    Shared UI: header, footer, sheet, product art, price breakdown, steppers…
  screens/       One folder or file per screen; checkout is split into sections
scripts/e2e.mjs  End-to-end flow test + screenshot capture
```

Data, state and components are kept apart: `lib/` knows nothing about React, the stores only hold what the user chose, and everything shown is **derived**. The most important piece is `computeTotals()` in `src/lib/pricing.ts`. Every screen (bag, coupons, checkout, receipt) gets its numbers from that one function, through the `useBagView()` selector.

## Rules the app follows

- **Money** is whole rupees, formatted in the Indian style everywhere (`₹1,299`, `₹1,24,999`).
- **Delivery** is free when the items total (after product discounts, before the coupon) is ₹999 or more; otherwise ₹49. Basing it on the pre-coupon total means applying a coupon can never suddenly add a delivery fee.
- **Coupons**: one at a time. Minimums count item prices after product discounts. Percentage coupons round down and are capped; no coupon can take off more than the items it applies to. `ACHAAR20` only counts achaar and `CRUNCH50` only counts snacks. Expiry dates are valid through the end of that day, Indian time.
- **If the bag drops below a coupon's minimum**, the coupon stays attached but is paused, and the bag says exactly how much more to add. Go back above the minimum and it applies again.
- **Cash on delivery** only for orders under ₹5,000.
- **Max 10** of any one item per order. Sold-out sizes are shown but can't be picked.

## Payment data

The gateway is a mock (`mockCharge` in `src/lib/payments.ts`). Card brand detection: Visa `4…`, Mastercard `5555 5555 5555 4444`, RuPay `6…`.

Card details stay in component state on the checkout page. They're never written to storage; the order keeps only the brand and last four digits.

## Checklist against the brief

**01 Listing:** 21 products across five categories, including snacks, with image, brand, name, price, struck-out MRP and % off · sort by price both ways, discount and heat · filters for category (the "Shop by craving" tiles), price and heat (the heat-scale bar in the hero) · add to bag with a size picker in a sheet · live bag count in the header · skeleton loading and empty states. _Extras:_ search, wishlist, skeleton loaders, label flip on hover or swipe.

**02 Bag:** image, name, size (changeable in place), price, stepper, remove · full price breakdown · free delivery over ₹999 with "Add ₹X more" and a progress bar · link to coupons; applied coupon shown with Remove · empty bag with a way back. _Extras:_ undo after remove, move to wishlist, "You're saving ₹X".

**03 Coupons:** 7 coupons with code, title, description, minimum and expiry · Available and Unavailable lists with the reason ("Add ₹240 more to unlock", "Expired on…") · flat and percentage-with-cap types · one at a time; applying returns to the bag · manual entry with specific errors. _Extras:_ best-offer highlight, expandable terms, copy code.

**04 Checkout:** saved address with change and add-new (validated) · order summary as a side panel on desktop and a sticky bar on mobile · UPI apps + UPI ID validation · card number grouped in fours, MM/YY, CVV, name, Visa/Mastercard/RuPay detection · net banking quick picks + full list · COD under ₹5,000 · Pay button shows the exact amount, stays disabled until valid and says why · processing state; double taps blocked. _Extras:_ masked saved cards, delivery slot picker, remembers the last method, keyboard-friendly (native radios, Enter submits, focus moves to the first bad field).

**05 Success:** animated confirmation · order ID, amount, method, date and time · items and estimated delivery · Continue shopping clears the bag and returns to the listing. _Extras:_ failure path with retry, receipt download and share.

**Across the app:** bag, coupon and totals in sync everywhere (one function computes them) · bag persists and syncs across tabs · responsive from 360 px to 1440 px · labels, visible focus, 44 px targets; axe-core reports no WCAG A/AA violations on any screen · components, state and data kept separate.
