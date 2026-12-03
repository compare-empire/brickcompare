"use client";
// The bar above the header (lib/sale.ts): the season's chip, our own count of sets under RRP linking our deals page, the
// retiring-soon count, and eBay's own Deals page as a labelled ad. A bar in the page, never a pop-up; the ✕ hides it for the
// visit. The season is read again in the browser so a page the CDN kept switches on time.
import { useEffect, useState } from "react";
import { ebayDealsUrl } from "@/lib/affiliate";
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
  const ebay = ebayDealsUrl(region, "salebar");
  return (
    <div className="sale-bar" data-sale={phase}>
      <div className="sale-bar-in">
        <a href={`${p}/deals`} className="sale-main">
          <span className="sale-chip">{SALE_LABEL[phase]}</span>
          <b>{saleWords(phase, deals, IN[region])}</b>
          <span className="sale-cta">See the deals →</span>
        </a>
        {retiring > 0 ? (
          <a href={`${p}/retiring-soon`} className="sale-sub">
            {retiring} retiring soon
          </a>
        ) : null}
        {ebay ? (
          <a href={ebay} className="sale-ad" rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-paid="1" data-s="salebar">
            eBay Daily Deals
          </a>
        ) : null}
        {ebay ? <small style={{ fontSize: 9, lineHeight: 1, letterSpacing: "0.05em", textTransform: "uppercase", opacity: 0.7 }}>Ad</small> : null}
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
