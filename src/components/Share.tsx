"use client";
// Share a set: the phone's own share sheet, else copy the link. Nothing is tracked.
import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn ghost sm"
      onClick={async () => {
        const url = location.href.split("#")[0];
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setDone(true);
            setTimeout(() => setDone(false), 2000);
          }
        } catch {}
      }}
    >
      {done ? "Link copied" : "Share"}
    </button>
  );
}
