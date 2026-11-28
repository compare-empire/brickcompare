"use client";
// Amazon's own price on the Amazon row, with the time Amazon gave it (its licence: shown with its time, at most 24 hours). The
// page sits in the CDN, so the browser checks the age again and falls back to "Check price" once the price is 24 hours old.
import { useEffect, useState } from "react";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " New York time";

export function AmazonPrice({ cents, at }: { cents: number; at: string }) {
  const [fresh, setFresh] = useState(true);
  useEffect(() => setFresh(Date.now() - Date.parse(at) < 24 * 3600_000), [at]);
  if (!fresh) return <>Check price</>;
  return (
    <span title={`Amazon.com price as of ${fmt(at)}. Prices and availability are accurate as of that time and are subject to change.`}>
      US${(cents / 100).toFixed(2)}
    </span>
  );
}

export function AmazonAt({ at }: { at: string }) {
  const [fresh, setFresh] = useState(true);
  useEffect(() => setFresh(Date.now() - Date.parse(at) < 24 * 3600_000), [at]);
  return <>{fresh ? `as of ${fmt(at)}` : "Live"}</>;
}
