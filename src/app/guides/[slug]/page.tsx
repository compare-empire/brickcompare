import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GiftsGuide, guideBySlug, guideMetadata, LegoComGuide } from "@/views/Guides";
import { NEW_SETS_SLUG, NewSetsGuide } from "@/views/NewSetsGuide";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = guideBySlug(params.slug);
  return g ? guideMetadata(g) : {};
}

export default function Page({ params }: { params: { slug: string } }) {
  if (params.slug === NEW_SETS_SLUG) return <NewSetsGuide />;
  if (params.slug === "is-lego-cheaper-on-lego-com") return <LegoComGuide />;
  if (params.slug === "lego-gifts-under-50-on-sale") return <GiftsGuide />;
  notFound();
}
