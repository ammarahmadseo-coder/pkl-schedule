import { NextResponse } from "next/server";
import { search } from "@/lib/search";
import { clientIpHash, rateLimit } from "@/lib/security";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  if (!(await rateLimit(`search:${await clientIpHash()}`, 60, 60))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  return NextResponse.json({ q, results: await search(q, 5) }, { headers: { "Cache-Control": "public, s-maxage=300" } });
}
