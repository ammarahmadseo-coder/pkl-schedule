"use server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { COOKIE, allowedStatus, audit, createSession, requireSession } from "@/lib/auth";
import { clientIpHash, rateLimit } from "@/lib/security";

export async function login(_: string, fd: FormData): Promise<string> {
  if (!(await rateLimit(`login:${await clientIpHash()}`, 5, 900))) return "Too many attempts. Try again in 15 minutes.";
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = user && (await bcrypt.compare(String(fd.get("password") ?? ""), user.passwordHash));
  if (!ok || !user) return "Email or password is incorrect.";
  await createSession({ email: user.email, role: user.role });
  await prisma.auditLog.create({ data: { actor: user.email, action: "login", entity: "AdminUser", entityId: String(user.id) } });
  redirect("/admin/");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login/");
}

const STATUSES = ["PENDING", "VERIFIED", "PUBLISHED", "REJECTED"] as const;
const LABELS = ["CONFIRMED", "REPORTED", "EXPECTED"] as const;
const refreshPublic = () => { for (const p of ["/", "/seasons/season-13/", "/schedule/", "/news/", "/blog/"]) revalidatePath(p); };

const annSchema = z.object({
  date: z.coerce.date(), title: z.string().trim().min(5).max(200), body: z.string().trim().min(10).max(2000),
  category: z.string().trim().min(2).max(60), label: z.enum(LABELS), status: z.enum(STATUSES),
  sourceName: z.string().trim().max(120).optional().or(z.literal("")), sourceUrl: z.string().trim().url().optional().or(z.literal("")),
});

export async function saveAnnouncement(fd: FormData) {
  const s = await requireSession();
  const d = annSchema.parse(Object.fromEntries(fd));
  if (d.status === "PUBLISHED" && !d.sourceUrl) throw new Error("A published update needs a source link.");
  if (!allowedStatus(s, d.status)) throw new Error("Only administrators can publish or reject.");
  const id = Number(fd.get("id") || 0);
  const data = { ...d, sourceName: d.sourceName || null, sourceUrl: d.sourceUrl || null };
  const row = id ? await prisma.announcement.update({ where: { id }, data }) : await prisma.announcement.create({ data });
  await audit(s, id ? "update" : "create", "Announcement", row.id, `${d.status} · ${d.label} · ${d.title}`);
  refreshPublic();
  redirect("/admin/announcements/");
}

export async function setAnnouncementStatus(fd: FormData) {
  const s = await requireSession();
  const status = z.enum(STATUSES).parse(fd.get("status"));
  if (!allowedStatus(s, status)) throw new Error("Only administrators can publish or reject.");
  const id = Number(fd.get("id"));
  const a = await prisma.announcement.findUniqueOrThrow({ where: { id } });
  if (status === "PUBLISHED" && !a.sourceUrl && !a.sourceId) throw new Error("A published update needs a source link.");
  await prisma.announcement.update({ where: { id }, data: { status } });
  await audit(s, `status:${status}`, "Announcement", id);
  refreshPublic();
}

export async function saveFact(fd: FormData) {
  const s = await requireSession("ADMIN");
  const d = z.object({ key: z.string(), value: z.string().trim().min(1).max(200), infoLabel: z.enum(LABELS), note: z.string().max(400), sourceUrl: z.string().url().or(z.literal("")) }).parse(Object.fromEntries(fd));
  await prisma.seasonFact.update({ where: { key: d.key }, data: { value: d.value, infoLabel: d.infoLabel, note: d.note || null, sourceUrl: d.sourceUrl || null } });
  await audit(s, "update", "SeasonFact", d.key, `${d.infoLabel} · ${d.value}`);
  refreshPublic();
}

const artSchema = z.object({
  title: z.string().trim().min(10).max(160), seoTitle: z.string().trim().min(10).max(70), metaDescription: z.string().trim().min(50).max(165),
  excerpt: z.string().trim().min(30).max(320), body: z.string().min(200), slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  section: z.enum(["NEWS", "BLOG"]), categoryId: z.coerce.number().int(), heroAlt: z.string().trim().min(5).max(160),
  heroVariant: z.enum(["court", "trophy", "stats", "team", "calendar"]), status: z.enum(STATUSES), publishedAt: z.string().optional(),
});

export async function saveArticle(fd: FormData) {
  const s = await requireSession();
  const d = artSchema.parse(Object.fromEntries(fd));
  if (!allowedStatus(s, d.status)) throw new Error("Only administrators can publish, schedule or unpublish.");
  const id = Number(fd.get("id") || 0);
  const author = await prisma.author.findUniqueOrThrow({ where: { slug: "vikas-sharma" } });
  const publishedAt = d.status === "PUBLISHED" ? (d.publishedAt ? new Date(d.publishedAt) : new Date()) : d.publishedAt ? new Date(d.publishedAt) : null;
  const data = { ...d, publishedAt, scheduledFor: publishedAt && publishedAt > new Date() ? publishedAt : null };
  const row = id ? await prisma.article.update({ where: { id }, data }) : await prisma.article.create({ data: { ...data, authorId: author.id } });
  await audit(s, id ? "update" : "create", "Article", row.id, `${d.status}${data.scheduledFor ? ` scheduled ${data.scheduledFor.toISOString()}` : ""} · ${d.title}`);
  refreshPublic();
  revalidatePath(`/${d.section === "NEWS" ? "news" : "blog"}/${d.slug}/`);
  redirect("/admin/articles/");
}

export async function markHandled(fd: FormData) {
  const s = await requireSession();
  const id = Number(fd.get("id"));
  await prisma.contactMessage.update({ where: { id }, data: { handled: true } });
  await audit(s, "handled", "ContactMessage", id);
  revalidatePath("/admin/messages/");
}
