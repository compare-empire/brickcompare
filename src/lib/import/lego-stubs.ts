// New sets LEGO.com already lists that Rebrickable's catalogue does not have yet (2026-12-17, "make sure all our sites are up
// to date with the newest releases"). Rebrickable adds a wave weeks after LEGO.com puts it on "Coming soon" or pre-order, and
// the import drops every number the catalogue lacks, so the whole January 2027 wave (Ferrari F80, Dune Sandworm, the 2027 F1
// cars...) had no page. A stub is built from LEGO.com's own listing facts only (its name, theme, piece count and picture) and
// gives way to Rebrickable's row the day Rebrickable lists the number. Nothing is invented: no year is claimed beyond the one
// LEGO.com's "Coming soon on <date>" text names, else the year we first see it on sale. Indexing is unchanged: a set page is
// indexable only with 2+ stores in stock in its region, so a coming-soon stub stays out of Google until stores carry it.
import { displayTheme, NOT_SETS } from "../themes";
import type { CatalogSet, LegoListing } from "../types";

/** LEGO.com's own theme names, mapped to the catalogue's display themes so a stub sits in the right theme page. */
const LEGO_THEME: Record<string, string> = {
  "LEGO Icons": "Icons",
  NINJAGO: "Ninjago",
  DUPLO: "Duplo",
  "Creator 3-in-1": "Creator",
  "LEGO Super Mario": "Super Mario",
  "LEGO Fortnite": "Fortnite",
  "LEGO Editions": "Editions",
  "LEGO Gabby's Dollhouse": "Gabby's Dollhouse",
  BrickHeadz: "Brickheadz",
  "LEGO Cutelings": "Cutelings",
  "LEGO SMART Play": "SMART Play",
  "LEGO Art": "Art",
  "LEGO Architecture": "Architecture",
  "LEGO DREAMZzz": "DREAMZzz",
  "LEGO Ideas": "Ideas",
  "LEGO Animal Crossing": "Animal Crossing",
  "LEGO Wicked": "Wicked",
  "LEGO Minecraft": "Minecraft",
  "LEGO Bluey": "Bluey",
  "LEGO Pokémon": "Pokémon",
  "LEGO One Piece": "One Piece",
  "Sonic the Hedgehog": "Sonic The Hedgehog",
  Batman: "DC",
  Frozen: "Disney",
  "Spider-Man": "Marvel",
};

/** Not sealed sets a collector buys: motors and hubs, the Pick a Brick configurator, key chains, gear. */
const NOT_STUB_THEMES = new Set(["Powered UP", "Pick A Brick", "Key Chains", "Gear", "Books", "Magnets"]);

export function stubTheme(legoTheme: string | undefined): string {
  const t = (legoTheme ?? "").trim();
  if (!t) return "Other";
  return LEGO_THEME[t] ?? displayTheme(t);
}

/** The year LEGO.com's own text names ("Coming soon on January 1, 2027"), else the year given. */
export function stubYear(availText: string | undefined, fallbackYear: number): number {
  const m = /\b(20\d\d)\b/.exec(availText ?? "");
  return m ? Number(m[1]) : fallbackYear;
}

/**
 * Catalogue rows for the set numbers LEGO.com lists in any market that the catalogue lacks. `listings` is every market's
 * LEGO.com read; the first market that names a set gives its facts (the US first when REGIONS lists it first).
 */
export function legoStubs(known: ReadonlySet<string>, listings: Record<string, LegoListing>[], year: number): CatalogSet[] {
  const out = new Map<string, CatalogSet>();
  for (const market of listings)
    for (const [n, l] of Object.entries(market)) {
      if (known.has(n) || out.has(n)) continue;
      if (!/^\d{4,6}$/.test(n)) continue;
      const name = l.name?.trim();
      if (!name) continue;
      const legoTheme = (l.theme ?? "").trim();
      if (NOT_STUB_THEMES.has(legoTheme) || /\bkey\s*chain\b|\bmagnet\b|\bcreate\s+a\s+minifigure\b/i.test(name)) continue;
      const theme = stubTheme(legoTheme);
      if (NOT_SETS.has(theme)) continue;
      const pieces = l.pieces ?? 0;
      // A minifigure blind bag is a few pieces; anything else under ten is a part or an accessory.
      if (pieces <= 0 || (pieces < 10 && theme !== "Minifigures")) continue;
      out.set(n, { n, name, year: stubYear(l.availText, year), theme, pieces, ...(l.img?.startsWith("https://") ? { img: l.img } : {}), fromLego: true });
    }
  return [...out.values()];
}
