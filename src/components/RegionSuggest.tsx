"use client";
// On a US page, a visitor whose clock says they are in another market we cover gets ONE quiet line offering that market's prices
// (DexCompare's RegionSuggest). It is the page's one prompt; dismissed, it stays gone in this browser. Never a redirect.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { REGION, type Region } from "@/lib/regions";
import { regionOfPath } from "./RegionNav";

function guess(): Region | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/^Australia\//.test(tz)) return "AU";
    if (tz === "Europe/London" || tz === "Europe/Belfast") return "UK";
    // Any other European clock is offered the EU (euro) prices, as DexCompare does: the EU shops ship across Europe, and a
    // shopper in Warsaw, Stockholm or Prague is closer to a euro price than a US one (owner, 2026-12-19: "EU prices on the websites").
    if (/^Europe\//.test(tz)) return "EU";
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal)$/.test(tz)) return "CA";
    if (tz === "Asia/Singapore") return "SG";
  } catch {}
  return null;
}

export function RegionSuggest() {
  const path = usePathname() || "/";
  const [to, setTo] = useState<Region | null>(null);
  useEffect(() => {
    if (regionOfPath(path) !== "US" || /^\/(collection|account|watches|about|privacy|terms|methodology|disclosure)/.test(path)) return;
    try {
      if (localStorage.getItem("bc:region-dismissed")) return;
    } catch {}
    const g = guess();
    if (g)
      try {
        sessionStorage.setItem("bc:prompted", "1");
      } catch {}
    setTo(g);
  }, [path]);
  if (!to) return null;
  const R = REGION[to];
  return (
    <div className="region-suggest" role="region" aria-label="Your market">
      <span>
        Shopping from {R.name}? See prices in {R.currency} at stores that ship to you.
      </span>
      <a className="btn sm" href={`${R.prefix}${path === "/" ? "" : path}`}>
        Show {R.short} prices
      </a>
      <button
        className="linkish"
        onClick={() => {
          try {
            localStorage.setItem("bc:region-dismissed", "1");
          } catch {}
          setTo(null);
        }}
      >
        No thanks
      </button>
    </div>
  );
}
