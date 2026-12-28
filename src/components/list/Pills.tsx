import { MoreRow } from "@/components/MoreRow";
import { themeColor } from "@/lib/themes";

/** A two-by-two brick in a theme's colour. */
export function BrickArt({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="brick-art" aria-hidden="true">
      <g fill={color}>
        <path d="M5 6.2c0-1 1.3-1.7 3-1.7s3 .7 3 1.7V9H5zM13 6.2c0-1 1.3-1.7 3-1.7s3 .7 3 1.7V9h-6z" />
        <rect x="2.5" y="8.5" width="19" height="11.5" rx="2" />
      </g>
      <path d="M5 6.2c0-1 1.3-1.7 3-1.7s3 .7 3 1.7-1.3 1.6-3 1.6-3-.6-3-1.6zM13 6.2c0-1 1.3-1.7 3-1.7s3 .7 3 1.7-1.3 1.6-3 1.6-3-.6-3-1.6zM4.5 8.5h15a2 2 0 0 1 2 2v.7h-19v-.7a2 2 0 0 1 2-2z" fill="#fff" opacity=".34" />
    </svg>
  );
}

export interface Pill {
  href: string;
  label: string;
  n?: number;
  /** Draws the theme's brick. */
  theme?: string;
  here?: boolean;
}

/** Lists next to this one, as pills in one row that scrolls sideways. */
export function Pills({ label, links }: { label: string; links: Pill[] }) {
  return (
    <MoreRow>
      <nav aria-label={label} className="deck-row">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="type-pill" aria-current={l.here ? "page" : undefined}>
            {l.theme ? <BrickArt color={themeColor(l.theme)} /> : null}
            {l.label}
            {l.n != null ? <small>{l.n.toLocaleString("en-US")}</small> : null}
          </a>
        ))}
      </nav>
    </MoreRow>
  );
}
