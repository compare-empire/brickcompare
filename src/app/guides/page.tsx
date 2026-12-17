import type { Metadata } from "next";
import { GuidesIndex, guidesIndexMetadata } from "@/views/Guides";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return guidesIndexMetadata();
}

export default function Page() {
  return <GuidesIndex />;
}
