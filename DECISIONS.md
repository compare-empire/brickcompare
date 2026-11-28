# Decisions

## 2026-11-28: BrickCompare is built on the static engine, with no database

**Asked:** the owner (28 Nov) asked for BrickCompare, a sealed LEGO price comparison in the Compare Empire style, with
BrickEconomy's functions and none of its content. He added: "keep everything, all the data in GitHub, reduce all the
dependency on Neon... copy what we've done and all the learnings."

- **Data:** every page reads committed JSON (`data/`), refreshed twice a day by GitHub Actions. There is no database.
  Accounts, watches, alerts and the collection are RiftCompare's shared services (TCGEmpire PR #732), the same as
  DexCompare and TCG Prices.
- **Catalogue:** Rebrickable's free downloads (sets, themes, minifigures, inventories), credited on /about. Books, gear,
  key chains, magnets, service packs and bulk bricks are left out.
- **Prices:** LEGO.com's own listing pages (RRP, price, stock, and the retiring-soon and new flags), read politely, plus
  Compare Empire's existing LEGO store reads in five regions, matched only by set number. Nothing is matched by title.
- **Retiring soon:** LEGO publishes no dates, so the page is ranked by how long LEGO.com has flagged a set, and it says so.
- **eBay and Amazon:** tagged search rows with no price. The shared eBay allowance is nearly spent, and the owner decides
  any keyset share. Amazon's API needs per-site sales first.
- **Not read:** Walmart, Target, BrickLink and Zavvi (bot protection or terms). Each becomes a row only through a feed or
  an affiliate programme the owner joins.
- **Domain:** brickcompare.app (bought 28 Nov, entry below). Before it was connected, the site
  lives at brickcompare.vercel.app.

## 2026-11-28: brickcompare.app bought; first release urgent

The owner said "lets do brickcompare.app and deploy urgently", then "buy the domain if its less than $20". It was bought
on Vercel for US$9.99 plus US$1.00 estimated tax, and renews at US$15 a year. The first production build carried
`[deploy]` at the owner's request. Later releases ride the data commit (`RELEASES` is `on`).

## 2026-11-28: a shop window, BrickEconomy-style stats, and our own store read

Owner: "the site looks way too basic can we follow tcgplayer style and make it have as many features as dexcompare … more stores
on the site and more stats like brickeconomy … make it friendly for younger people as well".

- **Look.** TCG Prices' shop window: a thin strip with one real fact (the market's retiring-soon count), a white header with one
  big search, a dark theme bar, a banner hero with three popular sets, four feature banners, then rows of products. Brick
  colours as accents, Nunito (self-hosted, fontsource) for headings, big tap targets, plain words, "pocket money" picks and an
  "ask a parent or guardian before you buy" line in the footer for younger visitors.
- **DexCompare's features:** sort and filter on every list (in the browser, from the cards' data-* attributes: the server HTML
  stays the full list), recently viewed (this browser only), share, a sticky best-price bar and a bottom bar on phones, and one
  quiet market suggestion on US pages from the visitor's time zone (the page's one prompt; never a redirect).
- **Stats** (`setStats`, `themeStats`, `movers` in lib/data.ts): price per piece and per minifigure, the lowest and highest daily
  low we recorded, the store price spread, ranks inside the theme, years on shelves, and LEGO.com's own retiring flag with the
  day we first saw it. New pages `/stats`, `/years`, `/years/<year>`, `/price/<band>` (all markets). Nothing is a forecast;
  per-piece figures leave out DOTS, Art, Seasonal, Minifigures and Duplo, where a "piece" misleads.
- **Stores** (`scripts/own-stores.ts`): a weekly probe of the ~2,000 shops the family's sites already know finds Shopify shops
  with a LEGO collection of 12+ sealed sets that Compare Empire does not read; their market is their own currency. Each price
  refresh reads those collections through polite-http and takes a listing ONLY by its set number (`lego-title.ts`, the same
  rules as Compare Empire's LEGO reader); the usual guards apply, and a shop not read keeps its rows 72 hours at most.
