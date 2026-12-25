"use client";

import type { ReactNode } from "react";
import { usePremium } from "./usePremium";

/** Pop-ups are for visitors only: nothing is drawn until the browser knows, and a member never gets one (owner, 2026-12-13). */
export function NoPopupsForPremium({ children }: { children: ReactNode }) {
  const p = usePremium();
  return p.status === "out" || p.status === "free" ? <>{children}</> : null;
}
