import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regionFromParam } from "@/lib/regions";
import { ThemePage, themeMetadata } from "@/views/Lists";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

const reg = (p: string) => regionFromParam(p) ?? notFound();

export function generateMetadata({ params }: { params: { region: string; theme: string } }): Metadata {
  return themeMetadata(params.theme, reg(params.region));
}

export default function Page({ params }: { params: { region: string; theme: string } }) {
  return <ThemePage slug={params.theme} region={reg(params.region)} />;
}
