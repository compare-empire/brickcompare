import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { BandPage, bandMetadata } from "@/views/More";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string; band: string } }): Metadata {
  return bandMetadata(params.band, reg(params.region));
}

export default function Page({ params }: { params: { region: string; band: string } }) {
  return <BandPage slug={params.band} region={reg(params.region)} />;
}
