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
branch). The data commit carries `[deploy]` only while the repository variable `RELEASES` is `on`, and it stays off until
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
- eBay and Amazon are tagged search rows with the text "link" and no price (EPN campaign 5339155912, customid
  `brick-<region>-<placement>-<set>`; Amazon tags in `src/lib/regions.ts`). They are labelled Ad and never counted as
  "the cheapest". No eBay Browse calls until the owner gives the site a keyset share. Never ask eBay for anything.
- Store reads go only through `scripts/polite-http.ts`: robots.txt is obeyed, the User-Agent is honest, requests to a
  host are 1.5 seconds apart, and a 401, 403 or 429 stops that host. Never work around a block. Walmart, Target,
  BrickLink and Amazon's pages are never read.

## SEO

- The US is the root. `/au`, `/uk`, `/ca`, `/eu` and `/sg` are hreflang alternates, each its own canonical
  (`src/lib/seo.ts`). A set page is indexable and in the sitemap only when 2+ stores in that region have it in stock.
- Public URLs are frozen: `/set/<number>-<name>` and `/<region>/set/...`. A wrong slug 308s to the right one. Hosts
  never change. No ads, no pop-ups, no interstitials. A page carries at most one prompt per visit.

## Checks

```
npm run typecheck
npm run lint
npm test
npm run build
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
