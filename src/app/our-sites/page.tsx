import type { Metadata } from "next";
import { globalAlternates } from "@/lib/seo";

// Our other sites (the family's one footer link, CLAUDE.md "Two sides, one footer link"). BrickCompare is on the side away from
// the trading-card and wargame sites (TCG_SIDE in the family's lib/family-network.ts does not name it), so it lists only that
// side: brand names, one URL each.
export const dynamic = "force-static";
export const metadata: Metadata = { title: "Our other sites", description: "Other independent price comparison sites run by the BrickCompare team.", alternates: globalAlternates("/our-sites") };

// SportsCardCompare and MotorCompare left on 2026-12-09: both paused (owner: cut the sites that are not earning).
// FigureCompare back on 2026-12-18 (owner: 4-week trial).
const SITES: [string, string, string][] = [
  ["Compare Empire", "https://compareempire.com", "Tech and appliance prices"],
  ["CamCompare", "https://www.camcompare.app", "Camera and lens prices"],
  ["FigureCompare", "https://figurecompare.com", "Anime figure prices"],
  ["ScentCompare", "https://scentcompare.app", "Perfume and cologne prices"],
];

export default function Page() {
  return (
    <main className="wrap prose">
      <h1>Our other sites</h1>
      <p>BrickCompare is one of a few independent price comparison sites run by the same small team.</p>
      <ul>
        {SITES.map(([name, url, what]) => (
          <li key={url}>
            <a href={url} rel="nofollow">{name}</a>: {what}
          </li>
        ))}
      </ul>
    </main>
  );
}
