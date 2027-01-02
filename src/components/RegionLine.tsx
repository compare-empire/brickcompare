"use client";
// A small region switch for the places a visitor reads prices: under a list page's title, above an item's price rows, in the quick view and in the
// footer (owner, 2027-01-02: "there should be some more small areas that helps the users switch regions in our websites").
// It goes where the header's menu goes: the same page in the other market. The markets are REGIONS: one added or dropped needs no change here.
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { pathInMarket, REGION, regionOfPath, REGIONS, type Region } from "@/lib/regions";
import { Flag } from "./Flag";

/** Which of the small switches was used (GA4 region_line). Best-effort. */
function told(to: string, place: string) {
  try {
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "region_line", { to, place });
  } catch {
    /* blocked */
  }
}

/** The flag and name of the region, with the browser's own menu laid over them: 44px to a finger, 32px to the eye. */
function Pill({ place, flag, name, value, options, onPick }: { place: string; flag: ReactNode; name: string; value: string; options: { id: string; name: string }[]; onPick: (to: string) => void }) {
  return (
    <label data-region-select={place} title="Change region" className="rg-pick">
      {flag}
      {name}
      <svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true">
        <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <select
        aria-label="Change region"
        value={value}
        onChange={(e) => {
          told(e.target.value, place);
          onPick(e.target.value);
        }}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function RegionSelect({ region, place, onPick }: { region: Region; place: string; onPick: (to: Region) => void }) {
  return <Pill place={place} flag={<Flag code={region} />} name={REGION[region].name} value={region} options={REGIONS.map((r) => ({ id: r, name: REGION[r].name }))} onPick={(to) => onPick(to as Region)} />;
}

/** "Your region" on a list and in the footer, "Prices for" above a set's rows. */
export function RegionLine({ place = "list" }: { place?: "list" | "prices" | "footer" }) {
  const path = usePathname() || "/";
  return (
    <div data-region-line={place} className="rg-line">
      <span>{place === "prices" ? "Prices for" : "Your region"}</span>
      <RegionSelect region={regionOfPath(path)} place={place} onPick={(to) => window.location.assign(pathInMarket(path, to))} />
    </div>
  );
}
