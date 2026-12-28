"use client";

import { MemberPlans } from "@/components/plans/MemberPlans";

/** /premium on this site: the shared plan page. */
export function SitePlans() {
  return <MemberPlans views={[{ href: "/watches", label: "My alerts" }, { href: "/account", label: "My account" }]} />;
}
