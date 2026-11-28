import type { Metadata } from "next";
import { Minifigures, minifigsMetadata } from "@/views/Minifigs";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return minifigsMetadata("US");
}

export default function Page() {
  return <Minifigures region={"US"} />;
}
