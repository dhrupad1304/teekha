/**
 * End-to-end smoke test of the whole flow in real Chrome, at phone and
 * desktop sizes. Checks the totals on every screen and, with --screenshots,
 * saves a picture of each of the five screens to docs/screenshots.
 *
 *   npm run dev            # in one terminal
 *   npm run e2e            # or: npm run screenshots
 *
 * Uses your installed Chrome (set CHROME_PATH if it lives elsewhere).
 */
import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL ?? "http://localhost:5173";
const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "/usr/bin/google-chrome");
const SHOTS = process.argv.includes("--screenshots");
const OUT = fileURLToPath(new URL("../docs/screenshots/", import.meta.url));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (cond, msg) => {
  if (!cond) throw new Error(`✗ ${msg}`);
  console.log(`  ✓ ${msg}`);
};

/** Click the first *visible* match (desktop and mobile have different Pay buttons). */
async function clickVisible(page, selector) {
  const handles = await page.$$(selector);
  for (const h of handles) {
    const visible = await h.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
    });
    if (visible) {
      await h.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await h.click();
      return;
    }
  }
  throw new Error(`No visible element for ${selector}`);
}

const text = (page) => page.evaluate(() => document.body.innerText);
const payable = (page) =>
  page.evaluate(() => {
    const row = [...document.querySelectorAll("dt")].find((d) => d.textContent?.startsWith("Amount payable"));
    return row?.nextElementSibling?.textContent?.trim();
  });

async function run(name, viewport) {
  console.log(`\n${name} (${viewport.width}×${viewport.height})`);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const shot = async (file) => {
    if (!SHOTS) return;
    await sleep(700); // let entrance animations settle
    await page.screenshot({ path: `${OUT}${file}-${name}.png` });
  };

  // 01 Listing
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.waitForSelector("article");
  assert((await page.$$("article")).length >= 12, "at least 12 products listed");
  await page.select("select", "price-asc");
  const sorted = await page
    .waitForFunction(() => document.querySelector("article h3")?.textContent === "Bhut Jolokia Chips", { timeout: 3000 })
    .then(() => true, () => false);
  assert(sorted, "price low→high puts the cheapest (₹99 chips) first");
  await page.select("select", "relevance");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("01-listing");

  // Add Bhoot Jolokia 250 ml × 2 through the sheet
  await clickVisible(page, "::-p-aria(Add Bhoot Jolokia Reserve to bag)");
  await page.waitForSelector("dialog[open]");
  await page.click('dialog label:has(input[value="250"])');
  await page.click("dialog ::-p-aria(Increase quantity of Bhoot Jolokia Reserve)");
  await page.click('dialog button[type="submit"]');
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));

  // Add Desi Chilli Crisp 200 g × 1
  await clickVisible(page, "::-p-aria(Add Desi Chilli Crisp to bag)");
  await page.waitForSelector("dialog[open]");
  await page.click('dialog button[type="submit"]');
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert(!!(await page.$("::-p-aria(Bag, 3 items)")), "header bag count is 3");

  // 02 Bag survives a reload
  await page.reload({ waitUntil: "networkidle0" });
  await clickVisible(page, "::-p-aria(Bag, 3 items)");
  await page.waitForSelector("::-p-text(Price details)");
  assert((await payable(page)) === "₹1,697", "bag total is 2 × ₹649 + ₹399 = ₹1,697 after a reload");
  await shot("02-bag");

  // 03 Coupons
  await clickVisible(page, "::-p-text(Apply a coupon)");
  await page.waitForSelector("::-p-text(Best offer)");
  const t = await text(page);
  assert(t.includes("Add ₹1,302 more to unlock"), "SCOVILLE25 says how much more is needed");
  assert(/Expired on 10 Nov 2026/.test(t), "expired coupon says why");
  await page.type("#coupon-code", "nope");
  await page.keyboard.press("Enter");
  await page.waitForSelector("::-p-text(We couldn't find)");
  assert(true, "unknown code gets a clear error");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("03-coupons");
  await clickVisible(page, "::-p-aria(Apply HEAT15)");
  await page.waitForSelector("::-p-text(Price details)");
  assert((await payable(page)) === "₹1,443", "HEAT15 takes 15% (₹254) off: ₹1,443");

  // 04 Checkout: fail first, then succeed
  await clickVisible(page, "button::-p-text(Checkout)");
  await page.waitForSelector("::-p-text(Delivery address)");
  assert((await payable(page)) === "₹1,443", "checkout shows the same total as the bag");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("04-checkout");
  await page.click('label:has(input[name="method"][value="upi"])');
  await page.type("#vpa", "fail@upi");
  await clickVisible(page, 'button[type="submit"]::-p-text(Pay)');
  await clickVisible(page, 'button[type="submit"]::-p-text(Pay)').catch(() => {}); // a double tap is ignored
  await page.waitForSelector("::-p-text(Payment failed)", { timeout: 8000 });
  assert(true, "fail@upi shows the failure sheet");
  await page.click("::-p-text(Use another payment method)");
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  await page.click('label:has(input[name="upi-app"])');
  await clickVisible(page, 'button[type="submit"]::-p-text(Pay)');
  await page.waitForFunction(() => location.pathname.startsWith("/order/"), { timeout: 8000 });

  // 05 Success
  await page.waitForSelector("::-p-text(Payment successful)");
  const s = await text(page);
  assert(s.includes("₹1,443") && /TK-[A-Z2-9]{8}/.test(s), "success shows the order ID and amount paid");
  assert(s.includes("UPI · Google Pay"), "success shows the payment method");
  await sleep(800);
  await shot("05-success");
  await page.click("::-p-text(Continue shopping)");
  await page.waitForSelector("article");
  assert(!!(await page.$("::-p-aria(Bag, 0 items)")), "continue shopping returns to an empty bag");

  assert(errors.length === 0, `no console errors${errors.length ? `: ${errors.join(" | ")}` : ""}`);
  await browser.close();
}

if (SHOTS) await mkdir(OUT, { recursive: true });
await run("mobile", { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await run("desktop", { width: 1440, height: 900, deviceScaleFactor: 1 });
console.log("\nAll good.");
