/**
 * Our own mark (owner asked for "a nice logo", 2026-11-28): three bricks standing as a price chart, the shortest (cheapest) in
 * yellow. Two studs per brick, no LEGO logo or lettering. A Santa hat until 27 December (the family's, lib/sale.ts hatOn). The same drawing is src/app/icon.svg (favicon) and the share image.
 */
import { hatOn } from "@/lib/sale";

export function Logo() {
  const hat = hatOn(Date.now());
  return (
    <svg viewBox={hat ? "-4 -12 72 76" : "0 0 64 64"} aria-hidden="true" style={hat ? { overflow: "visible" } : undefined}>
      <rect width="64" height="64" rx="15" fill="#d9480f" />
      <g fill="#fff">
        <rect x="11.5" y="22" width="4.5" height="6" rx="1.2" />
        <rect x="18" y="22" width="4.5" height="6" rx="1.2" />
        <rect x="10" y="26" width="14" height="27" rx="2.2" />
        <rect x="26.5" y="11" width="4.5" height="6" rx="1.2" />
        <rect x="33" y="11" width="4.5" height="6" rx="1.2" />
        <rect x="25" y="15" width="14" height="38" rx="2.2" />
      </g>
      <g fill="#ffd43b">
        <rect x="41.5" y="33" width="4.5" height="6" rx="1.2" />
        <rect x="48" y="33" width="4.5" height="6" rx="1.2" />
        <rect x="40" y="37" width="14" height="16" rx="2.2" />
      </g>
      {hat ? (
        <g data-hat="">
          <path d="M-2 6 C6 -10 22 -14 34 -4 C28 -2 22 2 20 8 Z" fill="#c1121f" />
          <rect x="-4" y="3" width="28" height="7" rx="3.5" fill="#fff" />
          <circle cx="35" cy="-4" r="4.2" fill="#fff" />
        </g>
      ) : null}
    </svg>
  );
}
