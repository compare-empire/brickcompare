// "Check on eBay / Amazon" promo buttons (owner, 2026-11-28: no eBay or Amazon API, but "have our affiliates and promos like
// check on this site"). Tagged search links only: no price is claimed, each is labelled Ad and rel sponsored, and neither is ever
// "the cheapest". Singapore has neither programme, so nothing shows there.
import { amazonSearchUrl, ebaySearchUrl } from "@/lib/affiliate";
import type { Region } from "@/lib/regions";

export function CheckElsewhere({ region, n, name, placement, query }: { region: Region; n: string; name: string; placement: string; query?: string }) {
  const ebay = ebaySearchUrl(region, n, name, placement, query);
  const amazon = query ? null : amazonSearchUrl(region, n, placement);
  if (!ebay && !amazon) return null;
  return (
    <p className="check-elsewhere">
      <span className="tag">Ad</span>
      {ebay ? (
        <a className="btn ghost sm" href={ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={region} data-p={n} data-paid="1">
          Check on eBay
        </a>
      ) : null}
      {amazon ? (
        <a className="btn ghost sm" href={amazon} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={region} data-p={n} data-paid="1">
          Check on Amazon
        </a>
      ) : null}
    </p>
  );
}
