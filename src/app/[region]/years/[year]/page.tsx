import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { YearPage, yearMetadata } from "@/views/More";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string; year: string } }): Metadata {
  return yearMetadata(params.year, reg(params.region));
}

export default function Page({ params }: { params: { region: string; year: string } }) {
  return <YearPage y={params.year} region={reg(params.region)} />;
}
