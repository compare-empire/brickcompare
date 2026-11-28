import type { Metadata } from "next";
import { RetiringSoon, retiringMetadata } from "@/views/Lists";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return retiringMetadata("US");
}

export default function Page() {
  return <RetiringSoon region={"US"} />;
}
