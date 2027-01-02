# Working in this repo

BrickCompare (brickcompare.app, bought on Vercel 2026-11-28 with the owner's written yes: US$9.99, renews US$15) compares prices for sealed LEGO
sets and minifigures across real stores in the US, Australia, the UK, Canada, Europe and Singapore. It is an original
Compare Empire site. It copies BrickEconomy's functions and none of its content, data or branding. It is built on the
static engine of TCG Prices and DexCompare: data in GitHub, pages on Vercel's CDN. Read `README.md`, then `DECISIONS.md`.

## A static site: data in GitHub, never a database

- `refresh-prices.yml` runs twice a day (04:10 and 16:20 UTC). It reads LEGO.com (`scripts/lego-com.ts`) and Compare
  Empire's own LEGO store reads from `Specifxx/compareempiretake2` (sparse checkout; offers matched ONLY by the set
  number, `mpn`). The 04:10 run also takes Rebrickable's free catalogue downloads. It then runs `scripts/import.ts` and
  commits `data/`. Never edit `data/` by hand, and never write anything private to it: it is public with the source.
- No database, no mail key, no accounts table. Sign-in, watches, alerts and the collection are RiftCompare's shared
  services (`src/lib/member.ts`; site key `brick`; white-labelled: never show "RiftCompare" on a page or in an email).
  The alert feed is the static `/alert-feed.json` (feed v1): the lowest in-stock store price, never eBay or Amazon,
  never converted.
- Pages are `force-dynamic`, with `Vercel-CDN-Cache-Control: s-maxage=21600, stale-while-revalidate=86400` from
  `next.config.js`. No ISR, no `revalidate`, no `generateStaticParams`, and no page reads a cookie, a header or the
  session. `tests/core.test.ts` pins it.

## Deploys are gated: never add `[deploy]` to a commit subject

One production build per 12 hours, production only (owner, 2026-11-02: Vercel spend capped at $5 to $6 a day).
`scripts/vercel-ignore-build.sh` builds only a commit whose SUBJECT carries `[deploy]` (or `[preview]` on the `preview`
branch). `[owner-now]` beside `[deploy]` skips the gap, only when the owner says to ignore the limit (2026-11-28). The data commit carries `[deploy]` only while the repository variable `RELEASES` is `on`, and it stays off until
the preview passes the owner's acceptance list. Never put either marker in a subject on your own initiative.
`claude/*` branches never deploy.

## Prices are never invented

- A store row is a price the store showed today, in its own currency. Prices are never converted. Rows are held 72 hours
  after the store's last good read, never longer.
- Guards (`src/lib/import/guards.ts`) may only refuse. A price is kept only between 40% and 250% of the LEGO RRP (or of
  the median of 3+ stores when no RRP is known). A store whose median is under 60% of RRP across 5+ sets is too cheap to
  be true and is left out whole.
- LEGO publishes no retirement dates. "Retiring soon" is LEGO.com's own flag, ranked by how long the set has carried it.
  Year retired is never shown as a fact. A value forecast, if one is ever added, is labelled an estimate.
- A minifigure's value is the cheapest set that contains it. No loose-figure price is claimed.
- eBay and Amazon are tagged search links with no price of their own. The eBay row shows OUR typical-price estimate, labelled
  Estimate (`lib/estimate.ts`: 2.5% under the lowest in-stock store price, rounded down to the cent, nothing when no store is in stock; owner 2026-12-05, replacing the 2026-11-29 median), never on the Amazon
  row (Associates policy 2(b)) and never the Cheapest badge, a sort, deal, alert or feed. The one Amazon price is Amazon's own US price on the price table's Amazon row, from
  the Creators API at build, shown with its time for at most 24 hours and never committed (owner, 2026-11-29; DECISIONS.md). **Switched off: no Amazon keys in this repo until the site
  reaches about 500 visitors a day (owner, 2026-11-29); then add `AMAZON_CREATORS_US_*` and it turns on** (EPN campaign 5339155912, customid
  `brick-<region>-<placement>-<set>`; Amazon tags in `src/lib/regions.ts`). Owner, 2026-12-05: they sit at the top of every price
  table and the quick view as ordinary rows, drawn exactly like a store row: same layout and price size, no tints or larger pinned rows; their buttons are green (owner, 2027-01-02). Only the Best price tag and a small Ad tag remain. Store rows say
  "View deal" on a grey button. They are labelled Ad and never counted as "the cheapest". No eBay Browse calls until the owner gives the
  site a keyset share. Never ask eBay for anything.
- Store reads go only through `scripts/polite-http.ts`: robots.txt is obeyed, the User-Agent is honest, requests to a
  host are 1.5 seconds apart, and a 401, 403 or 429 stops that host. Never work around a block. Walmart, Target,
  BrickLink and Amazon's pages are never read.

## SEO

- The US is the root. `/au`, `/uk`, `/ca`, `/eu` and `/sg` are hreflang alternates, each its own canonical
  (`src/lib/seo.ts`). A set page is indexable and in the sitemap only when 2+ stores in that region have it in stock.
- Public URLs are frozen: `/set/<number>-<name>` and `/<region>/set/...`. A wrong slug 308s to the right one. Hosts
  never change. No display-network ads and no interstitials.
- **Louder ads since 2026-12-28 (owner: "For our non-TCG websites, I think we need to go hard on the ads"):** `TopShelf` (one eBay row under the header, every
  page, phone and computer) and `SuggestPanel` ("Suggested for you", a tab at the side that opens itself on pages 2, 5, 9 and 14, and on a computer's first
  page after a screen of scrolling), wired in `src/components/MoreAds.tsx`, rules in `src/lib/suggest-panel.ts` (the same file on the six non-card sites:
  change all six). The panel never opens itself on a phone's first page (Google marks that down), has no timer, backdrop or lock, gives way to buy buttons
  and typing, is eBay only and never for Premium members. This wins over any older "no pop-ups" or "no strip at the top" line here. `tests/more-ads.test.ts`.
- eBay and Amazon promos (owner, 2026-11-28: "as many as possible", `src/components/Promos.tsx`): the strip under the theme
  bar, a promo tile after every 8th card in a grid, wide banners between home rows and on set pages, and ONE corner pop-up a
  visit (after a scroll or 20 s, never while typing, never covering the page, closed for the visit, and not when the market
  suggestion already asked: they share `bc:prompted`). Every one is a tagged search, labelled Ad, rel sponsored, no price.
- The quick view's order (owner, 2026-12-28: the listings "should be at the very, very top"): photo, name and cheapest price on the left; on the
  right a slim tagged eBay search with no price, the price history, then the rows (eBay, Amazon, the stores). `tests/quickview-order.test.ts`.
- **Set pages the same (owner, 2026-12-30):** left photo and name, facts, the alert; right the eBay search, price history, the price rows. No best-price box, no jump link.
  `tests/item-page-order.test.ts`.

## Google reads a short list (owner, 2026-12-31: "less is more")

`lib/google-core.ts` decides which pages Google is asked to read, for the page's robots tag (`googleRobots`), hreflang and `/sitemap.xml` alike. The
rest say noindex to Google by name only and stay in `lib/all-pages.ts` (IndexNow). A new page type gets a line there. The rule never reads stock or price.
Off switch `GOOGLE_CORE_ONLY`. `tests/google-core.test.ts`.

## Photos: at the size they are drawn (2026-12-23)

Every product `<img>` goes through `photoAt(url, size)` and every link picture through `linkPhoto(url)` (`src/lib/images.ts`): the
photo's own server cuts the copy. Never draw a shop's address as it comes (one box photo was 33 MB), and never let a photo set the height
of its box (`globals.css`). `tests/photo-sizes.test.ts`.

## Guide thumbnails: a real set photo, always (owner, 2026-12-18)

"Make sure all the guides we output have an image thumbnail of an actual product or card or item ... a requirement for any guide
or blog we write in the future." Every guide in `src/views/Guides.tsx` names one to three sets (`photoSets`) whose Rebrickable
photos (`SET_PHOTOS`, from `data/catalog/sets.json`) are its index thumbnail, its header picture, its JSON-LD image and its link
preview. Never a drawn text-only cover, a generic illustration or AI art. `tests/guide-photos.test.ts`.

## Price history is a Premium feature (owner, 2026-12-30)

Everyone sees 1D and 7D, 7D first; 30D, 3M and All are locked and a press opens a quiet Premium line in place, never by itself
(`lib/history-access.ts`, `components/HistoryRanges.tsx`). Never send more than the free week in a page or the quick view's data. A paid
range draws the shops' own prices only, never eBay's or Amazon's. `tests/history-access.test.ts`.

## No best-price spotlight (owner, 2026-12-30)

"We should not have like an area ... spotlighting the best price, like buy from, like cheapest at this site ... It should be like a non-biased price row where
you have all the price rows, and we still just have eBay and TCG Play at the very top." No box, sticky bar, button, tile, sentence, title or link picture
names ONE store as the cheapest or the place to buy. Say "From $X · N stores" and link to the rows. Only the rows name stores, with their small tag; a list
of deals on several products may name each row's store. `tests/no-price-spotlight.test.ts`.

## Two rows first, one button (owner, 2027-01-02)

"CAN WE MAKE THE BUTTON THE SAME - View Deal ... ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN"; "EVEN IF THERE ISNT A
PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX"". No TCGplayer on this
site, so every price table and quick view opens with eBay, then Amazon, always (where that programme pays us in the region). A price: "View deal". None: a tagged link
with "Check on eBay / Amazon" and never an invented number. Those two buttons are green, every other store's is grey (`lib/buy-button.ts`). Amazon only ever shows its API's price.
Replaces every older line on button words and colours and on hiding an unpriced row. `tests/three-rows.test.ts`.

## Visitor counting waits for a person (owner, 2027-01-02)

Vercel bills every page view and event, and a bot flood cost US$25 in a day. `components/HumanAnalytics.tsx` (the same file on every site) sends nothing until the
visitor's first tap, key, scroll or mouse move. Never mount `<Analytics>` itself. `tests/human-analytics.test.ts`.
**Buy clicks only (owner, 2027-01-02: "only the buy-click events"):** `KEEP_EVENTS` in `lib/human-visit.ts` is all Vercel receives, no page views; any other
`track()` is dropped in the browser, and there is no server-side `track()`. Adding one to the list costs money: the owner's call.

## Checks

```
npm run typecheck
npm run lint
npm test
npm run build
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
