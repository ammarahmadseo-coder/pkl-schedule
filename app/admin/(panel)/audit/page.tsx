import { prisma } from "@/lib/db";

export default async function Audit() {
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Audit log</h1>
      <div className="card mt-4 overflow-hidden"><div className="table-scroll"><table className="data-table text-sm">
        <thead><tr><th>Time (UTC)</th><th>User</th><th>Action</th><th>Item</th><th>Detail</th></tr></thead>
        <tbody>{rows.map((l) => <tr key={l.id}><td className="whitespace-nowrap">{l.createdAt.toISOString().slice(0, 19).replace("T", " ")}</td><td>{l.actor}</td><td>{l.action}</td><td>{l.entity} #{l.entityId}</td><td className="text-slate-600">{l.detail}</td></tr>)}</tbody>
      </table></div></div>
    </div>
  );
}
