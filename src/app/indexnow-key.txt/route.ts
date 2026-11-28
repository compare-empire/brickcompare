// IndexNow (Bing, Yandex, Seznam…) key file; scripts/indexnow-submit.ts pings with keyLocation=<site>/indexnow-key.txt.
import { INDEXNOW_KEY } from "@/lib/indexnow-key";
export const dynamic = "force-dynamic";
export function GET() {
  return new Response(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain", "Cache-Control": "public, s-maxage=86400" } });
}
