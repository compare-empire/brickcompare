import type { MetadataRoute } from "next";
import { allPages } from "@/lib/all-pages";

// THE SHORT LIST: the pages Google is asked to read (lib/google-core.ts, 2026-12-31). IndexNow sends the other engines every page.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return allPages(true);
}
