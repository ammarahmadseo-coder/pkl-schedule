import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function Dashboard() {
  const [pending, verified, drafts, scheduled, unread, logs] = await Promise.all([
    prisma.announcement.count({ where: { status: "PENDING" } }), prisma.announcement.count({ where: { status: "VERIFIED" } }),
    prisma.article.count({ where: { status: { in: ["PENDING", "VERIFIED"] } } }), prisma.article.count({ where: { status: "PUBLISHED", publishedAt: { gt: new Date() } } }),
    prisma.contactMessage.count({ where: { handled: false } }), prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[["Updates pending review", pending, "/admin/announcements/"], ["Updates verified, not published", verified, "/admin/announcements/"], ["Article drafts", drafts, "/admin/articles/"], ["Scheduled articles", scheduled, "/admin/articles/"], ["Unread messages", unread, "/admin/messages/"]].map(([l, n, h]) => (
          <Link key={String(l)} href={String(h)} className="card card-hover p-4"><p className="text-xs text-slate-500">{l}</p><p className="font-display text-3xl font-extrabold">{n}</p></Link>
        ))}
      </div>
      <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Workflow: Pending → Verified (editor checked the source) → Published (admin). Nothing reaches the public site until an administrator publishes it.</p>
      <h2 className="mt-8 text-lg font-extrabold">Recent activity</h2>
      <ul className="card mt-3 divide-y divide-slate-100 text-sm">{logs.map((l) => <li key={l.id} className="px-4 py-2">{l.createdAt.toISOString().slice(0, 16).replace("T", " ")} · {l.actor} · {l.action} {l.entity} #{l.entityId} {l.detail && <span className="text-slate-500">· {l.detail}</span>}</li>)}</ul>
    </div>
  );
}
