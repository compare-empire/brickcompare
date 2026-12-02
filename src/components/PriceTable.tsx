// The price table: every store that sells the set in this market, cheapest in stock first, each in its own currency, with when we
// last read it. eBay and Amazon are the first rows, drawn like a store row with their own coloured buttons (owner, 2026-12-02, reversing the BUG-02 "after the stores" order;
// testers read ads above the cheapest store as a paid-for ranking, but the owner wants them on top again): labelled Ad,
// never "Cheapest", outside the sort. eBay claims no price of its own: its row shows OUR labelled typical-price estimate
// (lib/estimate.ts, owner 2026-11-29), never eBay's. Amazon (US) shows Amazon's own price with its time for at most 24
// hours, fetched at build from the Creators API (owner, 2026-11-29; lib/amazon-live.ts), else its search link with no price.
// Store rows keep the link text "link" and stay sorted by price.
import type { SetView } from "@/lib/data";
import { amazonSearchUrl, ebaySearchUrl, storeUrl } from "@/lib/affiliate";
import { money, REGION } from "@/lib/regions";
import { Ago } from "./Ago";
import { amazonLiveFor } from "@/lib/amazon-live";
import { AmazonAt, AmazonPrice } from "./AmazonPrice";
import { estimateNote, typicalPrice } from "@/lib/estimate";

export function PriceTable({ v }: { v: SetView }) {
  const ebay = ebaySearchUrl(v.region, v.set.n, v.set.name, "row");
  const live = amazonLiveFor(v.set.n, v.region);
  const amazon = live?.url ?? amazonSearchUrl(v.region, v.set.n, "row");
  const cheapest = v.bestRow;
  // Our labelled estimate (lib/estimate.ts): on the eBay row and under the table, never on the Amazon row.
  const est = ebay ? typicalPrice(v) : null;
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
                <td className="muted">See listings</td>
              )}
              <td className="muted">New, Buy It Now</td>
              <td className="muted">Live</td>
              <td>
                <a className="pbtn ebay" href={ebay} rel="sponsored nofollow noopener" target="_blank" data-buy="ebay" data-m={v.region} data-p={v.set.n} data-paid="1">
                  Check eBay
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
                  <td className="muted">Check price</td>
                  <td className="muted">On Amazon</td>
                  <td className="muted">Live</td>
                </>
              )}
              <td>
                <a className="pbtn amazon" href={amazon} rel="sponsored nofollow noopener" target="_blank" data-buy="amazon" data-m={v.region} data-p={v.set.n} data-paid="1">
                  Check Amazon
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
                <a className="pbtn store" href={storeUrl(r.url)} rel="nofollow noopener" target="_blank" data-buy={r.store.id} data-m={v.region} data-p={v.set.n} data-r={i + 1}>
                  link
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {est ? (
        <p className="est-note muted">
          ≈ {money(est.cents, v.region)} is our estimate of the typical price, {est.basis === "stores" ? `the middle of ${est.n} in-stock store prices today` : "LEGO's list price"}. It is
          not eBay&apos;s or Amazon&apos;s price: their buttons open their own listings.
        </p>
      ) : null}
    </div>
  );
}
