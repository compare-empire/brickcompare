import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE } from "@/site.config";
import { ToolSwitch } from "@/components/premium/ToolSwitch";
import { readGold } from "@/lib/gold-file";
import { GOLD_MARKETS } from "@/lib/gold-source";
import { previewOf } from "@/lib/gold-tools";
import { globalAlternates } from "@/lib/seo";
import { toolById } from "@/lib/plans";

// /premium/<tool>: the Gold and Diamond tools (owner, 2026-12-25; DECISIONS.md). Vercel's CDN keeps one copy (next.config.js). The page
// carries each market's first rows only; a member's browser loads the rest (ToolPage). Noindex: tools, not search pages.
export const dynamic = "force-dynamic";

type Props = { params: { tool: string } };

export function generateMetadata({ params }: Props): Metadata {
  const t = toolById(params.tool);
  if (!t) return {};
  return {
    title: { absolute: `${t.name}: ${t.line} | ${SITE.name}` },
    description: `${t.intro} From real stores' daily prices.`,
    robots: { index: false, follow: true },
    alternates: globalAlternates(`/premium/${t.id}`),
  };
}

export default function GoldToolPage({ params }: Props) {
  const t = toolById(params.tool);
  if (!t) notFound();
  const markets = Object.fromEntries(GOLD_MARKETS.flatMap((m) => {
    const f = readGold(m);
    return f ? [[m, { preview: previewOf(t.id, f), through: f.through }]] : [];
  }));
  return (
    <main className="wrap plan-page">
      <ToolSwitch id={t.id} markets={markets} />
    </main>
  );
}
