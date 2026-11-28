import type { Metadata } from "next";
import { Years, yearsMetadata } from "@/views/More";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return yearsMetadata("US");
}

export default function Page() {
  return <Years region={"US"} />;
}
