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

## 2026-11-28: eBay and Amazon first, promos across the site, and a quick view

Owner (thread, 28 Nov): "the ebay and amazon affiliates must be on the price rows and have coloured buttons and appear first
just like for riftcompare. Also we need to flood the site with pop up ads like check on ebay or check on amazon … as well as
the top part under the nav bar". Then: "where are the quickview opens?"

- Price table and quick view: eBay then Amazon first, tinted rows, "Check eBay" (eBay blue #3665f3) and "Check Amazon" (Amazon
  orange) buttons. Still search links with no price, labelled Ad, never the cheapest. Store rows keep "link" and price order.
- Promos (`Promos.tsx`): a strip under the theme bar on every page; a tile after every 8th card in each grid (GridControls
  puts them back after a sort); wide banners between home rows and twice on each set page. "Flood with pop-ups" is read as
  promos everywhere plus ONE corner pop-up a visit, not a modal on every page: the family's one-prompt-a-visit rule (owner,
  23 Nov) and Google's intrusive-interstitial penalty both stand, and a corner card that never covers the content keeps both.
  This reverses the earlier "no eBay or Amazon in pop-ups or strips" rule for BrickCompare only, at the owner's request.
- Quick view (DexCompare's): every set card has a Quick view button; `/api/quick/<market>/<set>` (CDN-cached six hours) gives
  the rows. The card is now a div holding the link and the button (a button inside a link is invalid HTML).
- buy_click carries `surface` (strip, popup, quick, grid, home-1…, table) so the dashboard can tell which placement earns.

## 2026-11-28: Amazon stays within its Operating Agreement; the audit's fixes

The family's Amazon rule (2026-11-02, Amazon's "Operating Agreement: Top Dos and Don'ts", sent by the owner) holds here too, so
the "promos everywhere" ask is met with eBay wherever Amazon is not allowed: Amazon links only to one named set (a search for its
set number, `amazonSearchUrl` refuses anything else), never in an overlay (no Amazon in the quick view or the corner pop-up),
never a category or typed-word search (the strip, the general and theme tiles and the search page are eBay only), not in Amazon's
own orange (our charcoal), and the footer carries Amazon's Associates statement and trademark line. `tests/core.test.ts` pins it.
Breaking it risks the Associates account every site shares.

Audit against Rift and Dex (another thread, owner's "implement all of this"): the season bar (`lib/sale.ts`, `SaleBar.tsx`:
Cyber Weekend until the US Cyber Monday ends, then Christmas, last orders, after Christmas, New Year, deals; our own count of
sets under RRP and eBay's own Deals page as an ad), the shortlist with its best basket (`Shortlist.tsx`, `/shortlist`, this
browser only), Penny under the home search, the Santa hat until 27 December, `/list-your-store` (email, with the backlink ask),
`/our-sites` (the side away from the card sites), a GA4 hook that stays off until `NEXT_PUBLIC_GA4_ID` is set, the amber age
past 12 hours, a jump to the prices on phones, and a set-coverage check in the ops monitor.

## 2026-11-28: `[owner-now]` skips the build gap, only on the owner's word

The owner wrote "deploy urgently now ignoring limit" at 11:22 UTC, three hours after production last built (the 8-hour
`[urgent]` floor would hold the release to 17:51 UTC). `scripts/vercel-ignore-build.sh` now takes `[owner-now]` in the
subject as the owner's own override, as MTG Compare's did the same morning. It still needs `[deploy]`. Never use it
without the owner saying so in his own words.

## 2026-11-28: Search Console file and IndexNow

Bill asked whether the site is indexed. Google Search Console verifies brickcompare.app by its HTML file
(`public/googlec1280b5bb3baf61c.html`; never remove it, or the property loses verification). IndexNow tells Bing and
the others about each sitemap page once, when it first qualifies (`scripts/indexnow-submit.ts`, after the tests in
`refresh-prices.yml`, only while `RELEASES` is on; what was sent is `data/state/indexnow.json`). The key is public by
design and served at `/indexnow-key.txt`.

## 2026-11-28: Best Buy, GameStop and Boscov's in the US

Bill: "US is our big market … make US ready" for the Reddit post. `scripts/bigbox.ts` reads three big US stores whose own
robots.txt lets us in, only through `scripts/polite-http.ts`: Best Buy's LEGO search pages (its customer price and
add-to-cart state, sold by Best Buy itself; robots.txt stops the paging after a few pages and that is obeyed), and the
schema.org offer on each LEGO product page of GameStop and Boscov's, found through their product sitemaps. A listing is a
set only by its one set number; every store guard applies. Walmart, Target, Amazon and BrickLink stay unread. A store URL
that ends in the store's own product id (Boscov's `/product/<handle>/817939`) is judged by the handle before it.
`scripts/verify-offers.ts` re-reads a Best Buy row on its own search page.
A set a big store no longer lists on a good read loses its row at once (it is not kept for 72 hours): Best Buy drops sold-out sets from its search pages.

## 2026-11-28: The logo is a studded brick

Bill: "the brickcompare logo should look more like a lego piece". The mark is now one generic 2x2 building brick with four
plain studs, drawn flat in three-quarter view in the site's orange with a dark outline (`src/components/Logo.tsx`,
`src/app/icon.svg`, `src/app/apple-icon.png`, `public/og.png`). It stays clearly our own: no lettering on the studs, no red
square, no LEGO wordmark or type. The Santa hat sits on the back stud until 27 December (`hatOn`).
Released at once on the owner's tap (28 Nov 23:27 UTC), while his Reddit posts were up.
## 2026-11-29: Amazon's own price on the US Amazon row

Reddit's first comments on the US launch asked why Amazon, Walmart and Target were missing; the owner asked for the prices
("can we get those prices on, please?"). Amazon has an API we are allowed to use; Walmart and Target do not (their pages stay
unread; their affiliate feeds are the only way in, Walmart applied on Impact 2026-11-28).

- MTG Compare's pattern: `scripts/amazon-asins.ts` (in `refresh-prices.yml`, after the import) asks the Creators API's
  searchItems for `LEGO <set>` and keeps an ASIN only when exactly one distinct result is that set (`amazonTitleIs`: says
  LEGO, one set number and it is ours, every listing guard, no light kits, display cases or "compatible" bricks). ASINs and
  misses are committed in `data/amazon/` (a miss is asked again after 30 days); prices never.
- `scripts/fetch-amazon-prices.ts` runs first in every build (never fails it) and asks getItems for those ASINs into the
  git-ignored `data/amazon-live/`, dropping a price outside 60-160% of the set's RRP (or store median).
- The price table's pinned Amazon row (`lib/amazon-live.ts`, `AmazonPrice.tsx`) links the ASIN itself and shows the price
  with its New York time for at most 24 hours (the browser checks again); otherwise its search link, no price. Still labelled
  Ad, outside the sort, never "Cheapest", never a deal, alert, feed, history, quick view, metadata or JSON-LD.
- US only for now. Credentials `AMAZON_CREATORS_US_*` (or the family's `AMAZON_CREATORS_AU_*`), GitHub secrets and Vercel
  Production; until they exist every run writes `{"state":"off"}` and nothing changes. Ops check "Amazon ASINs (US)".
- This replaces "eBay and Amazon are tagged search links with no price" for the US Amazon row (CLAUDE.md updated).
- **Off until about 500 visitors a day (owner, 2026-11-29):** "If Brick Compare reaches, let's just say like 500 visitors a
  day, then we will add the API back." The family's Creators API quota is limited, so no `AMAZON_CREATORS_*` key is added to
  this repo before then; the code stays in place, switched off (state "off"), and the Amazon row keeps its search link.

## 2026-11-29: a labelled estimate on the eBay row, never on the Amazon row

The owner asked for a number on every price row that had none (Reddit asked why eBay and Amazon were blank). We hold no eBay
keyset and the Amazon API is off here, so the number is OUR estimate of the usual price (`lib/estimate.ts`): the median of
today's in-stock store prices in that market (two or more), else LEGO's RRP, else nothing; the median to a whole unit, held between the cheapest and dearest store, shown as
"≈ US$200.00 · Estimate" in muted italics with a note under the table saying it is not eBay's or Amazon's price. It is never a
sort, the Cheapest badge, the best price, a deal, an alert, the feed or JSON-LD. The Amazon row says "Check price": Amazon's
Associates Program Policies (Participation Requirements 2(b), April 2026) let a site show a price for an Amazon product only
when Amazon serves it or it comes from the Creators API / PA API, so any number there, estimated or not, risks the account.
`tests/estimate.test.ts` pins both.

## 2026-11-30: The shop-shelf redesign

Bill: "use like a template or like a web design artifact for Claude that would make it significantly better". The look was
first drawn as a Claude design canvas ("BrickCompare redesign": the live home page beside the new home, phone and set page,
filled with that day's real US prices), then built here. A warm off-white page (`--bg #faf8f4`), white cards with hairlines,
one orange accent taken from the brick logo, Bricolage Grotesque for headings and Inter for words and figures (fontsource,
self-hosted; Nunito dropped). The header is white with a text theme menu instead of the black bar. The home hero is light: the
same h1, the search and Penny on the left and today's biggest drop under RRP on the right (`HeroDeal`, a click opens the quick
view like every set card; the three-product showcase stays as the fallback when that set has no photo), with three plain
counts under the search. Four coloured feature banners became six "shop by" tiles (`ShopTiles`) and two calm banners (stats,
collection). Cards, rows, the price table and the best-price box take the same tokens. Unchanged on purpose: every URL,
title, description, h1 and JSON-LD; the eBay and Amazon rows first in price tables with the Amazon button in our charcoal
(never Amazon's orange); store rows sorted by price; every promo placement and affiliate tag; one prompt per visit.

## 2026-12-02: Mobile test findings applied (stores first, readable labels, stock as of)

DexCompare's phone test (iPhone, Safari) found that ads above the cheapest store read as a paid-for ranking, and the owner reversed the family's "marketplaces first" rule. Here the eBay and Amazon rows (labelled Ad, coloured buttons unchanged) now sit after the store rows in the price table and the quick view, so the cheapest store leads. Stock reads "In stock as of <age>" (the table's Checked column is "Stock as of"; the quick view says "in stock as of 9 hours ago"), the "Ad" and "Estimate" tags and badges grow, and every `pbtn` is at least 44px tall. The search input was already 16px and full width. Nothing here changes URLs, titles or structured data.

## 2026-12-02: eBay, TCGplayer and Amazon lead the one price table, as rows

Owner, urgent, with screenshots: "why are ebay and tcgplayer not in the actual page price rows? ... they should behave exactly
like the other store prices except they have an extra best price tag (if they are), are always shown on top, and have coloured
buttons", and "why does it say best deal when ebay is the best deal". This reverses the 23 Nov / 2 Dec "Marketplaces block below
the stores" layout on every price table: there is no separate block, no "Marketplaces · Ad" label row. eBay then TCGplayer (their
own pin order) are the first rows of the same list, drawn like a store row (price, postage and total, freshness, shortlist, buy
button) with the coloured buttons; Amazon (API price only, never any other number) sits right under them; the stores follow by
delivered total, then out of stock. The cheapest row, whichever it is, wears Best price; a store row never says "Best deal" or
"Best store price" while a marketplace is cheaper. Affiliate links, tracking and `rel=sponsored` are untouched, and the rows stay
in the server HTML. Pinned by each repo's row-order / price-rows / board tests.

## 2026-12-03 — Pop-up ads off on every site (owner)

Bill (2026-12-03): "are the pop up ads getting any clicks on our websites? if not then get rid of them as they cause annoyance".
Measured in Vercel Web Analytics and the earnings tags. Since TCGplayer's sale ended (2 Dec 06:00 UTC to 3 Dec 21:00 UTC) the
corner card brought 9 buy clickers across Rift, OP, MTG and Dex together (Rift 0, OP 2, MTG 2, Dex 5) against about 640
buy clickers on those sites; the eBay vs TCGplayer test (from 3 Dec 03:00 UTC) showed the card to about 500 visitors for 5
clicks (1%: TCGplayer arm 3, eBay arm 2), far too few to ever read by 10 Dec. In 30 days, pop-up tags carried 5 TCGplayer
sales (A$52.54, nearly all in the Cyber Weekend sale) and no eBay sale; the deals pop-ups (KaeYoung, Scent, Figure, Compare
Empire, Cam, Motor, Wargame, Wax) and BrickCompare's corner promo send no click event and carried no tagged sale. Threshold:
a pop-up stays only if at least 2 in 100 visitors who see it click, or it earned A$20+ in tagged sales in the last 7 days
outside a sale. None passed, so the switch (`CORNER_CARD_ON` / `DEALS_POPUP_ON` / `PROMO_POP_ON`) is false. The sale bar,
in-page offers and price rows stay. The test ends early with no winner. Turn one back on only for a real sale, and measure it.


## 2026-12-03: Ad placements that get no clicks are switched off (owner)

Bill (2026-12-03): "can we also remove any of the other ads that aren't getting clicks pls", after the pop-ups went the same day.
Measured over 19 Nov to 3 Dec in Vercel Web Analytics (buy_click by placement) and over 30 days in the earnings tags. The banner
pairs, gutter columns, phone docks and strips drew about 1 clicking visitor per 1,000: DexCompare 21 of 20,352 visitors for its
banner pair and 15 for its gutters, MTG Compare 23 of 41,525 and 5, RiftCompare 18 of 6,473 and 4 (dock 3). Their 30-day earnings
across every site were about A$70, most of it in the Cyber Weekend sale; most sites' blocks earned nothing. The bar is the pop-ups'
one: a placement stays only at 2+ clicks per 100 viewers or A$20+ a week outside a sale. None of these passed, so each has an
`*_ON = false` switch at the top of its component (mounts left in place, so turning one back on is one line). What stays: the price
rows with eBay and TCGplayer at the top, the sale bar, the quick view's eBay and TCGplayer pair where it earns (DexCompare: 186
clicking visitors and about A$100 in 30 days), and the heavy-ad test's own placements until it is read on 10 Dec. Ads that stay are
shown to everyone, Premium included.

## Paid rows at the top of the quick view, styled as store rows (owner, 2026-12-05)

Owner: "MAKE SURE EVERY SINGLE WEBSITE HAS EBAY/AMAZON/TCGPLAYER ROWS AT THE TOP". The quick view drew the eBay row after the
store rows, with a different button. Now the eBay row (and the Amazon row on the set page) leads the price list in both the
set page and the quick view, drawn exactly like a store row: the same grid and the same button class (`pbtn store`), with the
"Ad" tag as the only mark. The coloured buttons and row tints are removed. Store rows keep the text "link"; the paid rows say
"Check eBay" / "Check Amazon". Nothing is counted as a store, and no Amazon non-API number is shown. `tests/core.test.ts` pins it.

## 2026-12-05: the eBay estimate sits just under the lowest store price

Bill: the estimated eBay price is too high; for every estimate (when there is no eBay price) make it just a little under the
current lowest price. `lib/estimate.ts` now returns 2.5% under the cheapest in-stock store price, rounded down to the cent, never
at or above it. It replaces the median rule of 2026-11-29, and the RRP fallback is gone: with no store in stock there is no
estimate, because there is no lowest price to sit under. The label is unchanged ("Estimate"); Amazon rows still never carry one.
`tests/estimate.test.ts`.


## 2026-12-05, owner (Bill): paid rows blend in as ordinary price rows at the top

Owner: paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no coloured or larger pinned rows. The eBay and Amazon rows of the price table and the quick view are ordinary rows at the top, the same row size, price size and `pbtn store` button as a store row. The unused `.pbtn.ebay` and `.pbtn.amazon` styles are left in the stylesheet, not used.

## Phone ads at the top, in the first screen (2026-12-10)

Owner: "Mobile phone ads for our websites must be near the top … not near the bottom … should appear without having to scroll."
Phones had no ad block here since 2026-12-03 (the in-content block, dock and strips are off); the only ads were the eBay and Amazon
rows of a price table, a scroll down. Below 768px ONE eBay-only line now sits at the top of every page, under the header, never
Amazon (no Amazon in strips), small Ad label, rel sponsored, its own tag so it reads apart, never fixed, no prompt. It supersedes, on
phones only, the 2026-11-13 rule that the one ad block sits below the main content. Placement only, no copy, URL or metadata change
(Google's spam update runs to about 22 Dec). Switch: `PHONE_TOP_ON` / `DEAL_STRIP_PHONE_ON`. Read 22 Dec with the other sites' phone read.

## 2026-12-14 — Retiring soon: month in the title, the 2027 question answered honestly

"lego retiring" searches more than double in Christmas week (Google Trends US: 36 → 88, 2025) and grow every year; people
ask which sets retire next year. `/retiring-soon` (every region) now carries the data's month in its title ("December 2026",
from `meta.json` `updatedAt`, never the request), a count line (sets leaving LEGO.com, how many are in stock under RRP today)
and four questions with FAQPage JSON-LD. The answers say only what we know: LEGO publishes no list or dates, the page is
LEGO.com's own flag, and we never forecast a price. URLs unchanged. Read in Search Console after Christmas (impressions and
position for "lego retiring" queries vs the weeks before).

## 2026-12-16: the takeover pop-up, eBay only

Owner, 16 Dec: "apply the optimal recommendation to all our other sites too", "deploy these urgently. All sites should have popups",
by the programmes each site has (here eBay; never Amazon in a pop-up), "Turn them on - the core update is not important". The shared
kit (`lib/takeover-kit.ts`, `components/TakeoverKit.tsx`, the same files on every site; DexCompare's 11-16 Dec "h3" rules: every page,
5 s close lock, once more 45 s after a close, at most 12 a visit, never while typing) through `components/SiteTakeover.tsx`, 16 Dec to
16 Jan 2027. Tiles from `/api/takeover/<market>` (biggest deals under RRP, then retiring soon, with photos), each a tagged eBay Buy It
Now search (customid `brick-<market>-takeover-<set>`), no eBay price claimed. This overrides the "ONE corner pop-up a visit" line while
it runs: PromoPop stands down (`brickTakeoverLive`). Singapore has no eBay, so no pop-up there. Off: `SITE_TAKEOVER_ON = false`.

## 2026-12-17: LEGO.com's announced sets get a page before Rebrickable lists them

Owner, 17 Dec: "make sure that all our sites are up to date, like the newest releases are on the websites". LEGO.com already listed
about 180 sets of the 1 January 2027 wave (42248 Ferrari F80, 11392 Dune Sandworm, 43324 Lady and the Tramp, the 2027 Speed Champions
and more), but the import dropped every set number Rebrickable's catalogue did not have yet, so none had a page. Now `legoStubs`
(`lib/import/lego-stubs.ts`) adds a catalogue row for a LEGO.com set number Rebrickable lacks, from LEGO's own facts only (name, theme
folded to ours, piece count, picture, the year from its "Coming soon on ..." text), marked `fromLego`. Parts, motors, key chains, magnets,
Pick a Brick and "Create a minifigure" are refused, and nothing under 10 pieces except minifigure series. Rebrickable's row always wins
the day it appears (stubs are dropped and rebuilt on every import). The set page is noindex like any set with fewer than 2 stores in
stock, so no thin page reaches Google; the card says LEGO.com's own "Coming soon on <date>" instead of "Out of stock", and the home page
has a "Coming soon to LEGO.com" row (biggest RRP first) linking to next year's list. URLs: `/set/<number>-<name>`; if Rebrickable's
name differs when its row takes over, the old slug 308s to the new one like any wrong slug, so no URL 404s.

## 2026-12-18: Ad placement impressions (boxes and cases programme, W1)

No placement here sent an impression, so no click rate per placement could be worked out. `lib/ad-seen.ts` (the same file in every
repo of the programme) watches every element with `data-ad` or `data-place` and sends ONE `ad_seen` {k: placement, w: 5} per page
view when it is half in view, from 1 page view in 5 (Vercel bills per event; a reader multiplies by w). `AdSeenTracker` in the
layout starts it on each page view. Hidden placements never count. Rift Compare's placement table reads it beside buy_click.

## 2026-12-19: calmer pop-ups (owner)

A visitor wrote that a site of ours was "really annoying … mandatory pop up ads, with countdown timers … avoid it". The owner: "make
the pop-ups less mandatory … like 3 seconds". The takeover pop-up now locks its close button for 3 s (was 5), shows at most every
second page, never comes back on a page after it was closed (the 45-60 s same-page repeat is gone), and shows at most 6 times a visit
(was 8-12). Holdouts, Premium exclusion and the window are unchanged. Events carry a new settings version so the old and new periods
read apart.

## 2026-12-19: Ads and pop-ups wait for traffic (traffic gate)

Owner, 19 Dec 2026: "tone it down, the pop-up ads and like even ads in general on our growing websites, until it reaches ...
consistently 100 visitors a day ... the usual ads. And then pop-ups should be like 200 visitors a day consistently. Whereas our
flagship sites ... can have those pop-up ads." Flagships (RiftCompare, DexCompare, MTG Compare, TCG Prices) are not gated.

- RiftCompare's daily job (TCGEmpire `traffic-gates.yml`, `scripts/traffic-gates.mjs`) reads each growing site's Vercel Web
  Analytics visitors, China left out (script-running bot traffic, no market there), and publishes on/off per site (no counts)
  to TCGEmpire's `traffic-gates` branch. "Consistently" = the median of the last 7 full UTC days at or above the line; once on,
  a switch stays on until the 14-day median falls under 80% of the line.
- This repo reads it once per build in `next.config` (`traffic-gate.cjs`) into `NEXT_PUBLIC_TRAFFIC_ADS` /
  `NEXT_PUBLIC_TRAFFIC_POPUPS`; `src/lib/traffic-gate.ts` gives `ADS_ON` / `POPUPS_ON` (pop-ups never without ads), falling back
  to the committed `src/lib/traffic-gate.json`. Every ad switch (strips, rails, in-content blocks, docks, banners) carries
  `&& ADS_ON`, every pop-up switch `&& POPUPS_ON` (`tests/traffic-gate.test.ts`). The gate only turns things off: a switch that
  is false stays false. Paid price rows, buy buttons and Premium are not ads here and are never gated.
- The site switches on by itself at the first build after it crosses a line. Never hand-edit the JSON to force ads on.

## Guides on the home page, right after the first product row (owner, 2026-12-20)

Bill: "blogs and guides are our biggest lever to get visitors ... I see a lot of sites putting it on the homepage." The home page
had no guides at all. `GuidesRow` (views/Guides.tsx) shows every guide as a photo card (its Rebrickable set photos) right after the
"Retiring soon" row, on every region's home (the kicker says "US prices" outside the US, because the guides read US prices); a
sideways row on a phone. `tests/guide-photos.test.ts` pins the position.

## 2026-12-21: the top banner ad is gone, and phones see the products sooner

Owner, 21 Dec: a visitor opened the site on a phone and saw "a search bar and 21 things I could either click or toggle" before any
product, which "made me not want to delve further"; then "The top banner ad … adds nothing … we probably should just get rid of it
completely". The compact top ad strip of 2026-12-10 is switched off for good (`PHONE_TOP_ON = false`, the same switch pattern as the
other ad switches; set it back only with the owner). It is not moved anywhere else: phones keep the price rows' paid links and the
quick views. Where the home hero had extra rows on phones (the season line, Penny's "Try" chips, the market flags, the rating line and
the sister-sites row), they now show from md (768px) up only, so a phone shows the title, the search, one row of ways in and then the
products. The header keeps the market switcher and the search.


## 2026-12-22: The phone buy bar waits until the price table has scrolled away (owner: "make it better")

After "I want all the intrusive stuff removed", the owner took our recommendation for the buy bar stuck to the bottom of phone
product pages: it no longer covers the hero or the price table. `BuyBarReveal` slides it up only once the price table has gone
above the top of the screen; hidden, it is `data-buybar="hidden"`, aria-hidden and inert. It is one line and one button (the
cheapest price, the store, its button): the paid-alternative line and any second eBay button left the bar (they stay in the hero
and the price table). `tests/buybar-reveal.test.ts`.

## No ad in the bar above the header (2026-12-22)

Bill, 22 Dec: growing new and returning visitors comes first, and annoying ads go. The bar on top of every page kept our own deals and
retiring-soon links and loses its "eBay Daily Deals" ad. Paid price rows and the set page's "Check on eBay" button are unchanged.

## The first line says where, when and who checked; no more dead country links (2026-12-22)

Bill, 22 Dec: "Im starting to realise how important AEO is so we need to focus". Studies of ChatGPT's own index this month found that
its free, instant answers use a page's title and about 200 characters from its heading on, and open no page at all. Ours read "LEGO
Star Wars 75413 Republic Juggernaut A$249.99at Discount Toy CoAdCheck on eBay…": no country, no day, no name to credit. Assistants
open about 290 of this site's pages a day, most of them sets, themes and the home page.

- Set pages: a small line over the price, "Lowest price in Australia on 22 December 2026 · BrickCompare checked 7 stores". The day is
  when the cheapest store was read, in the market's own clock. Nothing in stock: no lowest price is claimed.
- Theme and deals pages open with their best discount against LEGO's RRP (or the theme's cheapest set) in one sentence; the retiring
  page opens with its count, and its long paragraph lost what the questions below already say. No title, heading or link changed
  (Google freeze to 25 Dec).
- **Country links never lead to a dead page.** The country switcher and "Shopping from the UK? Show UK prices" put the market in front of
  any address, so from a guide they opened /uk/guides/…, a 404 (seven requests in the day to 22 Dec). `pathInMarket`
  (`lib/regions.ts`) goes to the same page only where the market has its own copy (the folders in `src/app/[region]`), else to that
  market's home. The addresses already out there redirect (`next.config.js`), a year with no sets in a market goes to its /years, and
  /llms-full.txt to /llms.txt. A new page under `src/app/[region]`, or one that exists once, must join these lists:
  `tests/answer-lines.test.ts` fails otherwise.

## 2026-12-22: phone pass: the whole price row on screen, a readable chart, faces for minifigures (owner: "our new sites we need opus to show some love to as well"; "clean and easy to understand")

- **The price table no longer scrolls sideways on phones.** The price and the button were off the right edge. Below 760px each row is a small
  grid: store and stock on the left, price and button on the right. Same markup, order and labels.
- **Price chart**: the axis words are HTML over the SVG, so they are one size on every screen (they were clipped at 1280px and 6px on a phone).
- **Set page says each fact once**: the stats no longer repeat the best price, year, store count or retirement flag. Price moves show only the
  periods our history covers; while it is under a month old, one line says since when.
- **Long lists fold after 24 sets** with "Show all" (`GRID_FOLD`); every card stays in the HTML. Retiring soon was 29,000px on a phone.
- **Minifigures are photo tiles** (`FigTiles`), with the cheapest set and its price on the index.
- Phones: the header search is hidden where the page has its own search box (home, search); the sale bar is one line.

## Bing hears about a page when it is live, and again when it says something new (2026-12-22)

Bing's index is what Bing, Copilot, Yahoo and most of DuckDuckGo answer from. `scripts/indexnow-submit.ts` told it of each page once, ever:
3,717 of the 3,928 addresses on 28 November, more than two weeks before this site was in Bing at all (verified 16 December), and nothing
since when a price or a page's words changed. It also ran before the data commit, so the few new pages a day were announced while they
were still a 404. On 21 December Bing held 247 of our pages; the sitemap has 3,162.

- The ping now runs after the release is live. `scripts/wait-release.sh` (TCG Prices' file) watches Vercel's own status on the data commit
  for up to 25 minutes; no release, or a failed one, sends nothing and what changed stays due.
- A page goes again when it says something new: a theme, year or price page when its first line names another set, price or store (not when
  only the day moves), a set page when its lowest in-stock price moves 5% or more, a market's home page and daily lists once a day, a guide
  when it is edited. New wording of the price line on set pages sends all of them once.
- The old record held only days, so it starts again: all 3,162 pages go in the first two runs (2,000 a run, as before).
- Year and price pages had no answer under their heading, only a count. They open with the same line as themes and deals now, from one
  place (`lib/list-answer.ts`), which is also what the ping compares.
- The ops monitor turns RED when no ping was accepted for 7 days. Undo: revert this change; the record is `data/state/indexnow.json`.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: The home page opens with a price

- We counted which pages ChatGPT opens for its users on every site (Vercel's own request counts, 24 hours to 07:00 UTC). The home pages
  lead, about 570 times in the day; here it was 98 of 258. It said how many stores we read and never a price or a date, and an
  assistant's index keeps about 200 characters from the heading on.
- `/` and every market's home page (`homeAnswer`, `lib/list-answer.ts`): "Cheapest LEGO Eevee (72151) in the US on December 21, 2026:
  US$47.99 at Best Buy, 20% under RRP. BrickCompare puts 33 stores side by side, LEGO.com included." Of the sets the most stores there
  have in stock, the first one on sale (5% or more under RRP, as /deals counts it), else the most stocked. Not the biggest discount: that
  is /deals' own line, and often a set hardly any store carries.
- It takes the place of the old sentence, so the hero is no longer. That one counted LEGO.com twice ("33 stores and LEGO.com"; it is one of
  the 33) and said "1 stores" in Singapore.
- Titles, headings, descriptions and links are unchanged (Google's freeze to 25 December). `tests/answer-lines.test.ts`.

## 2026-12-22: Second release of the day, on the owner's yes

A second release of what merged after the first one. The owner asked for urgent release of the 22 December work ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is the second release; no code changes with it.

## 2026-12-22: The pages stop jumping when the fonts land

- Checking the second release in a real browser, the home page jumped while it loaded at 1280 x 800: layout shift 0.128 on the live site (0.087 on
  /au), and Google's limit is 0.1. The hero is centred beside the deal card, so when the heading and the line under it re-wrapped in their
  own fonts, everything in it moved by up to 86 pixels.
- Cause: this was the one site still loading its fonts through @fontsource's CSS, which draws the text in the computer's own font first and
  swaps ours in later. Every other site bundles them through next/font since 18 November ("Speed up sites on mobile").
- Now the same here: the latin files of the same Inter and Bricolage Grotesque (`src/fonts`, OFL), preloaded, with a fallback sized to
  match and `display: "optional"`, so a font that arrives late is used from the next page on and never moves this one.
- Measured on two production builds with the fonts held back 0.9 seconds and two other computers' system fonts: home 0.059 to 0.192 before,
  0 after; a set page on a phone up to 0.154 before, 0 after. With the fonts loaded, 7 pages at 1280 and 390 pixels have every piece of
  text in the same place as before.
- `tests/core.test.ts` pins it.

## 2026-12-23: The home page's link picture shows real sets

Reddit, Discord, X and WhatsApp show this picture with a link to the home page and with every page that has no picture of its own. It was a
drawn brick and words. Now it is five sets that many stores have in stock today, on a white shelf (owner, 2026-12-18: a real product photo,
never a text cover). The photos are Rebrickable's, as on the set pages.

- One fixed file, `public/og.jpg` (owner, 2026-10-14). TCG Prices' `docs/share-image/` (`Specifxx/tcgcompare`) draws it, as it does for the
  card sites; its README says how to draw it again.
- No price and no store count on it, because nothing refreshes it.
- `/og.png`, the old picture's address, goes to the new one.
- On X, a link to a set showed the home page's picture instead of the set: the layout named that picture for X on every page, and set pages
  named their own photo only for the other apps. The layout names none for X now, so X takes each page's own (`linkCard`, `lib/seo.ts`).
- A link to a minifigure or a theme shows a photo of it too. Both showed the home page's picture everywhere.
- Reddit keeps the picture a link had when it was posted, so old posts do not change.
- `tests/home-picture.test.ts`: the declared size, under the 600 KB WhatsApp shows, the old address, and each page's own photo.

## 2026-12-23: Photos at the size they are drawn, in boxes that keep their shape

Every photo opened the file that the shop, LEGO.com or Rebrickable had uploaded, up to 33 MB for one box. A phone that read the home page
to its end loaded 142 MB of photos, a computer 195 MB, and many photos had not come by the time a visitor had passed them.

- `photoAt(url, size)` (`src/lib/images.ts`) asks each photo's own server for a copy of the size drawn: LEGO.com, Shopify, Boscov's and
  Rebrickable all cut one. We copy nothing, and Vercel's image optimisation stays off. An address that no rule knows stays as it is.
- Weighed on GitHub's runner, the live site beside this change, MB of photos on a phone before any scrolling and at the end of the page:

| Page | Before | Now |
| --- | --- | --- |
| Home | 48.0, 141.7 | 1.7, 3.4 |
| Ideas | 87.2, 108.2 | 0.5, 0.8 |
| Deals | 27.3, 37.8 | 0.5, 1.5 |
| Star Wars | 10.9, 24.1 | 0.6, 1.2 |
| Set 76452 | 2.3, 39.4 | 0.3, 0.6 |
| Home, Australia | 29.6, 110.1 | 2.8, 4.9 |

- All 12,149 photos the site can show were asked for at the new size. 17 exist only as the shop's own file, so a photo whose smaller copy
  fails asks for the file itself, once (`PHOTO_RETRY`, at the start of the page). 4 are gone either way.
- **A photo's box keeps its shape and the photo fills it.** The box grew with its photo, so names stood at different heights in 11 of the
  home page's 15 rows on a phone (by up to 201 pixels) and cards had blank gaps above the price. No row does now, and nothing moves when
  a photo lands (layout shift on the home page on a computer: 0.064 before, 0 now). The deal at the top has a 4:3 box, so its price
  comes sooner on a phone.
- The photo that Reddit, Discord, X and WhatsApp show with a link (`linkPhoto`) is cut too: WhatsApp shows none over 600 KB. The
  structured data keeps the shops' own addresses.
- LEGO.com's list has addresses that open nothing: an empty folder for a set with no photo yet, or a file with no folder. Those are left
  out, and a file name that lost its first letter gets it back (`photoAddress`). Both show from the next import.
- `tests/photo-sizes.test.ts` fails when a page draws a photo any other way.

## 2026-12-24: The monitor looks at the photos themselves

Weighed on the live site a day after the change above: the home page on a phone loads 2.2 MB of photos to its end (it was 142 MB), 0.5 MB before any scrolling. It
rests on five other companies' photo servers cutting a copy to size, and a page looks right to a test when they stop. So every three hours the ops monitor asks
for the first 12 photos of the home page, a theme page and the minifigures page, as a visitor's browser does: red when a quarter do not come, or when one weighs
over 1 MB. `lib/photo-check.ts`, `tests/photo-sizes.test.ts`.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down

Owner: "for premium, we want something that people actually want and will actually pay for", plans laid out on one page, a drop-down
with every feature on computers and phones, on every site. The same plans, prices and tools as the sister sites (`lib/plans.ts`).

- **Plans** on `/premium` (`components/plans/`), through the shared account service, unnamed as before. Silver is 200 price alerts
  instead of 25 (the service's own limits), no pop-ups (`NoPopupsForPremium`), and counts on every site of ours. The collection, the
  watch list, deals and every price stay free.
- **Tools** at `/premium/<tool>`: noindex, one CDN copy that carries every market's first rows; the market rides behind the `#`.
  `scripts/gold.ts` runs after each import and writes `public/gold/`; the day is folded into `data/gold/store-history.json`, rebuilt
  back to 28 November from the price files in this repo's git history, and to 1 November (price only) from `data/history`. Stores' own prices only, LEGO.com's shop included. eBay
  and Amazon have no price rows here, so none can get in.
- **A failed run never holds the prices back.** The ops check "Premium tool files" is RED when they are over three days old.
- One browser record for both `lib/member.ts` and `lib/premium-member.ts` (`brick_member_v1`): nobody has to sign in again.
  `tests/gold.test.ts`.

## 2026-12-25: One full-screen hero, scroll motion and a baseplate

Owner, 25 Dec: the hero should be "just one massive screen, and it filled up the entire screen", with "more scroll animations", graphics
instead of one flat colour, and never a red block. The home page's hero (`components/store/Store.tsx`) now fills the first screen: the
same headline, answer line and search, then the five sets furthest under RRP on a lit baseplate, fanned in 3D and opening as you scroll,
and six ways in. The day's counts are one line under the search. Shelves, themes, guides, ads and every heading are unchanged.

All of the look is one block at the end of `globals.css` (`show:start` to `show:end`): delete it and the hero's use to undo. Motion is
CSS scroll timelines only: transforms, nothing fades in or hides, no script, and all of it is off for reduced motion.

## 2026-12-25: The sitemap offers fewer, better pages with true dates (owner: "completely redesign the way we get SEO"; "make sure we redesign the other sites too")

- **Pages for shops, partners and lawyers are not offered** (contact, creators, widgets, embed, advertise, list your store, legal), nor the Black
  Friday and Cyber Monday pages outside 1 October to 7 December. They stay live, linked and allowed. One list: `lib/sitemap-rules.ts`,
  `tests/sitemap-rules.test.ts`.
- **A set page carries the day its lowest price in that country last moved** (`lastMoved`); it had no date, so Google could not tell a
  changed page from an old one. Every other page still carries none.

## 2026-12-25: The lists: the photo is the tile, one filter bar, a price list (owner: "the other pages can be designed so it's much nicer")

- A set is its photo on a lit plate with no box round it; the plate's floor carries the theme's colour (`--tc`, `themeColor`). The words, price,
  RRP and store count are the same as before. Themes and minifigures are drawn the same way.
- Every list opens with its title beside three of its own sets (`list/ListHead.tsx`; wide windows only) and pills to the lists next to it, each
  with a drawn brick in the theme's colour (`list/Pills.tsx`): deals by theme, other themes, years and prices.
- One bar (`GridControls`): search, theme, In stock, Retiring soon, and under 25, 50 or 100 in the market's own currency (not on a price
  page). Below it the count, Clear filters, the sort, and pictures or a price list (`list/WallView.tsx`, remembered in the browser). It
  is still the element right before its grid: the script finds the grid as its next sibling, so it draws no box (`display: contents`).
- The full list stays in the HTML, and URLs, titles, headings, structured data and the eBay and Amazon tiles are unchanged.
- The look is one block at the end of `globals.css`, `wall:start` to `wall:end`.

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  the shared account service's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-25: Product, set and guide pages: the photo leads

Bill, 25 Dec: "Now we've got to focus on our other pages ... So yeah, we got to redesign all the other pages of our websites now
that we got the homepage right."

- **Product page.** The photo stands on a lit plate. On a phone it is beside the name, so the photo, the name and the price share the first screen.
- **Lists** (brand, army, category, series and theme pages) were rebuilt earlier today.
- **Guides.** The product photos stand as white cards on a soft gradient, under the title.
- **Unchanged:** addresses, titles, headings, structured data, price tables, paid rows and their order, ads.
- Styles are one block, `stage:start ... stage:end`, near the end of `globals.css`.


## 2026-12-26: One lost script file no longer blanks the page

Google's live test of a DexCompare page (same Next.js version, 25 Dec) came out as an empty `<body>`: two script files did not load and React
wiped the page the server had sent. Broken on purpose, 19 of 26 files blanked a YGO Compare page and 11 of 15 a FigureCompare one.
`src/lib/keep-page.ts`, an inline script first in `<head>`, keeps the page as sent when a `/_next/` script fails and puts it back if it is wiped.
Every browser gets the same; it does nothing while nothing fails. Not proven to be why Google leaves pages out. `tests/keep-page.test.ts`.

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-26: Price pages print US$, not us$

`bandMetadata` lower-cased the whole band label to fix "Under", so the titles of the price pages read "LEGO sets under us$25". Only the
word is lower-cased now, as the heading always did. `tests/core.test.ts` pins title and description against the heading's label.

## 2026-12-26: One Boxing Day page for every country, `/boxing-day` (owner, 2026-12-26)

Asked for a "very nice, very cool" Boxing Day page to share, whose link picture says Boxing Day, a different picture on every site. The page
shows ten sets at their cheapest shop with stock in the US, Canada, the UK, Europe and Australia, beside LEGO's own list price there.
- Prices are `src/content/boxing-day.json`, checked on the shops' own pages on 26 December. From 27 December 06:00 UTC the page shows today's
  best store price from our own data instead, and leaves out a row that is more than 30% under or 50% over what was checked (`withLivePrices`).
- Each currency is the shop's own. Nothing is converted, and no eBay or Amazon price is on the page.
- One page for every region, not a page per region: one CDN copy, every region's prices in the HTML and one shown.
- The photos in `public/bd26/` are cut to the size they are drawn. The link picture is our own drawing, with no LEGO logo.

## 2026-12-28: Filters are all in view on a phone

A RiftCompare visitor on a phone could not get at the card filters ("il est plutôt difficile d'accéder aux différents filtres des cartes en
haut"). Checked on every site at 360 and 390px: the rows of pills over the lists scrolled sideways with a hidden scrollbar, so only two or three of them showed and nothing said there were more (on a mouse, some could not be reached at all). Bill asked for the fix on every site at once.

A row that does not fit now ends in a "More" button that opens all of it, wrapped (`src/components/MoreRow.tsx`); a row that fits has none.
Nothing moves on load, every link stays in the HTML, headings and addresses are unchanged. Not chosen: wrapping every row from the start,
which pushed the products down up to 400px. A new row of pills goes inside `MoreRow` (`tests/filters-in-view.test.ts`).

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- One row on a phone: the search is a button to the search page and the theme bar shows from 761px (the footer and the bottom bar have
  its links).
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-27 · Boxing Day look off

The owner, 27 Dec: "boxing day is now over so the sites should now go back to default theme with smarter ad placements".

- **Look:** the Boxing Day and Boxing Week dressing ends on 26 Dec (it was set to run on to 31 Dec, then a January sales bar). The offer bar at the top is gone.
  The `/boxing-day` and January sales pages keep their addresses and plain text links: Reddit posts point at them.
- **Ads:** unchanged here; the in-page fix of the same day was for the card sites' TCGplayer block.

## 2026-12-28 · Links to our other sites stop counting for Google

The owner's card, 28 Dec: "Yes, one site per game" (YGO, SWU, Fab, Gundam cards and release-date product pages hidden from Google only;
links between our sites stop counting; all stay open, and it can be undone). Why: a dozen of our sites carry the same prices of the same
products and mostly link to each other, and Google has taken most of them out whole. That this is the cause is our best reading, not proven.

- **Links between our own sites are `nofollow`** (`/our-sites`). They look and work the same for people. Rift Compare's change waits for
  February (its release push). Undo: take `nofollow` off again; the tests that pin it say where.
- Nothing else here changes.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-28: Louder ads on the sites that are not about trading cards

Owner: "For our non-TCG websites, I think we need to go hard on the ads. Go much, much harder on all of the ads ... So much more pop-ups, much more everything.
Whereas for our TCG websites, let's not do that", and the same day "we don't want to hurt the Google ranking ... Or like ChatGPT ... we probably shouldn't have a
timer on it. And they should also look much nicer". The same change is on Compare Empire, ScentCompare, BrickCompare, FigureCompare, CamCompare and WargameCompare.

- **Top shelf** (`TopShelf.tsx`, tag `top-ebay`): one eBay row under the header on every page. 112px on a phone, 90px on a computer, reserved in the server HTML, so
  the page's own heading still starts on the first screen and nothing moves.
- **"Suggested for you"** (`SuggestPanel.tsx`, tag `suggest-ebay`): products like the ones the visitor opened, else the popular ones. A tab at the side on every page; it
  opens itself on pages 2, 5, 9 and 14 of a visit, and on a computer's first page after a screen of scrolling. Minimise holds for the visit, "Don't show again" for good.
- **Where the limit is:** it never opens itself on the first page of a phone visit, because Google marks down a page that covers itself for people arriving from
  search on a phone. Most visitors see one page, so there the shelf does the work. No timer, no backdrop, never over a buy button or while typing, never Amazon
  (its terms), never for Premium members. Account, legal and contact pages have neither.
- The traffic gate (ads only from 100 visitors a day, 2026-12-19) no longer holds this site: `NOT_TCG` in `lib/traffic-gate.ts`. Back on: the promo tile in the grids. The shelf and panel are tagged searches without a price. Singapore has neither (eBay has no site there).
- The older takeover, corner deals card and phone dock stay off: the panel took their place.
- Reading it: `suggest` events (k: shown, open, minimise, close, click) and the two tags in eBay's report. No earnings are promised: these sites' audiences are small.

Off switches: `TOP_SHELF_ON` and `SUGGEST_ON` in `src/components/MoreAds.tsx`. Tests: `tests/more-ads.test.ts`.

## The quick view opens on eBay (2026-12-28)

Bill, 28 Dec: the listings "should be at the very, very top of the quick view … on the right side, and they should be above the price rows …
and then you have all the price history, and then you have the price row". Quick view only.

- **Computer:** photo, name, the cheapest price with its store, RRP and facts on the left; on the right eBay, a low price history chart, the rows,
  then the shortlist button. The panel is 1000px wide (was 560px). A phone stacks the same order.
- We hold no eBay listing here, so the block is one slim tagged "Search eBay" row, labelled Ad, no price. The eBay row in the list stays.
- `/api/quick` now also carries the cheapest store's name and the set page's own daily history. Fewer than two days, no chart.

## 2026-12-29: A new-year guide with scroll animations (`/guides/new-lego-sets-january-2027`)

Bill, 29 Dec: "we do need more blog posts and more guides across all of our websites … what to look for in 2027 … make them really cool, dynamic, like have some
scroll animations on the actual blog posts."

- One question: which sets arrive in January 2027, what do they cost, and does waiting pay. Every date and price is LEGO.com's US page as read on 29 December 2026 and
  the page says so; the shelf of sets at its foot is live. The "does waiting pay" answer is our own count of the 2026 sets that day. No forecast.
- The moving blocks are `src/lib/story.ts` and `src/styles/story.css`: plain HTML and CSS scroll timelines, no script, readable with no motion, off for reduced motion.
- Rebrickable has no photo of sets this new, so a guide may use LEGO.com's own (hotlinked, cut to size by `photoAt`). `tests/guide-photos.test.ts` allows both hosts.

## 2026-12-29 · The home page shows what the site does while you scroll, and the search box can be tried with a tap (owner)

"when you scroll down, it visually like shows you like what our website does ... like the price rows and everything in a very, very like very cool
dynamic visual way", and "some suggestions in the search bar for people to click on ... it kind of auto fills it".

- `components/home/PriceStory.tsx`, right after the ads under the hero: one still stage, four steps set by the scroll (`use-moving-stage.ts`). A
  search is typed, the shops' prices arrive, they fall into order with the cheapest on top, then the price line draws. It answers "is this a shop?"
  by showing: you buy from the store, never from us.
- Every figure is real and in the shop's own currency: a product four or more independent shops have in stock today, five of them spread from the
  cheapest up (none over 1.6 times it, so the gap is not flattering), and its recorded daily prices. No eBay or Amazon price is in it. No
  such product in a market: no section.
- Only opacity and transform move (the line is revealed by a clip). Nothing is pinned under reduced motion or in a window it does not fit: the steps
  are buttons then. The scene is hidden from screen readers; the four steps and the link to all the prices are words in the HTML.
- `components/home/SearchTries.tsx`: up to four searches under the hero's box. A tap types one letter by letter, as keys would, so the box's own list
  opens. It never sends the search. On a phone the box is not focused, because the keyboard would cover the list.
- Counted as `home_moving` `story:step:N`, `story:open` and `story:try:N`. The shared files are the same on every site; `story-site.tsx` and
  `HomeStory.tsx` are each site's own. `tests/price-story.test.ts`.
- Here: the hero's search had no list of its own, so nothing could open. `components/HomeSearch.tsx` gives it one, ranked in the browser over the market's
  existing `/api/index/<market>`, fetched once on the first focus or key (never on load). Without scripts it is the same plain form to `/search`.
- The "Suggested for you" card does not open itself over the story's prices, as over a buy button (`.ps-scene` in `SuggestPanel.tsx`, the same file on the six
  non-card sites); it opens right after, and its tab stays.

## 2026-12-29 · The scroll story sits after the ads and the products (owner)

"the scroll through demo should come after and all the ads and everything should still be the main focus on the homepage"

- `HomeStory` moves from right under the hero to below the ads, the moving prices, the product rows and the guides, just above the page's closing
  text and questions. This replaces the place given in the entry above. The story itself and the searches under the search box are unchanged.
- Never put it above an ad, a price row or a product row again. `tests/home-story-place.test.ts`.

## 2026-12-30 · Price charts: 1 and 7 days free, the full history is Premium (owner)

Bill: "for non-premium accounts, they can only see like a 1-day change and a 7-day change. Whereas for premium users, they get the full
price history data. So the site should default to a 7-day change", and a press on 30 days, 3 months or All should "show like, get premium now".

- Every chart opens on 7 days, for members too. 30D, 3M and All are shown with a small padlock; a press opens one quiet line in place with a
  link to `/premium?from=price_history`. It never opens by itself. A range the record cannot fill yet is not offered (3M needs more than 91
  recorded days), and a product with a week or less has nothing locked. Rules: `src/lib/history-access.ts`, `components/HistoryRanges.tsx`.
- Pages and the quick view's data are one CDN copy for everyone, so they carry only the last week and the number of recorded days. A member's
  browser asks for the rest from its own CDN-cached route. The lock is on the page, like the Gold tools: the record itself is no secret.
- **The paid ranges draw the shops' own prices only**, never eBay's or Amazon's: their terms do not let us sell their data.
- Market index charts, a member's own collection chart and guide texts are not changed.

## 2026-12-30 · The item page follows the quick view (owner)

"I want that structure for our item pages as well. Right now we have the best price on the item page. I don't like that ... We don't need to
have that there. Yeah, have the same format, please."

- Left: the photo and the name, the price alert. Right: eBay, the price history, then the price rows. A
  block with nothing in it is not drawn. A phone reads one column: product, eBay, history, alert, rows.
- The best-price box and the jump links are gone. The one-line answer under the name stays (search and AI assistants quote it), with one link
  down to the price rows.
- The listings are the quick view's own blocks and data: no new call to eBay, never a price row, a rank or "the cheapest".
- Unchanged: addresses, titles, the h1, JSON-LD, the order of the price rows.
- `tests/item-page-order.test.ts`.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30 · No page spotlights the best price or the store that has it (owner)

"we should not have like an area saying like just specifically spotlighting the best price, like buy from, like cheapest at this site [...] It should be like
a non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top [...] I think it should be like global
standard."

- Gone everywhere: a box, sticky bar, button, tile line, answer sentence, FAQ answer, share text or link picture that names one store as the cheapest.
- In their place: "From $X · N stores" and a link to the price rows. On a phone the bar at the bottom says "See all prices" and goes to the rows.
- Kept: the rows themselves with the small Best price tag, paid rows on top, lists of deals on several products, carts and basket plans, price alerts.
- Expect fewer one-tap clicks to stores from the release date: the short cuts to one store are gone. It is not a fault.
- `tests/no-price-spotlight.test.ts`.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2026-12-31 · A fast scroll speeds the home page's scroll animations up and skips none (owner)

"if I scroll relatively or moderately fast then it skips a lot of the animations which sucks - it should just speed it up but not skip them".
Measured: even a steady 500 pixels a second showed step 1 and then nothing until the scroll rested, because a passing scroll was kept from
changing anything (2026-12-29) and then went straight to the last. That rule is gone.

- `components/home/use-moving-stage.ts` (the same file on every site): the steps follow the scroll one after another, up or down, none left out.
  When the scroll is quicker than they are, every animation on the stage runs quicker (its playback rate, at most 6 times, no step under 240 ms)
  and is back at its calm pace once it has caught up. A tap still goes straight there; reduced motion is unchanged.
- The stage stands still a little longer (56% of a screen for a step of the story, was 42; 44% for a board of moving prices where there is one,
  was 38), so that a quick scroll has room for all of them.
- The story's search results had been there before the search was typed (the CSS variable they wait for was out of their reach). They now arrive as
  it is typed, and the typing is a fifth quicker.
- Checked at 500 to 5,000 pixels a second, with thumb flicks on a slowed phone and with a wheel: every step shows up to about 1,500 a second and
  on repeated flicks. A single sweep of three or more screens a second can carry the stage off the screen before its last step.
  `tests/price-story.test.ts`.

## 2026-12-31 · Google reads a short list; every other engine keeps every page (owner: "less is more")

- Bill: "lets cut down on stuff to make our SEO better - less is more". We listed 3,051 addresses. In 90 days Google showed about a third, 167 of
  them ten times or more, and 19 had a click.
- `lib/google-core.ts` now decides what Google is asked to read: the US and UK lists (home, deals, retiring soon, themes, price bands, stats), their set pages for
  sets of 500 pieces or more from 2024 on, every market's home page, the guides, and the 24 set pages somebody reached from Google. About 620 addresses.
- The rest say noindex to Google by name only. They stay live, linked and in the full list (`lib/all-pages.ts`) that IndexNow sends to Bing and the others.
- The rule reads pieces and year, never stock or price, so a page does not flip in and out. A smaller cut than the other dropped-out sites' (150 to
  350) because Google was still showing the UK set pages in December.
- Off switch: `GOOGLE_CORE_ONLY = false`. Read on 10 and 24 January. `tests/google-core.test.ts`.

## 2027-01-01 · Short dated notes on a set's page (owner: "All", from the daily ideas)

- `src/content/set-notes.ts`: LEGO's early access and its free gifts for one set, each with its source, its markets and a last day after which
  it goes by itself. First used for the Clock Tower (11391): Insiders from 1 January, everyone from 4 January, a free Ticket Booth (50029).
- LEGO publishes no end date for the gift, so the note says so and comes down after two weeks. `tests/set-notes.test.ts`.

## 2027-01-01: The region row is on the phone home page (owner)

Owner: "On mobile phone we should include the region switcher on the home page to pick a region".

- The home had no region row on a phone. It now has one line under the search: flag and code, every region in view.
- `globals.css` `region-strip` is the same block on every site; the header keeps its own region menu. Nothing changes at 640px and up.
  `tests/phone-region-row.test.ts`.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-01: Hidden from Google no longer means hidden from Brave and Claude

Owner, 1 Jan: "we need to capture all of these AEO opportunities". A page held back from Google alone carried
`<meta name="googlebot" content="noindex, follow">`. Brave, one of the indexes Claude answers from, has no sitemap or IndexNow: it meets
pages through its own browser, and that code (`brave/web-discovery-project`) throws away a page when the letters "noindex" stand anywhere
in its `<head>`, without asking which engine they name. Read live the same day: seen on our other sites; this one builds the same tag.
The tag now says `none`, Google's documented short form of `noindex, nofollow`. Google's answer is the same, the page stays out; the only
difference is that it no longer follows that page's links, and the pages we want in Google are linked from the home page and the
sitemap. Not a header (`X-Robots-Tag: googlebot: noindex`): we could not confirm that Bing reads the name in it. Brave still has to meet
each page, so this opens the door and promises nothing. Undo: write `{ index: false, follow: true }` back.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: eBay and Amazon always open the price rows; one "View deal" button

Bill, 2 January 2027: "EVEN IF THERE ISNT A PRICE - THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO PRICE JUST MAKE THE BUTTON SAY
"CHECK ON XXX"", "ALL OTHER VIEW DEALS SHOULD BE GREY - BUT THE EBAY AND TCG PLAYER AND AMAZON ONES ARE GREEN", on all our sites. TCGplayer does not sell what this
site compares, so here it is eBay, then Amazon.

- Both rows are always drawn, each a tagged link; with no price the button says where it goes and no number is made up.
- The quick view has an Amazon row too: it is opened by the visitor for that one set. Pop-ups still never carry Amazon. The labelled eBay estimate stays, with "Check on eBay".
- One button, two colours, same words: `lib/buy-button.ts`, pinned by `tests/three-rows.test.ts`. Green is no claim of being cheapest: the small tags still say that.

## 2027-01-02: small region switches where prices are read

Bill: "there should be some more small areas that helps the users switch regions in our websites". The header and the home page had the switch; someone who
landed on a list, an item or a quick view had to scroll back up for it. `src/components/RegionLine.tsx` is one line, a flag and the region's name with the browser's own
menu behind it, and it now stands on lists, by the price rows, in the quick view and in the footer wherever one was missing. It is 6 files here.

- The choices are the site's own `REGIONS`: a region added or closed changes every switch with no edit.
- It uses the header's own way of switching, so the pick is remembered and the page reprices or moves to the same page in that region.
- Never a pop-up, a banner or a heading, and no price is converted. 32px to the eye, 44px to a finger.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.

## 2027-01-02: Premium leads with the price lock

Owner: "Please make it clear that the prices are locked in for premium and it wont go up if you pay today when the prices go up"; "this is a big
selling point". The promise was the last clause of a small grey note.

- Under the plan page's main button there is now one plain box (`components/plans/PriceLock.tsx`): the lock first, then the March rise and what
  waiting costs. Each paid plan says its own price is locked in, and so do the padlock offers.
- It always names the normal price, never the New Year one: that 20% lasts a year, then the joined-at price applies.
- What is true in the billing: a running plan stays on the price it was bought at, monthly or yearly. Changing plan or billing, or cancelling and
  joining again, takes that day's price, and a pass is paid once and locks nothing. The page says so under "Will my price go up?".
- So never move a member's running plan to a dearer price: the page promises it. The dated box goes by the clock on 1 March 2027; the lock stays.
- `tests/price-lock.test.ts`.
