"use client";
import { ADS_ON, POPUPS_ON } from "@/lib/traffic-gate";
// eBay and Amazon promos across the site (owner, 2026-11-28: "check on ebay or check on amazon … as many as possible", and
// affiliate links under the nav bar). Amazon only where Amazon's Operating Agreement allows (below). Every one is a tagged SEARCH link with no price claimed, labelled Ad and rel sponsored,
// never "the cheapest" and never a store row. The corner card is the visit's ONE pop-up: it waits for a scroll or 20 seconds,
// never covers the page or the buy buttons, never opens while someone is typing, closes for the visit, and does not show when
// the market suggestion already asked something this visit. Singapore has neither programme, so nothing shows there.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { amazonSearchUrl, ebayDealsUrl, ebaySearchUrl } from "@/lib/affiliate";
import type { Region } from "@/lib/regions";
import { regionOfPath } from "./RegionNav";
import { brickTakeoverLive } from "./SiteTakeover";

const PROMPTED = "bc:prompted";

// Amazon's Operating Agreement (family rule, owner 2026-11-02): no Amazon link in a pop-up or layer, and every Amazon link goes
// to one specific product (a search for that exact set number), never a category or a generic search. So the pop-up, the strip
// and the theme or general tiles are eBay only; Amazon appears only where a set is named and the page is not an overlay.
function links(region: Region, placement: string, n?: string, name?: string) {
  const out: { href: string; label: string; kind: "ebay" }[] = [];
  const e = n && name ? ebaySearchUrl(region, n, name, placement) : ebaySearchUrl(region, "", "", placement, "LEGO new sealed");
  const r = n ? null : ebaySearchUrl(region, "", "", `${placement}-retired`, "LEGO retired set sealed");
  if (e) out.push({ href: e, label: n ? "Check eBay" : "LEGO deals on eBay", kind: "ebay" });
  if (r) out.push({ href: r, label: "Retired sets on eBay", kind: "ebay" });
  return out;
}

/** Under the theme bar on every page: the market's eBay LEGO searches and eBay's own Deals page (eBay only: see above). */
/** OFF since 2026-12-03 (owner: "remove any of the other ads that aren't getting clicks"): under the bar of 2 clicks per 100 viewers or A$20 a week outside a sale. DECISIONS.md, 2026-12-03. */
export const DEAL_STRIP_ON = (false) && ADS_ON; // traffic gate (owner, 19 Dec 2026)

/** Phones only, ON since 2026-12-10 (owner: "Mobile phone ads for our websites must be near the top … should appear without having to
 *  scroll"): below 768px the same strip shows under the header (`.deal-strip-phone` hides it from 768px in globals.css), its links
 *  tagged `phone-strip…` so they read apart from the old strip. A plain line in the server HTML, never fixed, no prompt, eBay only.
 *  OFF for good since 2026-12-21 (owner: "The top banner ad … adds nothing … we probably should just get rid of it completely"). */
export const DEAL_STRIP_PHONE_ON: boolean = false && ADS_ON; // traffic gate (owner, 19 Dec 2026)

export function DealStrip() {
  if (DEAL_STRIP_ON) return <DealStripOn tag="strip" />;
  if (DEAL_STRIP_PHONE_ON) return <DealStripOn tag="phone-strip" className="deal-strip-phone" />;
  return null;
}

function DealStripOn({ tag, className = "" }: { tag: string; className?: string }) {
  const region = regionOfPath(usePathname() || "/");
  const items = [
    { href: ebaySearchUrl(region, "", "", tag, "LEGO new sealed"), label: "LEGO deals on eBay", ghost: false },
    { href: ebayDealsUrl(region, `${tag}-deals`), label: "eBay Daily Deals", ghost: true },
    { href: ebaySearchUrl(region, "", "", `${tag}-retired`, "LEGO retired set sealed"), label: "Retired sets", ghost: true },
    { href: ebaySearchUrl(region, "", "", `${tag}-sw`, "LEGO Star Wars new sealed"), label: "Star Wars", ghost: true },
    { href: ebaySearchUrl(region, "", "", `${tag}-technic`, "LEGO Technic new sealed"), label: "Technic", ghost: true },
    { href: ebaySearchUrl(region, "", "", `${tag}-minifig`, "LEGO minifigures new"), label: "Minifigures", ghost: true },
  ].filter((x) => x.href);
  if (!items.length) return null;
  return (
    <div className={`deal-strip ${className}`.trim()} role="complementary" aria-label="Ads" data-place="deal-strip">
      <div className="deal-strip-in">
        <span className="tag">Ad</span>
        <span className="deal-strip-on">On eBay:</span>
        {items.map((x) => (
          <a key={x.label} className={x.ghost ? "pbtn ebay ghosted" : "pbtn ebay"} href={x.href!} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-paid="1" data-s={tag}>
            {x.label}
          </a>
        ))}
      </div>
    </div>
  );
}

/** A grid tile or a wide banner between rows: "Check on eBay / Amazon" for a theme, a set or LEGO in general. */
/** OFF since 2026-12-03 (owner: "remove any of the other ads that aren't getting clicks"): under the bar of 2 clicks per 100 viewers or A$20 a week outside a sale. DECISIONS.md, 2026-12-03. */
export const PROMO_CARD_ON = (false) && ADS_ON; // traffic gate (owner, 19 Dec 2026)

export function PromoCard(props: { region: Region; placement: string; theme?: string; n?: string; name?: string; wide?: boolean }) {
  if (!PROMO_CARD_ON) return null;
  return <PromoCardOn {...props} />;
}

function PromoCardOn({ region, placement, theme, n, name, wide }: { region: Region; placement: string; theme?: string; n?: string; name?: string; wide?: boolean }) {
  const q = theme ? `LEGO ${theme}` : null;
  const e = n && name ? ebaySearchUrl(region, n, name, placement) : ebaySearchUrl(region, "", "", placement, q ? `${q} new sealed` : "LEGO new sealed");
  const a = n ? amazonSearchUrl(region, n, placement) : null;
  if (!e && !a) return null;
  return (
    <div className={wide ? "promo-card wide" : "promo-card"} data-place={wide ? "promo-banner" : "promo-card"}>
      <span className="tag">Ad</span>
      <p className="promo-title">{name ? `${name}: check eBay and Amazon` : theme ? `More ${theme} sets on eBay` : "Can't find it? Check eBay"}</p>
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
// OFF (owner, 2026-12-03: "are the pop up ads getting any clicks? if not then get rid of them as they cause annoyance").
// Measured 2-3 Dec: about 1 click per 100 visitors who saw a pop-up, and A$52 of tagged sales in 30 days, nearly all in the
// Cyber Weekend sale. The sale bar and the in-page offers stay. Set true to bring the pop-up back.
export const PROMO_POP_ON = (false) && POPUPS_ON; // traffic gate (owner, 19 Dec 2026)

export function PromoPop() {
  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState<{ n?: string; name?: string }>({});
  useEffect(() => {
    if (!PROMO_POP_ON) return;
    // The takeover pop-up (SiteTakeover.tsx, 2026-12-16) is the visit's pop-up while it runs.
    if (brickTakeoverLive()) return;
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
    <aside className="promo-pop" role="complementary" aria-label="Ad" data-ad="promo-pop">
      <button className="promo-x" aria-label="Close" onClick={() => setOpen(false)}>
        ×
      </button>
      <span className="tag">Ad</span>
      <p className="promo-title">{ctx.name ? `Seen ${ctx.name} on eBay?` : "Hunting a LEGO deal?"}</p>
      <p className="promo-sub">{ctx.name ? "Check eBay's listings too, then come back to see every store." : "Check today's new and sealed LEGO listings on eBay."}</p>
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
