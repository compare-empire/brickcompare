// Tells IndexNow (Bing, Yandex, Seznam…) about sitemap pages it has never been sent: a page goes once, when it first qualifies
// for the sitemap, never "everything again each refresh". At most 2,000 a run; the rest go next run. What was sent is
// data/state/indexnow.json (public: URLs only), committed with the data. A failed ping changes nothing and never fails the run.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import sitemap from "../src/app/sitemap";
import { SITE } from "../src/site.config";
import { INDEXNOW_KEY } from "../src/lib/indexnow-key";

const MAX = 2000;
const FILE = "data/state/indexnow.json";

async function main() {
  const state: { sent: Record<string, string> } = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { sent: {} };
  const urls = sitemap().map((e) => e.url).filter((u) => !(u in state.sent)).slice(0, MAX);
  if (!urls.length) return console.log("[indexnow] nothing new");
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE.url).host, key: INDEXNOW_KEY, keyLocation: `${SITE.url}/indexnow-key.txt`, urlList: urls }),
  });
  console.log(`[indexnow] ${res.status} for ${urls.length} URLs`);
  if (res.status < 200 || res.status >= 300) return;
  const day = new Date().toISOString().slice(0, 10);
  for (const u of urls) state.sent[u] = day;
  mkdirSync("data/state", { recursive: true });
  writeFileSync(FILE, JSON.stringify(state) + "\n");
}
main().catch((e) => console.error("[indexnow] skipped:", e));
