import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { Minifigures, minifigsMetadata } from "@/views/Minifigs";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  return minifigsMetadata(reg(params.region));
}

export default function Page({ params }: { params: { region: string } }) {
  return <Minifigures region={reg(params.region)} />;
}
