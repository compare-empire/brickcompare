// The lowest-price history as an inline SVG drawn on the server: no chart library, nothing to load on a phone. Every point is a
// day our import (or Compare Empire's daily store read before it) recorded; nothing is interpolated or invented.
import { money, type Region } from "@/lib/regions";

export function PriceChart({ points, region, rrp }: { points: [string, number][]; region: Region; rrp: number | null }) {
  if (points.length < 2) return <p className="muted">We started recording this set&rsquo;s price on {points[0]?.[0] ?? "our next import"}. The chart fills in from there.</p>;
  const W = 640;
  const H = 200;
  const pad = { l: 56, r: 12, t: 12, b: 26 };
  const ys = points.map((p) => p[1]).concat(rrp ? [rrp] : []);
  const min = Math.min(...ys) * 0.95;
  const max = Math.max(...ys) * 1.05;
  const t0 = Date.parse(points[0][0]);
  const t1 = Date.parse(points[points.length - 1][0]);
  const x = (d: string) => pad.l + ((Date.parse(d) - t0) / Math.max(1, t1 - t0)) * (W - pad.l - pad.r);
  const y = (c: number) => pad.t + (1 - (c - min) / Math.max(1, max - min)) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ");
  const low = points.reduce((a, b) => (b[1] < a[1] ? b : a));
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Lowest price from ${points[0][0]} to ${points[points.length - 1][0]}`}>
        {[min, (min + max) / 2, max].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="grid" />
            <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" className="axis">
              {money(Math.round(v), region)}
            </text>
          </g>
        ))}
        {rrp ? (
          <g>
            <line x1={pad.l} x2={W - pad.r} y1={y(rrp)} y2={y(rrp)} className="rrp" />
            <text x={W - pad.r} y={y(rrp) - 4} textAnchor="end" className="axis">
              RRP
            </text>
          </g>
        ) : null}
        <path d={line} className="line" />
        <circle cx={x(low[0])} cy={y(low[1])} r={4} className="dot" />
        <text x={pad.l} y={H - 6} className="axis">
          {points[0][0]}
        </text>
        <text x={W - pad.r} y={H - 6} textAnchor="end" className="axis">
          {points[points.length - 1][0]}
        </text>
      </svg>
      <figcaption className="muted">
        Lowest in-stock price each day. Lowest recorded: {money(low[1], region)} on {low[0]}.
      </figcaption>
    </figure>
  );
}
