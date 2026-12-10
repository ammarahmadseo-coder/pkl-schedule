import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "./db";

export async function clientIpHash() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "pkl"}:${ip}`).digest("hex").slice(0, 32);
}

/** Fixed-window rate limit stored in Postgres, so it works across serverless instances. */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const now = new Date();
  const row = await prisma.rateLimit.findUnique({ where: { key } });
  if (!row || row.windowEnd < now) {
    await prisma.rateLimit.upsert({ where: { key }, update: { count: 1, windowEnd: new Date(now.getTime() + windowSec * 1000) }, create: { key, count: 1, windowEnd: new Date(now.getTime() + windowSec * 1000) } });
    return true;
  }
  if (row.count >= limit) return false;
  await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return true;
}
