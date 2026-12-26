"use client";

import { usePathname } from "next/navigation";
import { PremiumMenu } from "@/components/plans/PremiumMenu";
import { regionOfPath } from "@/lib/regions";
import { usePremium } from "./usePremium";

// Premium in the header (owner, 2026-12-25: a drop-down with every feature, on phones too). This site has no phone menu, so on a
// phone the account stands at the top of the same list. One button for every width (owner, 2026-12-26: it glitched on phones).
export function HeaderPremium() {
  const v = usePremium();
  const region = regionOfPath(usePathname() || "/");
  const signedIn = v.status === "member" || v.status === "free";
  return <PremiumMenu fit region={region} extra={<><a href="/account">{signedIn ? "My account" : "Sign in"}</a></>} />;
}
