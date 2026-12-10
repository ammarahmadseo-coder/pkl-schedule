import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function Articles() {
  const rows = await prisma.article.findMany({ orderBy: { updatedAt: "desc" }, include: { category: true } });
  const now = new Date();
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold">Articles</h1><Link href="/admin/articles/new/" className="btn-primary">New article</Link></div>
      <div className="card mt-4 overflow-hidden"><div className="table-scroll">
        <table className="data-table text-sm">
          <thead><tr><th>Title</th><th>Section</th><th>Category</th><th>Status</th><th>Publish date</th><th></th></tr></thead>
          <tbody>{rows.map((a) => (
            <tr key={a.id}>
              <td><Link className="link" href={`/admin/articles/${a.id}/`}>{a.title}</Link></td><td>{a.section}</td><td>{a.category.name}</td>
              <td className="font-semibold">{a.status === "PUBLISHED" && a.publishedAt && a.publishedAt > now ? "SCHEDULED" : a.status}</td>
              <td className="whitespace-nowrap">{a.publishedAt?.toISOString().slice(0, 16).replace("T", " ") ?? "—"}</td>
              <td><Link className="link" href={`/admin/articles/${a.id}/?preview=1`}>Preview</Link></td>
            </tr>
          ))}</tbody>
        </table>
      </div></div>
    </div>
  );
}
