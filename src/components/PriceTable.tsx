// The price table: every store that sells the set in this market, cheapest in stock first, each in its own currency, with when we
// last read it. eBay, then Amazon, are always the first two rows, with a price or without, outside the sort, labelled Ad and never
// "Cheapest". Their buttons are green and every store's is grey, same words (owner, 2027-01-02; lib/buy-button.ts). eBay claims no price of its
// own: its row shows OUR labelled typical-price estimate (lib/estimate.ts, owner 2026-12-05), so its button says "Check on eBay". Amazon (US)
// shows Amazon's own price with its time for at most 24 hours, fetched at build from the Creators API (lib/amazon-live.ts), else
// "Check on Amazon" and no price. Store rows stay sorted by price.
import type { SetView } from "@/lib/data";
import { amazonSearchUrl, ebaySearchUrl, storeUrl } from "@/lib/affiliate";
import { money, REGION } from "@/lib/regions";
import { buyButtonClass, checkButtonLabel, DEAL_LABEL } from "@/lib/buy-button";
import { Ago } from "./Ago";
import { amazonLiveFor } from "@/lib/amazon-live";
import { AmazonAt, AmazonPrice } from "./AmazonPrice";
import { estimateBelowLowest, estimateNote } from "@/lib/estimate";

export function PriceTable({ v }: { v: SetView }) {
  const ebay = ebaySearchUrl(v.region, v.set.n, v.set.name, "row");
  const live = amazonLiveFor(v.set.n, v.region);
  const amazon = live?.url ?? amazonSearchUrl(v.region, v.set.n, "row");
  const cheapest = v.bestRow;
  // Our labelled estimate (lib/estimate.ts): on the eBay row and under the table, never on the Amazon row.
  const est = ebay ? estimateBelowLowest(v) : null;
  const estTitle = est ? estimateNote(est) : undefined;
  return (
    <div className="table-wrap">
      <table className="price-table">
        <thead>
          <tr>
            <th scope="col">Store</th>
            <th scope="col">Price ({REGION[v.region].currency})</th>
            <th scope="col">Stock</th>
            <th scope="col">Stock as of</th>
            <th scope="col">
              <span className="sr-only">Go to store</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {ebay ? (
            <tr className="ad-row paid-ebay">
              <td>
                <span className="store">eBay</span> <span className="tag">Ad</span>
              </td>
              {est ? (
                <td className="num est" title={estTitle}>
                  ≈ {money(est.cents, v.region)} <span className="tag est-tag">Estimate</span>
                </td>
              ) : (
                <td className="muted num">See listings</td>
              )}
              <td className="muted">New, Buy It Now</td>
              <td className="muted">Live</td>
              <td>
                <a className={buyButtonClass("ebay")} href={ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={v.region} data-p={v.set.n} data-paid="1">
                  {checkButtonLabel("ebay")}
                </a>
              </td>
            </tr>
          ) : null}
          {amazon ? (
            <tr className="ad-row paid-amazon">
              <td>
                <span className="store">Amazon</span> <span className="tag">Ad</span>
              </td>
              {live?.cents && live.at ? (
                <>
                  <td className="num">
                    <AmazonPrice cents={live.cents} at={live.at} />
                  </td>
                  <td>In stock on Amazon</td>
                  <td className="muted">
                    <AmazonAt at={live.at} />
                  </td>
                </>
              ) : (
                <>
                  <td className="muted num">Check price</td>
                  <td className="muted">On Amazon</td>
                  <td className="muted">Live</td>
                </>
              )}
              <td>
                <a className={buyButtonClass("amazon")} href={amazon} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={v.region} data-p={v.set.n} data-paid="1">
                  {live?.cents && live.at ? DEAL_LABEL : checkButtonLabel("amazon")}
                </a>
              </td>
            </tr>
          ) : null}
          {v.rows.map((r, i) => (
            <tr key={r.store.id} className={r.inStock ? undefined : "oos"}>
              <td>
                <span className="store">{r.store.name}</span>
                {r === cheapest ? <span className="badge save">Cheapest</span> : null}
                {r.isLego && v.rrp && r.price === v.rrp ? <span className="tag">RRP</span> : null}
              </td>
              <td className="num">{money(r.price, v.region)}</td>
              <td>{r.inStock ? (r.note && r.isLego ? r.note : "In stock") : "Out of stock"}</td>
              <td className="muted">
                <Ago iso={r.seen} />
              </td>
              <td>
                <a className={buyButtonClass(r.store.id)} href={storeUrl(r.url)} rel="nofollow noopener" target="_blank" data-buy={r.store.id} data-m={v.region} data-p={v.set.n} data-r={i + 1}>
                  {DEAL_LABEL}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {est ? (
        <p className="est-note muted">
          ≈ {money(est.cents, v.region)} is our estimate, 2.5% under the lowest of {est.n} in-stock store price{est.n === 1 ? "" : "s"} today. It is
          not eBay&apos;s or Amazon&apos;s price: their buttons open their own listings.
        </p>
      ) : null}
    </div>
  );
}
