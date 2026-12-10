import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ArticleView } from "@/components/ArticleView";
import { saveArticle } from "../../../actions";

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const [a, cats, s] = await Promise.all([
    isNew ? null : prisma.article.findUnique({ where: { id: Number(id) }, include: { category: true, author: true, teams: { include: { team: true } } } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }), getSession(),
  ]);
  if (!isNew && !a) notFound();
  if ((await searchParams).preview && a) return <div className="-mx-4 border-4 border-dashed border-amber-400"><p className="bg-amber-100 p-2 text-center text-sm font-bold">Preview · status {a.status}</p><ArticleView a={a} related={[]} /></div>;
  const inp = "mt-1 block w-full rounded border border-slate-300 px-2 py-1.5 text-sm";
  const admin = s?.role === "ADMIN";
  return (
    <form action={saveArticle} className="space-y-4">
      <h1 className="text-2xl font-extrabold">{isNew ? "New article" : "Edit article"}</h1>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs">Title (H1)<input name="title" required defaultValue={a?.title} className={inp} /></label>
        <label className="text-xs">Slug<input name="slug" required pattern="[a-z0-9-]+" defaultValue={a?.slug} className={inp} /></label>
        <label className="text-xs">SEO title (≤ 70 characters)<input name="seoTitle" required maxLength={70} defaultValue={a?.seoTitle} className={inp} /></label>
        <label className="text-xs">Meta description (≤ 165)<input name="metaDescription" required maxLength={165} defaultValue={a?.metaDescription} className={inp} /></label>
        <label className="text-xs">Section<select name="section" defaultValue={a?.section ?? "NEWS"} className={inp}><option>NEWS</option><option>BLOG</option></select></label>
        <label className="text-xs">Category<select name="categoryId" defaultValue={a?.categoryId} className={inp}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="text-xs">Hero alt text<input name="heroAlt" required defaultValue={a?.heroAlt} className={inp} /></label>
        <label className="text-xs">Hero style<select name="heroVariant" defaultValue={a?.heroVariant ?? "court"} className={inp}>{["court", "trophy", "stats", "team", "calendar"].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label className="text-xs">Status<select name="status" defaultValue={a?.status ?? "PENDING"} className={inp}><option value="PENDING">Draft (pending)</option><option value="VERIFIED">Verified</option>{admin && <><option value="PUBLISHED">Published / scheduled</option><option value="REJECTED">Unpublished / rejected</option></>}</select></label>
        <label className="text-xs">Publish date (future date = scheduled)<input name="publishedAt" type="datetime-local" defaultValue={a?.publishedAt?.toISOString().slice(0, 16)} className={inp} /></label>
      </div>
      <label className="block text-xs">Excerpt<textarea name="excerpt" required rows={2} defaultValue={a?.excerpt} className={inp} /></label>
      <label className="block text-xs">Body (Markdown)<textarea name="body" required rows={24} defaultValue={a?.body} className={`${inp} font-mono`} /></label>
      <button className="btn-primary">Save</button>
    </form>
  );
}
