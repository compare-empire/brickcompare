import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { SetPage, setMetadata } from "@/views/SetPage";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string; slug: string } }): Metadata {
  return setMetadata(params.slug, reg(params.region));
}

export default function Page({ params }: { params: { region: string; slug: string } }) {
  return <SetPage slug={params.slug} region={reg(params.region)} />;
}
