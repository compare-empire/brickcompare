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
