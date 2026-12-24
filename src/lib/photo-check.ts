// The ops monitor's look at the photos on the live pages (scripts/ops-monitor.ts; DECISIONS.md, 2026-12-23).

/** The photos a page draws, in its order. */
export const drawnPhotos = (html: string) => [...html.matchAll(/<img\b[^>]*?\ssrc="(https:[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));

/** `kb` 0: no photo came back. One missing photo is a shop that took its product down; a quarter missing is a server that changed. */
export function photoCheck(photos: { url: string; kb: number }[]): [ok: boolean, detail: string] {
  const missing = photos.filter((p) => !p.kb);
  const heavy = photos.filter((p) => p.kb > 1024);
  const servers = [...new Set([...missing, ...heavy].map((p) => new URL(p.url).host))];
  const ok = photos.length > 0 && missing.length * 4 < photos.length && heavy.length === 0;
  return [ok, `${photos.length} asked, ${missing.length} missing, ${heavy.length} over 1 MB${servers.length ? ` (${servers.join(", ")})` : ""}`];
}
