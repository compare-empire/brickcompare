/**
 * Our own mark (owner, 2026-11-28: "the brickcompare logo should look more like a lego piece"): one generic 2x2 studded
 * building brick, drawn flat in three-quarter view in the site's orange. Plain studs, no lettering, no red square: nothing
 * of LEGO's own logo. A Santa hat on the back stud until 27 December (the family's, lib/sale.ts hatOn). The same drawing is
 * src/app/icon.svg (favicon) and src/app/apple-icon.png, and stands on the link picture (public/og.jpg).
 */
import { hatOn } from "@/lib/sale";

export function Logo() {
  const hat = hatOn(Date.now());
  return (
    <svg viewBox={hat ? "-4 -12 72 76" : "0 0 64 64"} aria-hidden="true" style={hat ? { overflow: "visible" } : undefined}>
      <g stroke="#6e2204" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M6 22L32 35V55L6 42Z" fill="#d9480f" />
        <path d="M32 35L58 22V42L32 55Z" fill="#a93508" />
        <path d="M32 9L58 22L32 35L6 22Z" fill="#f26a21" />
        </g>
        <g stroke="#6e2204" strokeWidth="1.2">
        <path d="M26.4 11.5V15.5A5.6 2.8 0 0 0 37.6 15.5V11.5Z" fill="#c94210" />
        <ellipse cx="32" cy="11.5" rx="5.6" ry="2.8" fill="#ff8a4c" />
        <path d="M13.4 18V22A5.6 2.8 0 0 0 24.6 22V18Z" fill="#c94210" />
        <ellipse cx="19" cy="18" rx="5.6" ry="2.8" fill="#ff8a4c" />
        <path d="M39.4 18V22A5.6 2.8 0 0 0 50.6 22V18Z" fill="#c94210" />
        <ellipse cx="45" cy="18" rx="5.6" ry="2.8" fill="#ff8a4c" />
        <path d="M26.4 24.5V28.5A5.6 2.8 0 0 0 37.6 28.5V24.5Z" fill="#c94210" />
        <ellipse cx="32" cy="24.5" rx="5.6" ry="2.8" fill="#ff8a4c" />
        </g>
      {hat ? (
        <g data-hat="" transform="translate(15 7) rotate(-10 10 6)">
        <path d="M-2 6 C6 -10 22 -14 34 -4 C28 -2 22 2 20 8 Z" fill="#c1121f" stroke="#6e0a12" strokeWidth="1.2" />
        <rect x="-4" y="3" width="28" height="7" rx="3.5" fill="#fff" stroke="#6e2204" strokeWidth="1.2" />
        <circle cx="35" cy="-4" r="4.2" fill="#fff" stroke="#6e2204" strokeWidth="1.2" />
        </g>
      ) : null}
    </svg>
  );
}
