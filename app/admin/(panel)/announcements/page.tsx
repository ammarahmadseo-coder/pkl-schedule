import { prisma } from "@/lib/db";
import { saveAnnouncement, setAnnouncementStatus } from "../../actions";

export default async function Announcements({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const edit = Number((await searchParams).edit ?? 0);
  const [rows, cur] = await Promise.all([prisma.announcement.findMany({ orderBy: [{ date: "desc" }, { id: "desc" }] }), edit ? prisma.announcement.findUnique({ where: { id: edit } }) : null]);
  const inp = "mt-1 block w-full rounded border border-slate-300 px-2 py-1.5 text-sm";
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        <h1 className="text-2xl font-extrabold">Season 13 tracker updates</h1>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table text-sm">
            <thead><tr><th>Date</th><th>Title</th><th>Label</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{rows.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap">{a.date.toISOString().slice(0, 10)}</td><td><a className="link" href={`?edit=${a.id}`}>{a.title}</a></td><td>{a.label}</td><td className="font-semibold">{a.status}</td>
                <td><div className="flex flex-wrap gap-1">{(["VERIFIED", "PUBLISHED", "REJECTED"] as const).filter((x) => x !== a.status).map((x) => (
                  <form key={x} action={setAnnouncementStatus}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value={x} /><button className="rounded border border-slate-300 px-2 py-0.5 text-xs hover:bg-slate-100">{x === "PUBLISHED" ? "Publish" : x === "REJECTED" ? (a.status === "PUBLISHED" ? "Unpublish" : "Reject") : "Verify"}</button></form>
                ))}</div></td>
              </tr>
            ))}</tbody>
          </table>
        </div></div>
      </div>
      <form action={saveAnnouncement} className="card h-fit space-y-3 p-5">
        <h2 className="text-lg font-extrabold">{cur ? "Edit update" : "Add update"}</h2>
        {cur && <input type="hidden" name="id" value={cur.id} />}
        <label className="block text-xs">Date<input name="date" type="date" required defaultValue={cur?.date.toISOString().slice(0, 10)} className={inp} /></label>
        <label className="block text-xs">Title<input name="title" required defaultValue={cur?.title} className={inp} /></label>
        <label className="block text-xs">Body<textarea name="body" required rows={4} defaultValue={cur?.body} className={inp} /></label>
        <label className="block text-xs">Category<input name="category" required defaultValue={cur?.category ?? "Season status"} className={inp} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs">Label<select name="label" defaultValue={cur?.label ?? "REPORTED"} className={inp}><option>CONFIRMED</option><option>REPORTED</option><option>EXPECTED</option></select></label>
          <label className="block text-xs">Status<select name="status" defaultValue={cur?.status ?? "PENDING"} className={inp}><option>PENDING</option><option>VERIFIED</option><option>PUBLISHED</option><option>REJECTED</option></select></label>
        </div>
        <label className="block text-xs">Source name<input name="sourceName" defaultValue={cur?.sourceName ?? ""} className={inp} /></label>
        <label className="block text-xs">Source URL (required to publish)<input name="sourceUrl" type="url" defaultValue={cur?.sourceUrl ?? ""} className={inp} /></label>
        <button className="btn-primary w-full justify-center">Save</button>
      </form>
    </div>
  );
}
