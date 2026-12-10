"use server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { clientIpHash, rateLimit } from "@/lib/security";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  subject: z.string().trim().min(3, "Please add a subject.").max(140),
  message: z.string().trim().min(20, "Please write at least 20 characters.").max(4000),
});

export type ContactState = { ok: boolean; message: string; errors?: Partial<Record<"name" | "email" | "subject" | "message", string>> };

export async function sendContact(_prev: ContactState, fd: FormData): Promise<ContactState> {
  // Spam traps: a hidden field humans leave empty, and a minimum time on the page.
  if (String(fd.get("website") ?? "") !== "") return { ok: true, message: "Thanks, your message has been received." };
  const started = Number(fd.get("started") ?? 0);
  if (!started || Date.now() - started < 3000) return { ok: false, message: "That was very fast. Please wait a moment and try again." };

  const parsed = schema.safeParse({ name: fd.get("name"), email: fd.get("email"), subject: fd.get("subject"), message: fd.get("message") });
  if (!parsed.success) {
    const errors: ContactState["errors"] = {};
    for (const i of parsed.error.issues) errors[i.path[0] as keyof NonNullable<ContactState["errors"]>] ??= i.message;
    return { ok: false, message: "Please fix the highlighted fields.", errors };
  }
  const ipHash = await clientIpHash();
  if (!(await rateLimit(`contact:${ipHash}`, 5, 3600))) return { ok: false, message: "Too many messages from your connection. Please try again in an hour." };
  await prisma.contactMessage.create({ data: { ...parsed.data, ipHash } });
  return { ok: true, message: "Thanks, your message has been received. We usually reply within three working days." };
}
