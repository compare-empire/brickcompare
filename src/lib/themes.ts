// Display names for Rebrickable's root themes, and the themes the deals page ranks (owner, 2026-11-28: Star Wars, Marvel, Ninjago,
// Icons, Ideas, Harry Potter, Technic, City).
const RENAME: Record<string, string> = {
  "Super Heroes Marvel": "Marvel",
  "Super Heroes DC": "DC",
  "LEGO Ideas and CUUSOO": "Ideas",
  "Dreamzzz": "DREAMZzz",
  "DOTS": "DOTS",
  "LEGO Art": "Art",
  "Educational and Dacta": "Education",
  "Collectible Minifigures": "Minifigures",
  "The Hobbit and Lord of the Rings": "The Lord of the Rings",
  "LEGO Exclusive": "Exclusives",
};

/** Root themes that are not sealed sets a collector buys: books, gear, key chains, loose parts. */
export const NOT_SETS = new Set(["Books", "Gear", "Key Chains", "Magnets", "Bulk Bricks", "Service Packs", "Power Functions", "Supplemental", "Clikits", "Video Games"]);

export function displayTheme(root: string): string {
  return RENAME[root] ?? root;
}

export function themeSlug(theme: string): string {
  return theme
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const DEAL_THEMES = ["Star Wars", "Marvel", "Ninjago", "Icons", "Ideas", "Harry Potter", "Technic", "City"];

/** A set's URL slug: "75192-millennium-falcon". Frozen once given (the set number leads, so a renamed set keeps working). */
export function setSlug(n: string, name: string): string {
  const words = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-[^-]*$/, (m) => (m.length < 3 ? "" : m));
  return words ? `${n}-${words}` : n;
}

/** "75192-millennium-falcon" (or just "75192") → "75192". */
export function setNumberFromSlug(slug: string): string | null {
  const m = /^(\d{3,7})(?:-|$)/.exec(slug);
  return m ? m[1] : null;
}
