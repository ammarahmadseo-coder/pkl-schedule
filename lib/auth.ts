import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./db";

export const COOKIE = "pkl_admin";
const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(s);
};

export type Session = { email: string; role: "ADMIN" | "EDITOR" };

export async function createSession(s: Session) {
  const token = await new SignJWT(s).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 8 * 3600 });
}

export async function getSession(): Promise<Session | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    return { email: String(payload.email), role: payload.role === "ADMIN" ? "ADMIN" : "EDITOR" };
  } catch { return null; }
}

export async function requireSession(role?: "ADMIN"): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/admin/login/");
  if (role && s.role !== role) throw new Error("This action needs an administrator.");
  return s;
}

export async function audit(s: Session, action: string, entity: string, entityId: string | number, detail?: string) {
  await prisma.auditLog.create({ data: { actor: s.email, action, entity, entityId: String(entityId), detail } });
}

/** Editors can draft and verify; only admins can publish or reject. */
export function allowedStatus(s: Session, status: string) {
  return s.role === "ADMIN" || status === "PENDING" || status === "VERIFIED";
}
