"use client";
// The lowest-price history as an inline SVG: no chart library. Every point is a day our import (or Compare Empire's daily store read
// before it) recorded; nothing is interpolated or invented. The page carries the last 7 days; the 1D to All buttons are HistoryRanges.tsx.
import { lastDays, type DayPrice, type WeekOfHistory } from "@/lib/history-week";
import { money, type Region } from "@/lib/regions";
import { changeText, HistoryRanges } from "./HistoryRanges";

/** `compact`: the quick view's low chart (owner, 2026-12-28; `.chart-sm` in globals.css). */
export function PriceChart({ history, n, region, rrp, compact = false }: { history: WeekOfHistory | undefined; n: string; region: Region; rrp: number | null; compact?: boolean }) {
  if (!history || history.recorded < 2) return <p className="muted">We started recording this set&rsquo;s price on {history?.since ?? "our next import"}. The chart fills in from there.</p>;
  return (
    <HistoryRanges<{ history: DayPrice[] }> recorded={history.recorded} since={history.since} src={`/api/history/${region.toLowerCase()}/${n}`}>
      {(days, full) => <Line points={lastDays(full?.history ?? history.week, days)} region={region} rrp={rrp} compact={compact} days={days} />}
    </HistoryRanges>
  );
}

function Line({ points, region, rrp, compact, days }: { points: DayPrice[]; region: Region; rrp: number | null; compact: boolean; days: number }) {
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
  const change = changeText(points[0][1], points[points.length - 1][1], Math.min(days, Math.round((t1 - t0) / 86400000)));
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
        {change ? `${change}. ` : ""}Lowest in-stock price each day; lowest here {money(low[1], region)} on {low[0]}.
      </figcaption>
    </figure>
  );
}
