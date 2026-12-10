import Link from "next/link";
import { ArticleCard } from "./ArticleCard";

type A = Parameters<typeof ArticleCard>[0]["a"];

export function ArticleIndex({ articles, categories, active }: { articles: A[]; categories: { slug: string; name: string; _count: { articles: number } }[]; active?: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_260px]">
      <div>
        <h2 className="sr-only">Articles</h2>
        {articles.length ? (
          <div className="grid gap-5 md:grid-cols-2">{articles.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        ) : <p className="card p-6 text-slate-600">No articles here yet. New pieces are added after fact-checking.</p>}
      </div>
      <nav aria-label="Categories" className="card h-fit p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Categories</p>
        <ul className="mt-2 space-y-1">
          {categories.map((c) => (
            <li key={c.slug}><Link href={`/category/${c.slug}/`} aria-current={active === c.slug ? "page" : undefined} className={`flex justify-between rounded px-2 py-1 hover:bg-slate-50 ${active === c.slug ? "bg-brand-50 font-bold text-brand-700" : ""}`}><span>{c.name}</span><span className="text-slate-500">{c._count.articles}</span></Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
