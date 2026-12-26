import { NextResponse } from "next/server";
import { getWaitingFeed } from "@/lib/waiting/feed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const preferredRegion = "hkg1";

export async function GET() {
  const feed = await getWaitingFeed();
  return NextResponse.json(feed, {
    headers: {
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
    },
  });
}
