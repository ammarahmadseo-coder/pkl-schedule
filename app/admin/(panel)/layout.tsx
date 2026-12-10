import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { logout } from "../actions";

export default async function Panel({ children }: { children: React.ReactNode }) {
  const s = await requireSession();
  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 text-sm">
        {[["/admin/", "Dashboard"], ["/admin/facts/", "Season 13 facts"], ["/admin/announcements/", "Tracker updates"], ["/admin/articles/", "Articles"], ["/admin/messages/", "Messages"], ["/admin/audit/", "Audit log"]].map(([h, l]) => (
          <Link key={h} href={h} className="rounded-lg px-3 py-1.5 font-semibold hover:bg-white">{l}</Link>
        ))}
        <span className="ml-auto text-slate-500">{s.email} · {s.role}</span>
        <form action={logout}><button className="btn-outline !py-1.5">Sign out</button></form>
      </div>
      {children}
    </div>
  );
}
