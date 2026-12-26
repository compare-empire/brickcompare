"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PremiumMenu, PremiumMenuList } from "@/components/plans/PremiumMenu";
import { regionOfPath } from "@/lib/regions";
import { usePremium } from "./usePremium";

// Premium in the header (owner, 2026-12-25: a drop-down with every feature, on phones too). A computer gets the panel; this site has
// no phone menu, so on a phone the same button opens the list of tools, one under the other, with the account above it.
export function HeaderPremium() {
  const [open, setOpen] = useState(false);
  // Where the header ends, so the list stops at the foot of the screen and its last row can be reached.
  const [top, setTop] = useState(80);
  const wrap = useRef<HTMLDivElement>(null);
  const v = usePremium();
  const region = regionOfPath(usePathname() || "/");
  const signedIn = v.status === "member" || v.status === "free";
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const out = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", out);
    };
  }, [open]);
  return (
    <>
      <PremiumMenu region={region} className="hp-wide" />
      <div ref={wrap} className="pl hp-phone">
        <button type="button" className="pl-menu-btn premium-cta" aria-expanded={open} aria-controls="hp-list" onClick={() => {
          setTop(Math.max(0, Math.ceil(wrap.current?.closest("header")?.getBoundingClientRect().bottom ?? 80)) + 1);
          setOpen(!open);
        }}>
          Premium
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="m1.5 3 3.5 3.5L8.5 3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div id="hp-list" className="hp-panel" hidden={!open} style={{ "--hp-top": `${top}px` } as CSSProperties}>
          <a className="hp-account" href="/account">{signedIn ? "My account" : "Sign in"}</a>
          <PremiumMenuList region={region} open onNavigate={() => setOpen(false)} />
        </div>
      </div>
    </>
  );
}
