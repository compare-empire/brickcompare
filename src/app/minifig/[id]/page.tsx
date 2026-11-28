import type { Metadata } from "next";
import { MinifigPage, minifigMetadata } from "@/views/Minifigs";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  return minifigMetadata(params.id, "US");
}

export default function Page({ params }: { params: { id: string } }) {
  return <MinifigPage id={params.id} region={"US"} />;
}
