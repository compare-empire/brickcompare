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

export function Ago({ iso }: { iso: string }) {
  const [s, set] = useState(() => iso.slice(0, 10));
  useEffect(() => set(ago(iso)), [iso]);
  return <time dateTime={iso}>{s}</time>;
}
