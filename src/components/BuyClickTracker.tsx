"use client";
// One delegated listener sends a Vercel Analytics "buy_click" for every outbound buy link (a[data-buy]): retailer, market, set,
// page and whether it is a paid link. No redirect function sits between the visitor and the store (cost rules): the link is the
// tagged URL itself. RiftCompare's earnings dashboard reads these clicks by page and set (owner, 2026-11-28).
import { useEffect } from "react";
import { track } from "@vercel/analytics";

export function BuyClickTracker() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[data-buy]") as HTMLAnchorElement | null;
      if (!a) return;
      try {
        track("buy_click", {
          retailer: a.dataset.buy ?? "unknown",
          market: a.dataset.m ?? "US",
          product: a.dataset.p ?? "",
          page: location.pathname,
          paid: a.dataset.paid === "1",
          position: Number(a.dataset.r) || 0,
          surface: a.dataset.s ?? (a.closest(".price-table") ? "table" : "other"),
        });
      } catch {
        /* analytics never blocks a click */
      }
      try {
        const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
        g?.("event", "buy_click", { retailer: a.dataset.buy ?? "unknown", market: a.dataset.m ?? "US", product: a.dataset.p ?? "", paid: a.dataset.paid === "1", surface: a.dataset.s ?? "other" });
      } catch {
        /* GA4 off or blocked */
      }
    };
    document.addEventListener("click", on, true);
    document.addEventListener("auxclick", on, true);
    return () => {
      document.removeEventListener("click", on, true);
      document.removeEventListener("auxclick", on, true);
    };
  }, []);
  return null;
}
