import type { Metadata } from "next";
import { Home, homeMetadata } from "@/views/Lists";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return homeMetadata("US");
}

export default function Page() {
  return <Home region={"US"} />;
}
