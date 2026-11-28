// BrickCompare's facts. Engine code reads them from here.
export const SITE = {
  key: "brick",
  name: "BrickCompare",
  shortName: "BrickCompare",
  tagline: "Sealed LEGO sets for less",
  /** Canonical origin: NEXT_PUBLIC_SITE_URL, else the domain we recommend (not bought yet: owner's call). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://brickcompare.app").replace(/\/$/, ""),
  get domain() {
    return new URL(this.url).hostname;
  },
  disclaimer:
    "LEGO® is a trademark of the LEGO Group of companies, which does not sponsor, authorize or endorse this site. BrickCompare is an independent price comparison site.",
  founders: "Bill and George",
  /** Set facts (number, name, theme, year, pieces, minifigures) come from Rebrickable's free catalogue download. */
  catalogCredit: { name: "Rebrickable", url: "https://rebrickable.com/downloads/" },
} as const;
