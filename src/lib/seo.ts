import type { Metadata } from "next";
import { SITE } from "@/site.config";
import { linkPhoto } from "./images";
import { listInGoogleCore } from "./google-core";
import { REGION, REGIONS, regionPath, type Region } from "./regions";

/** What Reddit, Discord, X and WhatsApp show with a link to a page that has no picture of its own (DECISIONS.md, 2026-12-23). */
export const SHARE_IMAGE = { url: "/og.jpg", width: 2400, height: 1260, alt: "BrickCompare: LEGO set prices, side by side. Grogu, Pikachu, the Back to the Future Time Machine, a bouquet of roses and Stitch, built from LEGO bricks" };

/** What apps show with a link to a page about one thing: its own photo, or the site's picture when it has none. Title: the page's own. */
export function linkCard(photo: string | null | undefined, region: Region, path: string): Metadata["openGraph"] {
  return { siteName: SITE.name, type: "website", locale: "en", url: `${SITE.url}${regionPath(region, path)}`, images: [photo ? { url: linkPhoto(photo) } : SHARE_IMAGE] };
}

/** Canonical + hreflang for a page that exists in every market. `indexable` says which markets' versions are in the cluster (a set page's caller also asks
 *  setInGoogleCore). */
export function regionAlternates(path: string, self: Region, indexable: (r: Region) => boolean = () => true): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const r of REGIONS) {
    if (r !== self && !indexable(r)) continue;
    if (r !== self && !path.startsWith("/set/") && !listInGoogleCore(r, path)) continue; // Google is not asked to read that copy (lib/google-core.ts)
    for (const code of REGION[r].hreflang) languages[code] = `${SITE.url}${REGION[r].prefix}${path === "/" ? "" : path}` || SITE.url;
  }
  languages["x-default"] = `${SITE.url}${path === "/" ? "" : path}` || SITE.url;
  return { canonical: `${SITE.url}${REGION[self].prefix}${path === "/" ? "" : path}` || SITE.url, languages };
}

/** Pages that are the same everywhere (about, privacy, the collection): one URL, hreflang to itself. */
export function globalAlternates(path: string): Metadata["alternates"] {
  return { canonical: `${SITE.url}${path}`, languages: { en: `${SITE.url}${path}`, "x-default": `${SITE.url}${path}` } };
}

export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
