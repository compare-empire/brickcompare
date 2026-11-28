import type { Metadata } from "next";
import { YearPage, yearMetadata } from "@/views/More";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { year: string } }): Metadata {
  return yearMetadata(params.year, "US");
}

export default function Page({ params }: { params: { year: string } }) {
  return <YearPage y={params.year} region={"US"} />;
}
