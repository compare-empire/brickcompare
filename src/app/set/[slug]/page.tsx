import type { Metadata } from "next";
import { SetPage, setMetadata } from "@/views/SetPage";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return setMetadata(params.slug, "US");
}

export default function Page({ params }: { params: { slug: string } }) {
  return <SetPage slug={params.slug} region={"US"} />;
}
