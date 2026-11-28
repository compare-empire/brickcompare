"use client";
// "3 hours ago", computed in the browser so a cached page never shows a stale age. The server renders the date itself.
import { useEffect, useState } from "react";

export function ago(iso: string, now = Date.now()): string {
  const ms = now - Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  const h = Math.floor(ms / 3600000);
  if (h < 1) return "under an hour ago";
  if (h < 48) return `${h} hour${h === 1 ? "" : "s"} ago`;
  return `${Math.floor(h / 24)} days ago`;
}

/** Past 12 hours the age turns amber (the family's freshness rule, owner 24 Nov): a buyer sees which prices may have moved. */
export function Ago({ iso }: { iso: string }) {
  const [s, set] = useState(() => iso.slice(0, 10));
  const [old, setOld] = useState(false);
  useEffect(() => {
    set(ago(iso));
    setOld(Date.now() - Date.parse(iso) > 12 * 3600000);
  }, [iso]);
  return (
    <time dateTime={iso} className={old ? "stale" : undefined} title={old ? "Read over 12 hours ago: the price may have changed" : undefined}>
      {s}
    </time>
  );
}
