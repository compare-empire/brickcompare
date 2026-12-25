"use client";

import { useEffect, useState } from "react";
import { ToolPage } from "@/components/plans/ToolPage";
import type { ToolId, ToolView } from "@/lib/gold-tools";
import { PLAN_SITE } from "@/lib/plan-config";
import { REGION, regionFromParam, type Region } from "@/lib/regions";

/** One tool in one market: a single page carries every market's first rows, and the address says which (#au; the US without one). */
export function ToolSwitch({ id, markets }: { id: ToolId; markets: Partial<Record<Region, { preview: ToolView; through: string }>> }) {
  const [r, setR] = useState<Region>("US");
  useEffect(() => {
    const read = () => setR(regionFromParam(location.hash.slice(1)) ?? "US");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const mine = markets[r];
  return (
    <>
      <nav className="plan-markets" aria-label="Market">
        {(Object.keys(markets) as Region[]).map((m) => (
          <a key={m} href={m === "US" ? "#us" : PLAN_SITE.toolHref(id, m)} aria-current={m === r ? "true" : undefined}>
            {REGION[m].name}
          </a>
        ))}
      </nav>
      <ToolPage key={`${id}-${r}`} id={id} market={r} marketLabel={REGION[r].name} region={r} preview={mine?.preview ?? null} through={mine?.through ?? null} />
    </>
  );
}
