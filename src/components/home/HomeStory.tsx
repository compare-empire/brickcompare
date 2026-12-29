import { history, historyDays, mostStocked, type SetView } from "@/lib/data";
import { photoAt } from "@/lib/images";
import { pickStory, storyLine, storyRows, type Story } from "@/lib/price-story";
import { inRegion, money, regionPath, type Region } from "@/lib/regions";
import { SITE } from "@/site.config";
import { storyFinds, storyQuery } from "@/lib/story-words";
import { PriceStory } from "./PriceStory";

/** Sets read before the scene settles for one whose price never moved. */
const TRIES = 8;
const DAYS = 90;

const named = (v: SetView) => ({ v, name: `${v.set.n} ${v.set.name}` });
const thumb = (v: SetView) => (v.image ? photoAt(v.image, "thumb") : null);

function storyOf(v: SetView, region: Region, all: SetView[]): Story | null {
  const cash = (cents: number) => money(cents, region);
  const rows = storyRows(v.rows.filter((r) => r.inStock).map((r) => ({ store: r.store.name, cents: r.price })), cash);
  if (!rows) return null;
  const query = storyQuery(v.set.name, all.map((x) => x.set.name));
  const others = storyFinds(query, all.map((x) => ({ x, name: x.set.name }))).filter(({ x }) => x !== v && x.best);
  const seen = new Map(history(v.set.n, region));
  const days = historyDays(region).slice(-DAYS);
  return {
    name: named(v).name,
    img: thumb(v),
    href: regionPath(region, `/set/${v.slug}`),
    query,
    hits: [v, ...others.slice(0, 4).map((o) => o.x)].map((o) => ({ name: named(o).name, img: thumb(o), price: cash(o.best!) })),
    rows,
    stores: v.inStockStores,
    place: inRegion(region),
    line: storyLine(days.map((d) => seen.get(d) ?? null), cash),
  };
}

/** The scroll story under the hero (owner, 2026-12-29): what the site does, on one real set. */
export function HomeStory({ region }: { region: Region }) {
  const all = mostStocked(region);
  const found: Story[] = [];
  for (const v of all) {
    const s = v.image && storyOf(v, region, all);
    if (s && found.push(s) >= TRIES) break;
  }
  const story = pickStory(found);
  if (!story) return null;
  return (
    <div className="home-story">
      <PriceStory stories={{ [region]: story }} only={region} first={region} site={SITE.name} hint="Type a set number, a name or a theme. Today's cheapest price shows before you press Enter." />
    </div>
  );
}
