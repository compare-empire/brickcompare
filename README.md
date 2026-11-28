# BrickCompare

Sealed LEGO set and minifigure prices, compared across real stores in the US, AU, UK, CA, EU and SG.

- `src/lib/data.ts`: every loader (the set view, retiring soon, deals, best value, themes, minifigures).
- `scripts/lego-com.ts`: LEGO.com listings (quick: retiring soon and new; full: every theme).
- `scripts/import.ts`: the catalogue (Rebrickable), store offers (Compare Empire's reads, by set number), guards, and history.
- `src/lib/member.ts`: sign-in, alerts, watches and the collection, through the shared account service.
- `scripts/own-stores.ts`: BrickCompare's own polite read of LEGO shelves at Shopify shops Compare Empire does not read.
- `src/components/Promos.tsx`, `PriceTable.tsx`, `QuickView.tsx`: the eBay strip, grid tiles, banners and one pop-up a
  visit; eBay and Amazon first in every price table; the quick view (`/api/quick/<region>/<n>`). Amazon stays within its
  Operating Agreement (no pop-up, overlay or generic search).
- `src/components/SaleBar.tsx`, `Shortlist.tsx`: the season bar and the shortlist (cheapest mix, best single store).
- `data/`: catalogue, prices per region, history per day, LEGO.com per region, and `meta.json` (what each run read).

Run `npm install`, then `npm run dev`. Run `npm run import` with `SISTER_DIR` pointing at a checkout of compareempiretake2.
