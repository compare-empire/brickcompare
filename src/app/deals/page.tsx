import type { Metadata } from "next";
import { Deals, dealsMetadata } from "@/views/Lists";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return dealsMetadata("US");
}

export default function Page() {
  return <Deals region={"US"} />;
}
