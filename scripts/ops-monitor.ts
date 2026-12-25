// Store health and freshness (the family's ops monitor pattern): reads data/meta.json and the LEGO.com files, and the live site
// when SITE_URL is set. Prints every check; exits 1 when any is RED so GitHub emails the owner.
import { readFileSync, existsSync } from "fs";
import { pricedSets } from "../src/lib/data";
import { drawnPhotos, photoCheck } from "../src/lib/photo-check";
import type { Region } from "../src/lib/regions";

type Check = { name: string; ok: boolean; detail: string };
const checks: Check[] = [];
const add = (name: string, ok: boolean, detail: string) => checks.push({ name, ok, detail });
const hours = (iso?: string | null) => (iso ? (Date.now() - Date.parse(iso)) / 3600000 : Infinity);

async function main() {
  const meta = existsSync("data/meta.json") ? JSON.parse(readFileSync("data/meta.json", "utf8")) : null;
  add("Import ran in the last 14 hours", hours(meta?.updatedAt) <= 14, `last ${meta?.updatedAt ?? "never"}`);
  for (const [r, m] of Object.entries((meta?.regions ?? {}) as Record<string, { storesRead?: Record<string, { at: string; taken: number }>; lego?: { updatedAt?: string | null; run?: { stopped?: string } } }>)) {
    const stores = Object.entries(m.storesRead ?? {});
    const stale = stores.filter(([, s]) => hours(s.at) > 48).map(([k]) => k);
    // One stale store is a note (Compare Empire's read stops a store that blocks it); half of a market stale is RED.
    if (stores.length) add(`${r} stores read in the last 48 hours`, stale.length * 2 < stores.length, `${stores.length - stale.length} of ${stores.length} fresh${stale.length ? `; stale: ${stale.join(", ")}` : ""}`);
    if (r !== "SG") add(`${r} LEGO.com read in the last 36 hours`, hours(m.lego?.updatedAt) <= 36, `last ${m.lego?.updatedAt ?? "never"}${m.lego?.run?.stopped ? `, stopped: ${m.lego.run.stopped}` : ""}`);
  }
  // Set coverage (audit 2026-11-28): sets two or more stores have in stock, and sets with LEGO's own price. Floors are about half
  // of what the 28 Nov full read gave, so a lost source (a store list, LEGO.com's theme pages) turns RED, not a quiet day.
  const FLOOR: Partial<Record<Region, { two: number; rrp: number }>> = { US: { two: 250, rrp: 400 }, AU: { two: 350, rrp: 450 }, UK: { two: 350, rrp: 400 }, CA: { two: 100, rrp: 400 }, EU: { two: 150, rrp: 400 } };
  for (const [r, f] of Object.entries(FLOOR) as [Region, { two: number; rrp: number }][]) {
    const v = pricedSets(r);
    const two = v.filter((x) => x.inStockStores >= 2).length;
    const rrp = v.filter((x) => x.rrp).length;
    add(`${r} set coverage`, two >= f.two && rrp >= f.rrp, `${two} sets with 2+ stores in stock (floor ${f.two}), ${rrp} with LEGO's RRP (floor ${f.rrp})`);
  }
  // The Gold and Diamond tools' files (lib/gold-file.ts, 2026-12-25): people pay for them, so files that stopped being written are RED.
  const gold = existsSync("public/gold/gold-US.json") ? JSON.parse(readFileSync("public/gold/gold-US.json", "utf8")) : null;
  add("Premium tool files", hours(gold?.through) <= 72, `US ${gold?.rows?.length ?? 0} rows, ${gold?.through ?? "never written"}`);
  // Amazon.com ASINs (owner, 2026-11-29). "off" (no keys yet) and "refused" (Amazon has not opened the store's API access yet) are
  // shown, not RED: the row keeps its search link. A pass that has not run for 36 hours is RED.
  const amz = existsSync("data/amazon/status-us.json") ? JSON.parse(readFileSync("data/amazon/status-us.json", "utf8")) : null;
  if (amz) add("Amazon ASINs (US)", amz.state !== "ok" || hours(amz.at) <= 36, `${amz.state}${amz.known != null ? `, ${amz.known} ASINs known` : ""}${amz.note ? `: ${amz.note}` : ""}, last ${amz.at}`);
  // Bing (and Copilot, Yahoo and DuckDuckGo, which read its index) hears of changed pages after each release (scripts/indexnow-submit.ts),
  // twice a day. A week with none accepted means the wait never sees a release live, or IndexNow refuses the key.
  const ping = existsSync("data/state/indexnow.json") ? (JSON.parse(readFileSync("data/state/indexnow.json", "utf8")).at as string | undefined) : undefined;
  add("Bing told of changed pages in the last 7 days", hours(ping ?? "2026-12-22T12:00:00Z") <= 168, `last ${ping ?? "none yet since 22 December 2026"}; steps "Wait until the release is live" and "IndexNow" of Refresh prices`);
  const site = process.env.SITE_URL;
  if (site) {
    for (const path of ["/", "/au", "/retiring-soon", "/alert-feed.json"]) {
      try {
        const r = await fetch(`${site}${path}`, { signal: AbortSignal.timeout(20000) });
        add(`Live ${path}`, r.ok, `HTTP ${r.status}`);
      } catch (e) {
        add(`Live ${path}`, false, (e as Error).message);
      }
    }
    // The photos are the shops', LEGO.com's and Rebrickable's own, asked for at the size they are drawn (lib/images.ts, 2026-12-23).
    // A server that stops cutting them gives broken photos, or files of several MB again.
    const photos = new Set<string>();
    for (const path of ["/", "/themes/star-wars", "/minifigures"]) {
      const html = await fetch(`${site}${path}`, { signal: AbortSignal.timeout(20000) }).then((r) => r.text(), () => "");
      for (const src of drawnPhotos(html).slice(0, 12)) photos.add(src);
    }
    const asked = await Promise.all([...photos].map(async (url) => {
      const file = await fetch(url, { headers: { accept: "image/avif,image/webp,image/*" }, signal: AbortSignal.timeout(20000) }).then(async (r) => (r.ok && r.headers.get("content-type")?.startsWith("image/") ? (await r.arrayBuffer()).byteLength : 0), () => 0);
      return { url, kb: Math.round(file / 1024) };
    }));
    const [ok, detail] = photoCheck(asked);
    add("Photos load, and are small", ok, detail);
  }
  for (const c of checks) console.log(`${c.ok ? "OK " : "RED"} ${c.name}: ${c.detail}`);
  const red = checks.filter((c) => !c.ok);
  if (red.length) {
    console.log(`\n${red.length} check(s) RED`);
    process.exit(1);
  }
}
main();
