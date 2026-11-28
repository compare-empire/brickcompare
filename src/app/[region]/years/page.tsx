import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { Years, yearsMetadata } from "@/views/More";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string } }): Metadata {
  return yearsMetadata(reg(params.region));
}

export default function Page({ params }: { params: { region: string } }) {
  return <Years region={reg(params.region)} />;
}
