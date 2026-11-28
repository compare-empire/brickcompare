import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { MinifigPage, minifigMetadata } from "@/views/Minifigs";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string; id: string } }): Metadata {
  return minifigMetadata(params.id, reg(params.region));
}

export default function Page({ params }: { params: { region: string; id: string } }) {
  return <MinifigPage id={params.id} region={reg(params.region)} />;
}
