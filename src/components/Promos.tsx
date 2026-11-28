"use client";
// eBay and Amazon promos across the site (owner, 2026-11-28: "check on ebay or check on amazon … as many as possible", and
// affiliate links under the nav bar). Every one is a tagged SEARCH link with no price claimed, labelled Ad and rel sponsored,
// never "the cheapest" and never a store row. The corner card is the visit's ONE pop-up: it waits for a scroll or 20 seconds,
// never covers the page or the buy buttons, never opens while someone is typing, closes for the visit, and does not show when
// the market suggestion already asked something this visit. Singapore has neither programme, so nothing shows there.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { amazonSearchUrl, ebaySearchUrl } from "@/lib/affiliate";
import type { Region } from "@/lib/regions";
import { regionOfPath } from "./RegionNav";

const PROMPTED = "bc:prompted";

function links(region: Region, placement: string, n?: string, name?: string) {
  const out: { href: string; label: string; kind: "ebay" | "amazon" }[] = [];
  const e = n && name ? ebaySearchUrl(region, n, name, placement) : ebaySearchUrl(region, "", "", placement, "LEGO new sealed");
  const a = n ? amazonSearchUrl(region, n, placement) : amazonSearchUrl(region, "", placement, "LEGO");
  if (e) out.push({ href: e, label: n ? "Check eBay" : "LEGO deals on eBay", kind: "ebay" });
  if (a) out.push({ href: a, label: n ? "Check Amazon" : "LEGO on Amazon", kind: "amazon" });
  return out;
}

/** Under the theme bar on every page: the market's eBay and Amazon LEGO searches. */
export function DealStrip() {
  const region = regionOfPath(usePathname() || "/");
  const ebay = ebaySearchUrl(region, "", "", "strip", "LEGO new sealed");
  const retired = ebaySearchUrl(region, "", "", "strip-retired", "LEGO retired set sealed");
  const amazon = amazonSearchUrl(region, "", "strip", "LEGO");
  const amazonSale = amazonSearchUrl(region, "", "strip-sale", "LEGO sale");
  if (!ebay && !amazon) return null;
  return (
    <div className="deal-strip" role="complementary" aria-label="Ads">
      <div className="deal-strip-in">
        <span className="tag">Ad</span>
        {ebay ? (
          <a className="pbtn ebay" href={ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-paid="1" data-s="strip">
            LEGO deals on eBay
          </a>
        ) : null}
        {amazon ? (
          <a className="pbtn amazon" href={amazon} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={region} data-paid="1" data-s="strip">
            LEGO on Amazon
          </a>
        ) : null}
        {retired ? (
          <a className="pbtn ebay ghosted" href={retired} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-paid="1" data-s="strip-retired">
            Retired sets on eBay
          </a>
        ) : null}
        {amazonSale ? (
          <a className="pbtn amazon ghosted" href={amazonSale} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={region} data-paid="1" data-s="strip-sale">
            Amazon LEGO sale
          </a>
        ) : null}
      </div>
    </div>
  );
}

/** A grid tile or a wide banner between rows: "Check on eBay / Amazon" for a theme, a set or LEGO in general. */
export function PromoCard({ region, placement, theme, n, name, wide }: { region: Region; placement: string; theme?: string; n?: string; name?: string; wide?: boolean }) {
  const q = theme ? `LEGO ${theme}` : null;
  const e = n && name ? ebaySearchUrl(region, n, name, placement) : ebaySearchUrl(region, "", "", placement, q ? `${q} new sealed` : "LEGO new sealed");
  const a = n ? amazonSearchUrl(region, n, placement) : amazonSearchUrl(region, "", placement, q ?? "LEGO");
  if (!e && !a) return null;
  return (
    <div className={wide ? "promo-card wide" : "promo-card"}>
      <span className="tag">Ad</span>
      <p className="promo-title">{name ? `${name}: check eBay and Amazon` : theme ? `More ${theme} sets on eBay and Amazon` : "Can't find it? Check eBay and Amazon"}</p>
      <p className="promo-sub">New and sealed listings, opened in a new tab.</p>
      <div className="promo-btns">
        {e ? (
          <a className="pbtn ebay" href={e} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-p={n} data-paid="1" data-s={placement}>
            Check eBay
          </a>
        ) : null}
        {a ? (
          <a className="pbtn amazon" href={a} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={region} data-p={n} data-paid="1" data-s={placement}>
            Check Amazon
          </a>
        ) : null}
      </div>
    </div>
  );
}

/** The visit's one corner pop-up. On a set page it names that set (from #promo-ctx), elsewhere LEGO in general. */
export function PromoPop() {
  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState<{ n?: string; name?: string }>({});
  useEffect(() => {
    if (/^\/((au|uk|ca|eu|sg)\/)?(collection|account|watches|privacy|terms|disclosure)/.test(path.replace(/^\//, "/"))) return;
    try {
      if (sessionStorage.getItem(PROMPTED)) return;
    } catch {
      return;
    }
    let done = false;
    const show = () => {
      if (done) return;
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) return;
      if (document.querySelector(".region-suggest")) return;
      done = true;
      const c = document.getElementById("promo-ctx");
      setCtx({ n: c?.dataset.n, name: c?.dataset.name });
      try {
        sessionStorage.setItem(PROMPTED, "1");
      } catch {}
      setOpen(true);
    };
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.9) show();
    };
    const t = window.setTimeout(show, 20000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, [path]);
  if (!open) return null;
  const ls = links(region, "popup", ctx.n, ctx.name);
  if (!ls.length) return null;
  return (
    <aside className="promo-pop" role="complementary" aria-label="Ad">
      <button className="promo-x" aria-label="Close" onClick={() => setOpen(false)}>
        ×
      </button>
      <span className="tag">Ad</span>
      <p className="promo-title">{ctx.name ? `Seen ${ctx.name} on eBay or Amazon?` : "Hunting a LEGO deal?"}</p>
      <p className="promo-sub">{ctx.name ? "Check their listings too, then come back to see every store." : "Check today's LEGO listings on eBay and Amazon."}</p>
      <div className="promo-btns">
        {ls.map((l) => (
          <a key={l.kind} className={`pbtn ${l.kind}`} href={l.href} rel="sponsored nofollow noopener" target="_blank" data-buy={l.kind} data-m={region} data-p={ctx.n} data-paid="1" data-s="popup" onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
      </div>
    </aside>
  );
}
