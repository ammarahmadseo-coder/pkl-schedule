import { prisma } from "@/lib/db";
import { markHandled } from "../../actions";

export default async function Messages() {
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Contact messages</h1>
      <div className="mt-4 space-y-3">{rows.map((m) => (
        <div key={m.id} className={`card p-4 ${m.handled ? "opacity-60" : ""}`}>
          <p className="text-xs text-slate-500">{m.createdAt.toISOString().slice(0, 16).replace("T", " ")} · {m.name} · {m.email}</p>
          <p className="mt-1 font-bold">{m.subject}</p><p className="mt-1 whitespace-pre-wrap text-sm">{m.message}</p>
          {!m.handled && <form action={markHandled} className="mt-2"><input type="hidden" name="id" value={m.id} /><button className="btn-outline !py-1 text-xs">Mark handled</button></form>}
        </div>
      ))}{!rows.length && <p className="text-slate-600">No messages.</p>}</div>
    </div>
  );
}
