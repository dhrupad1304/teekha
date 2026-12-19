import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Toaster } from "./components/Toaster";
import { BagScreen } from "./screens/BagScreen";
import { CheckoutScreen } from "./screens/CheckoutScreen";
import { CouponsScreen } from "./screens/CouponsScreen";
import { ListingScreen } from "./screens/ListingScreen";
import { NotFound } from "./screens/NotFound";
import { SuccessScreen } from "./screens/SuccessScreen";

const TITLES: Record<string, string> = {
  "/": "Shop",
  "/bag": "Your bag",
  "/coupons": "Coupons",
  "/checkout": "Checkout",
};

/** On route change: scroll to top, update the tab title, and move focus to main for screen readers. */
function useRouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const title = pathname.startsWith("/order") ? "Order placed" : (TITLES[pathname] ?? "Not found");
    document.title = `${title} · Teekha`;
    const main = document.getElementById("main");
    if (main && document.activeElement !== document.body) main.focus({ preventScroll: true });
  }, [pathname]);
}

export function App() {
  useRouteEffects();
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <Routes>
          <Route path="/" element={<ListingScreen />} />
          <Route path="/bag" element={<BagScreen />} />
          <Route path="/coupons" element={<CouponsScreen />} />
          <Route path="/checkout" element={<CheckoutScreen />} />
          <Route path="/order/:orderId" element={<SuccessScreen />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Toaster />
      <Footer />
    </>
  );
}
