import type { Metadata } from "next";
import { BandPage, bandMetadata } from "@/views/More";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { band: string } }): Metadata {
  return bandMetadata(params.band, "US");
}

export default function Page({ params }: { params: { band: string } }) {
  return <BandPage slug={params.band} region={"US"} />;
}
