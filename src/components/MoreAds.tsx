"use client";
// The two loud ads of this site (owner, 2026-12-28: "For our non-TCG websites ... go much, much harder on all of the ads"): the top shelf
// under the header and the "Suggested for you" panel. The rules are lib/suggest-panel.ts, the same on every site that is not about
// trading cards; this file only brings the market's biggest deals and retiring sets as tagged eBay searches (/api/takeover/<market>; this site has no eBay prices). eBay only, never Amazon in a pop-up or a strip. The panel is never for Premium
// members (owner, 2026-12-13).
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import { retag, suggestOrder, type AdItem } from "@/lib/suggest-panel";
import { ADS_ON, POPUPS_ON } from "@/lib/traffic-gate";
import { SuggestPanel, useSuggest, type RenderLink } from "./SuggestPanel";
import { TopShelf } from "./TopShelf";
import { regionOfPath } from "./RegionNav";
import { NoPopupsForPremium } from "./premium/NoPopupsForPremium";

export const TOP_SHELF_ON: boolean = true && ADS_ON;
export const SUGGEST_ON: boolean = true && POPUPS_ON;


const loaded = new Map<string, Promise<AdItem[]>>();
function load(region: string): Promise<AdItem[]> {
  const key = region.toLowerCase();
  let p = loaded.get(key);
  if (!p) {
    p = fetch(`/api/takeover/${key}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { tiles?: AdItem[] } | null) => j?.tiles ?? [])
      .catch(() => []);
    loaded.set(key, p);
  }
  return p;
}

/** The region's products, tagged for one placement: undefined while they load, null when there are none. */
function usePool(on: boolean, region: string, tag: string): AdItem[] | null | undefined {
  const [got, setGot] = useState<{ region: string; items: AdItem[] } | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void load(region).then((items) => live && setGot({ region, items }));
    return () => {
      live = false;
    };
  }, [on, region]);
  return useMemo(() => {
    if (!got || got.region !== region) return undefined;
    return got.items.length ? got.items.map((t) => ({ ...t, href: retag(t.href, "takeover", tag) })) : null;
  }, [got, region, tag]);
}

/** One delegated listener reads data-buy (BuyClickTracker.tsx). */
const link = (surface: string, region: string): RenderLink => {
  const draw: RenderLink = (t, _i, className, children) => (
    <a href={t.href} target="_blank" rel="sponsored nofollow noopener" className={className} data-buy="ebay" data-m={region} data-p={t.key} data-paid="1" data-s={surface}>
      {children}
    </a>
  );
  return draw;
};

export function TopAds() {

  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const items = usePool(TOP_SHELF_ON, region, "top-ebay");
  // eBay has no Singapore site, so Singapore has no tiles: no box is held for them, or the page would move when it closed.
  if (!TOP_SHELF_ON || /^\/sg(\/|$)/.test(path)) return null;
  return <TopShelf path={path} items={items} label={"LEGO deals"} maxWidth={1280} renderLink={link("top-ebay", region)} />;
}

function Suggested() {

  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const s = useSuggest(path);
  const items = usePool(SUGGEST_ON, region, "suggest-ebay");
  if (!s || !items) return null;
  return (
    <SuggestPanel
      key={path}
      site="brick"
      path={path}
      view={s.view}
      load={() => Promise.resolve(suggestOrder(items, s.seen, path))}
      renderLink={link("suggest-ebay", region)}
      onEvent={(k, v) => {
        try {
          track("suggest", { k, v });
        } catch {
          /* analytics never blocks */
        }
      }}
    />
  );
}

export function SuggestedForYou() {
  if (!SUGGEST_ON) return null;
  return (
    <NoPopupsForPremium>
      <Suggested />
    </NoPopupsForPremium>
  );
}
