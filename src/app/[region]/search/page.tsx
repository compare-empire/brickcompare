import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { REGION, regionFromParam, type Region } from "@/lib/regions";
import { regionAlternates } from "@/lib/seo";
import { Search } from "@/components/Search";
import { inRegion } from "@/views/SetPage";

export const dynamic = "force-dynamic";
const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  const r = reg(params.region);
  return { title: `Search LEGO sets in ${inRegion(r)}`, description: `Find any LEGO set by number, name or theme and compare its price in ${inRegion(r)}.`, alternates: regionAlternates("/search", r), robots: { index: false, follow: true } };
}

export default function Page({ params }: { params: { region: string } }) {
  const r = reg(params.region);
  return (
    <main className="wrap">
      <h1>Search LEGO sets in {inRegion(r)}</h1>
      <Search market={r} prefix={REGION[r].prefix} symbol={REGION[r].symbol} />
    </main>
  );
}
