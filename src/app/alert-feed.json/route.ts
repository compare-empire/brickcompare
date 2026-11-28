import { NextResponse } from "next/server";
import { buildAlertFeed } from "@/lib/alert-feed";

// The shared alert service reads this once or twice a day (format: lib/alert-feed.ts). Built once per release.
export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(buildAlertFeed());
}
