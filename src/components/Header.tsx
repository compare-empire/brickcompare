"use client";
// The header as a shop's (owner, 2026-11-28: "follow tcgplayer style"): a thin strip with one real fact, the logo, one big search,
// the market and the account, then a dark bar of the themes people shop most. The market is the URL's prefix (/au, /uk…; the US
// is the root), read from the path in the browser, so the layout needs no request data and every page stays cacheable.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { REGION, type Region } from "@/lib/regions";
import { BAR_THEMES, themeSlug } from "@/lib/themes";
import { Logo } from "./Logo";
import { DealStrip } from "./Promos";
import { regionOfPath, RegionSwitch } from "./RegionNav";

const IN: Record<Region, string> = { US: "the US", AU: "Australia", UK: "the UK", CA: "Canada", EU: "Europe", SG: "Singapore" };

export function Header({ retiring }: { retiring: Record<Region, number> }) {
  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const p = REGION[region].prefix;
  const n = retiring[region] ?? 0;
  const [q, setQ] = useState("");
  useEffect(() => {
    try {
      if (/\/search$/.test(location.pathname)) setQ(new URLSearchParams(location.search).get("q") ?? "");
    } catch {}
  }, []);
  return (
    <>
      {n > 0 ? (
        <p className="top-strip">
          <a href={`${p}/retiring-soon`}>
            {n} LEGO set{n === 1 ? " is" : "s are"} retiring soon in {IN[region]}. <u>See them before they go</u>
          </a>
        </p>
      ) : null}
      <header className="site-head">
        <div className="head-in">
          <a href={p || "/"} className="logo" aria-label="BrickCompare home">
            <Logo />
            <span>
              Brick<span className="logo-accent">Compare</span>
            </span>
          </a>
          <form className="head-search" action={`${p}/search`} method="get" role="search">
            <label className="sr-only" htmlFor="head-q">
              Search LEGO sets
            </label>
            <input id="head-q" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sets: 75192, Titanic, Hogwarts…" autoComplete="off" enterKeyHint="search" />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
                <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </form>
          <div className="head-tools">
            <RegionSwitch />
            <a href="/collection" className="head-link">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <rect x="3" y="9" width="18" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                <rect x="6" y="5" width="4" height="4" rx="1" fill="currentColor" />
                <rect x="14" y="5" width="4" height="4" rx="1" fill="currentColor" />
              </svg>
              <span>My collection</span>
            </a>
            <a href="/account" className="head-link">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span>Sign in</span>
            </a>
          </div>
        </div>
      </header>
      <nav className="theme-bar" aria-label="Shop by theme">
        <ul className="theme-bar-in">
          <li>
            <a className="theme-bar-link hot" href={`${p}/deals`}>
              Deals
            </a>
          </li>
          <li>
            <a className="theme-bar-link hot" href={`${p}/retiring-soon`}>
              Retiring soon
            </a>
          </li>
          {BAR_THEMES.map((t) => (
            <li key={t}>
              <a className="theme-bar-link" href={`${p}/themes/${themeSlug(t)}`}>
                {t}
              </a>
            </li>
          ))}
          <li>
            <a className="theme-bar-link" href={`${p}/minifigures`}>
              Minifigures
            </a>
          </li>
          <li>
            <a className="theme-bar-link" href={`${p}/stats`}>
              Stats
            </a>
          </li>
          <li>
            <a className="theme-bar-link dim" href={`${p}/themes`}>
              All themes →
            </a>
          </li>
        </ul>
      </nav>
      <DealStrip />
    </>
  );
}

/** Phones: five big buttons along the bottom, always in reach of a thumb. */
export function BottomNav() {
  const path = usePathname() || "/";
  const region = regionOfPath(path);
  const p = REGION[region].prefix;
  const items: [string, string, string][] = [
    ["Home", p || "/", "M3 11 12 4l9 7v9h-6v-6H9v6H3z"],
    ["Deals", `${p}/deals`, "M4 4h7l9 9-7 7-9-9zM8 8h.01"],
    ["Retiring", `${p}/retiring-soon`, "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"],
    ["Search", `${p}/search`, "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21"],
    ["Collection", "/collection", "M3 9h18v11H3zM6 5h4v4H6zM14 5h4v4h-4z"],
  ];
  return (
    <nav className="bottom-nav" aria-label="Quick links">
      {items.map(([label, href, d]) => (
        <a key={label} href={href} aria-current={path === href ? "page" : undefined}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
