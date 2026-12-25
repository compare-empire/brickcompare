"use client";
import { POPUPS_ON } from "@/lib/traffic-gate";
// BrickCompare's takeover pop-up (owner, 2026-12-16: "apply the optimal recommendation to all our other sites too", "All sites
// should have popups", by the programmes each site has: here eBay; never Amazon in a pop-up, Amazon's Operating Agreement). The
// rules are lib/takeover-kit.ts, shared with the other sites. It replaces the corner card (PromoPop) while it runs, so a visitor
// never gets both. Premium members never see it (NoPopupsForPremium, layout.tsx).
//   • Tiles: /api/takeover/<market> (the market's biggest deals under RRP, then retiring-soon sets, with photos), each a tagged eBay
//     Buy It Now search for that set (EPN customid brick-<market>-takeover-<set>); no eBay price claimed. Singapore has no eBay.
import { usePathname } from "next/navigation";
import { TakeoverKit, type KitConfig, type KitTile } from "./TakeoverKit";
import { regionOfPath } from "./RegionNav";
import { CORE_QUIET } from "@/lib/core-quiet";
import { ebayDealsUrl } from "@/lib/affiliate";
import { kitLive } from "@/lib/takeover-kit";
import type { Region } from "@/lib/regions";

// Off since 19 Dec 2026 (owner: "Tone it down"; the pop-up retention read found weak tile clicks here). Kit k3.
export const SITE_TAKEOVER_ON = (false) && POPUPS_ON; // traffic gate (owner, 19 Dec 2026)

/** Whether the takeover runs now (PromoPop stands down while it does). */
export const brickTakeoverLive = (now = Date.now()) => kitLive(now, SITE_TAKEOVER_ON, CORE_QUIET);

const loaded = new Map<Region, Promise<KitTile[]>>();
function load(r: Region): Promise<KitTile[]> {
  let p = loaded.get(r);
  if (!p) {
    p = fetch(`/api/takeover/${r.toLowerCase()}`)
      .then((x) => (x.ok ? x.json() : null))
      .then((j: { tiles?: KitTile[] } | null) => j?.tiles ?? [])
      .catch(() => []);
    loaded.set(r, p);
  }
  return p;
}

export function SiteTakeover() {
  const region = regionOfPath(usePathname() || "/");
  const cfg: KitConfig = {
    on: SITE_TAKEOVER_ON,
    quiet: CORE_QUIET,
    stores: ["ebay"],
    holdout: 0,
    siteName: "BrickCompare",
    what: "LEGO sets",
    allHref: () => ebayDealsUrl(region, "takeover") ?? "https://www.ebay.com/",
  };
  return <TakeoverKit cfg={cfg} load={() => load(region)} />;
}
