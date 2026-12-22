"use client";
// The bar above the header (lib/sale.ts): the season's chip, our own count of sets under RRP linking our deals page and the
// retiring-soon count; no ad since 22 Dec 2026 (owner). A bar in the page, never a pop-up; the ✕ hides it for the
// visit. The season is read again in the browser so a page the CDN kept switches on time.
import { useEffect, useState } from "react";
import { REGION, type Region } from "@/lib/regions";
import { SALE_LABEL, saleWords, salePhase, type SalePhase } from "@/lib/sale";

const IN: Record<Region, string> = { US: "the US", AU: "Australia", UK: "the UK", CA: "Canada", EU: "Europe", SG: "Singapore" };
const KEY = "bc:sale-closed";

export function SaleBar({ region, deals, retiring }: { region: Region; deals: number; retiring: number }) {
  const [phase, setPhase] = useState<SalePhase>(() => salePhase(Date.now()));
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    setPhase(salePhase(Date.now()));
    try {
      if (sessionStorage.getItem(KEY)) setClosed(true);
    } catch {}
  }, []);
  if (closed) return null;
  const p = REGION[region].prefix;
  return (
    <div className="sale-bar" data-sale={phase}>
      <div className="sale-bar-in">
        <a href={`${p}/deals`} className="sale-main">
          <span className="sale-chip">{SALE_LABEL[phase]}</span>
          <b className="sale-long">{saleWords(phase, deals, IN[region])}</b>
          <b className="sale-short">{deals > 0 ? `${deals} LEGO sets under RRP today` : "See today\u2019s LEGO prices"}</b>
          <span className="sale-cta">See the deals →</span>
        </a>
        {retiring > 0 ? (
          <a href={`${p}/retiring-soon`} className="sale-sub">
            {retiring} retiring soon
          </a>
        ) : null}
      </div>
      <button
        type="button"
        className="sale-x"
        aria-label="Hide this bar"
        onClick={() => {
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
          setClosed(true);
        }}
      >
        ×
      </button>
    </div>
  );
}
