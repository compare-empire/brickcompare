// Store health and freshness (the family's ops monitor pattern): reads data/meta.json and the LEGO.com files, and the live site
// when SITE_URL is set. Prints every check; exits 1 when any is RED so GitHub emails the owner.
import { readFileSync, existsSync } from "fs";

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
  }
  for (const c of checks) console.log(`${c.ok ? "OK " : "RED"} ${c.name}: ${c.detail}`);
  const red = checks.filter((c) => !c.ok);
  if (red.length) {
    console.log(`\n${red.length} check(s) RED`);
    process.exit(1);
  }
}
main();
