import type { Metadata } from "next";
import { ThemePage, themeMetadata } from "@/views/Lists";

// One CDN copy per URL (next.config.js headers), never ISR, never prerendered at build; nothing here reads the request.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { theme: string } }): Metadata {
  return themeMetadata(params.theme, "US");
}

export default function Page({ params }: { params: { theme: string } }) {
  return <ThemePage slug={params.theme} region={"US"} />;
}
