# BrickCompare

Sealed LEGO set and minifigure prices, compared across real stores in the US, AU, UK, CA, EU and SG.

- `src/lib/data.ts`: every loader (the set view, retiring soon, deals, best value, themes, minifigures).
- `scripts/lego-com.ts`: LEGO.com listings (quick: retiring soon and new; full: every theme).
- `scripts/import.ts`: the catalogue (Rebrickable), store offers (Compare Empire's reads, by set number), guards, and history.
- `src/lib/member.ts`: sign-in, alerts, watches and the collection, through the shared account service.
- `data/`: catalogue, prices per region, history per day, LEGO.com per region, and `meta.json` (what each run read).

Run `npm install`, then `npm run dev`. Run `npm run import` with `SISTER_DIR` pointing at a checkout of compareempiretake2.
