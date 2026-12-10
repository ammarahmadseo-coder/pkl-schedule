import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { saveFact } from "../../actions";

export default async function Facts() {
  const [facts, s] = await Promise.all([prisma.seasonFact.findMany({ orderBy: { sortOrder: "asc" } }), getSession()]);
  const admin = s?.role === "ADMIN";
  const inp = "mt-1 block w-full rounded border border-slate-300 px-2 py-1.5 text-sm";
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Season 13 facts</h1>
      <p className="mt-1 text-sm text-slate-600">These rows drive the homepage banner, the schedule page and the Season 13 tracker. Use CONFIRMED only for official announcements and link the source. {admin ? "" : "Only administrators can change them."}</p>
      <div className="mt-5 space-y-3">
        {facts.map((f) => (
          <form key={f.key} action={saveFact} className="card grid gap-3 p-4 md:grid-cols-[180px_1fr_140px_1fr_1fr_auto] md:items-end">
            <input type="hidden" name="key" value={f.key} />
            <p className="text-sm font-bold">{f.label}</p>
            <label className="text-xs">Value<input name="value" defaultValue={f.value} className={inp} disabled={!admin} /></label>
            <label className="text-xs">Label<select name="infoLabel" defaultValue={f.infoLabel} className={inp} disabled={!admin}><option>CONFIRMED</option><option>REPORTED</option><option>EXPECTED</option></select></label>
            <label className="text-xs">Note<input name="note" defaultValue={f.note ?? ""} className={inp} disabled={!admin} /></label>
            <label className="text-xs">Source URL<input name="sourceUrl" type="url" defaultValue={f.sourceUrl ?? ""} className={inp} disabled={!admin} /></label>
            {admin && <button className="btn-primary !py-1.5">Save</button>}
          </form>
        ))}
      </div>
    </div>
  );
}
