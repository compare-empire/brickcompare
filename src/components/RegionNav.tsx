"use client";
// The market switcher and the region-aware nav links. The market is the URL's prefix (/au, /uk…; the US is the root), read from
// the path in the browser, so the layout needs no request data and every page stays cacheable.
import { usePathname } from "next/navigation";
import { PREFIXED, REGION, REGIONS, type Region } from "@/lib/regions";

export function regionOfPath(path: string): Region {
  const seg = path.split("/")[1]?.toUpperCase();
  return (PREFIXED as readonly string[]).includes(seg ?? "") ? (seg as Region) : "US";
}

function stripRegion(path: string): string {
  const r = regionOfPath(path);
  return r === "US" ? path : path.slice(REGION[r].prefix.length) || "/";
}

const GLOBAL = /^\/(collection|account|watches|about|privacy|terms|methodology|disclosure)(\/|$)/;

export function NavLinks() {
  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const p = REGION[region].prefix;
  const links: [string, string][] = [
    ["Retiring soon", `${p}/retiring-soon`],
    ["Deals", `${p}/deals`],
    ["Themes", `${p}/themes`],
    ["Minifigures", `${p}/minifigures`],
    ["Search", `${p}/search`],
    ["My collection", "/collection"],
  ];
  return (
    <nav className="nav-links" aria-label="Main">
      {links.map(([label, href]) => (
        <a key={href} href={href} className={path === href ? "on" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function RegionSwitch() {
  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const rest = stripRegion(path);
  const global = GLOBAL.test(rest);
  return (
    <details className="region-switch">
      <summary aria-label="Choose your market">{REGION[region].short}</summary>
      <div className="region-menu">
        {REGIONS.map((r) => (
          <a key={r} href={global ? `${REGION[r].prefix}/` : `${REGION[r].prefix}${rest === "/" ? "" : rest}` || "/"} aria-current={r === region ? "true" : undefined}>
            {REGION[r].name} <span>{REGION[r].currency}</span>
          </a>
        ))}
      </div>
    </details>
  );
}
