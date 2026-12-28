// The lowest-price history as an inline SVG drawn on the server: no chart library, nothing to load on a phone. Every point is a
// day our import (or Compare Empire's daily store read before it) recorded; nothing is interpolated or invented.
import { money, type Region } from "@/lib/regions";

/** `compact`: the quick view's low chart (owner, 2026-12-28; `.chart-sm` in globals.css). */
export function PriceChart({ points, region, rrp, compact = false }: { points: [string, number][]; region: Region; rrp: number | null; compact?: boolean }) {
  if (points.length < 2) return <p className="muted">We started recording this set&rsquo;s price on {points[0]?.[0] ?? "our next import"}. The chart fills in from there.</p>;
  const ys = points.map((p) => p[1]).concat(rrp ? [rrp] : []);
  const min = Math.min(...ys) * 0.95;
  const max = Math.max(...ys) * 1.05;
  const t0 = Date.parse(points[0][0]);
  const t1 = Date.parse(points[points.length - 1][0]);
  // Percentages of the plot: the lines stretch with it, the words are HTML, so they are one size on a phone and a desktop.
  const x = (d: string) => ((Date.parse(d) - t0) / Math.max(1, t1 - t0)) * 100;
  const y = (c: number) => (1 - (c - min) / Math.max(1, max - min)) * 100;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(2)},${y(p[1]).toFixed(2)}`).join(" ");
  const low = points.reduce((a, b) => (b[1] < a[1] ? b : a));
  const ticks = [min, (min + max) / 2, max];
  return (
    <figure className={compact ? "chart chart-sm" : "chart"}>
      <div className="chart-plot">
        <div className="chart-area">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`Lowest price from ${points[0][0]} to ${points[points.length - 1][0]}`}>
            {ticks.map((v) => (
              <line key={v} x1={0} x2={100} y1={y(v)} y2={y(v)} className="grid" />
            ))}
            {rrp ? <line x1={0} x2={100} y1={y(rrp)} y2={y(rrp)} className="rrp" /> : null}
            <path d={line} className="line" />
          </svg>
          {ticks.map((v) => (
            <span key={v} className="chart-y" style={{ top: `${y(v)}%` }}>
              {money(Math.round(v), region)}
            </span>
          ))}
          {rrp ? (
            <span className="chart-rrp" style={{ top: `${y(rrp)}%` }}>
              RRP
            </span>
          ) : null}
          <span className="chart-dot" style={{ left: `${x(low[0])}%`, top: `${y(low[1])}%` }} />
          <span className="chart-x" style={{ left: 0 }}>
            {points[0][0]}
          </span>
          <span className="chart-x" style={{ right: 0 }}>
            {points[points.length - 1][0]}
          </span>
        </div>
      </div>
      <figcaption className="muted">
        Lowest in-stock price each day. Lowest recorded: {money(low[1], region)} on {low[0]}.
      </figcaption>
    </figure>
  );
}
