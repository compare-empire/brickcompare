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

/** A colour per big theme for the theme bar, tiles and card dots (our own palette; never a logo or a trademark colour scheme). */
const THEME_COLORS: Record<string, string> = {
  "Star Wars": "#3b5bdb",
  Technic: "#495057",
  Icons: "#c2255c",
  City: "#1c7ed6",
  "Harry Potter": "#7048e8",
  Ninjago: "#2f9e44",
  Friends: "#e64980",
  Marvel: "#e03131",
  DC: "#1864ab",
  Ideas: "#f08c00",
  Creator: "#f76707",
  Duplo: "#fab005",
  Disney: "#4263eb",
  Speed: "#d6336c",
  "Speed Champions": "#d6336c",
  Architecture: "#868e96",
  Botanicals: "#37b24d",
  Minecraft: "#5c940d",
  "Jurassic World": "#2b8a3e",
  DREAMZzz: "#9c36b5",
  Art: "#1098ad",
  Classic: "#f59f00",
  Minifigures: "#fd7e14",
  Animal: "#74b816",
  Sonic: "#1971c2",
  "Super Mario": "#e8590c",
  Wicked: "#2b8a3e",
};
export function themeColor(theme: string): string {
  if (THEME_COLORS[theme]) return THEME_COLORS[theme];
  let h = 0;
  for (const c of theme) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 60% 45%)`;
}

/** The themes in the bar under the header, in this order (the ones people shop most). */
export const BAR_THEMES = ["Star Wars", "City", "Technic", "Friends", "Marvel", "Ninjago", "Harry Potter", "Icons", "Disney", "Super Mario", "Minecraft"];
