# Thought process

## What I wanted to build

I treated Teekha as a small Indian hot sauce and spicy snack store. I wanted the shopping experience to have a strong identity while keeping the path from browsing to order confirmation straightforward. I organized the flow into five screens: listing, bag, coupons, checkout and success.

## Design choices

I used warm backgrounds, green, chilli red and turmeric yellow to give the store a food-inspired palette. The listing uses bold headings, outlined cards and illustrated packaging. The heat scale doubles as a filter, so shoppers can browse by spice level. Category tiles and product search give shoppers other ways to find something.

I used a quieter layout for checkout with clear sections and an order summary. On mobile, the amount and payment button stay within reach. Native radio inputs and dialogs support keyboard interaction, and reduced-motion preferences are respected.

## Keeping prices consistent

The main pricing function is `computeTotals()` in `src/lib/pricing.ts`. It calculates the item subtotal, product savings, coupon discount, delivery fee and final amount. The bag, coupon screen and checkout use the same calculation through the bag selector. This makes it easier to keep the displayed totals consistent.

I used whole rupees for prices. Percentage discounts round down and respect their caps. Free delivery starts at ₹999, measured before the coupon is applied. I chose this order so using a coupon cannot unexpectedly add a delivery charge.

## Coupons and bag state

The bag store in `src/store/bag.ts` saves the selected product variants, quantities and coupon code. It derives the discount from the current bag instead of saving a separate discount amount. If a shopper reduces a quantity below a coupon's minimum, the code remains attached and the interface explains how much more is needed.

The coupon logic in `src/lib/coupons.ts` checks expiry, minimum spend and category restrictions. The best-offer calculation compares eligible savings. The bag persists locally and synchronizes changes between tabs. Quantities are capped at ten per variant.

## Checkout and payment

Checkout validates the selected payment method before allowing payment. The payment gateway is simulated, which makes both success and failure paths available for demonstration. A failed payment leaves the bag intact so the shopper can retry or change methods.

When payment starts, checkout takes a snapshot of the order details and totals. A guard prevents repeated submissions while processing. After success, the app saves the order summary and clears the bag. Card numbers and CVVs stay in component state and are not persisted.

## Trade-offs

The app uses local catalogue data and a mock payment gateway. A production store would need a backend to validate prices, coupons, inventory and orders independently. Local persistence is useful for this assignment, but it does not provide accounts or cross-device synchronization.

I used SVG product illustrations for consistent visuals and to avoid external image dependencies. With a real catalogue I would consider product photography. I would also add more component tests and run the browser flow in CI.

## Verification

The project includes unit tests for pricing, coupons, validation, payments and bag behavior. The browser script covers the shopping flow at mobile and desktop widths, including a failed payment and retry. Screenshots of the five screens are in `docs/screenshots`.

## AI assistance

I used AI assistance during development and to help organize this write-up. The implementation and its trade-offs are described above. I will review the code and be ready to explain the decisions, calculations and payment flow in the review.
