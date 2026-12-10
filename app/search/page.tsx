import Link from "next/link";
import { Search } from "lucide-react";
import { search } from "@/lib/search";
import { PageHeader } from "@/components/PageHeader";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Search PKL Schedule", description: "Search teams, players, seasons, news and guides on PKL Schedule.", path: "/search/", noindex: true });

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = String((await searchParams).q ?? "").slice(0, 80);
  const hits = q ? await search(q) : [];
  const groups = ["Team", "Player", "Season", "Article", "Page"].map((t) => [t, hits.filter((h) => h.type === t)] as const).filter(([, h]) => h.length);
  return (
    <>
      <PageHeader title={q ? `Search results for “${q}”` : "Search"} crumbs={[{ name: "Home", path: "/" }, { name: "Search", path: "/search/" }]} />
      <div className="container-x py-10">
        <form action="/search/" role="search" className="card flex gap-2 p-3">
          <label htmlFor="sq" className="sr-only">Search</label>
          <input id="sq" name="q" type="search" defaultValue={q} placeholder="Team, player, season or topic" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5" />
          <button className="btn-primary" type="submit"><Search className="h-4 w-4" aria-hidden />Search</button>
        </form>
        {q && <p className="mt-4 text-sm text-slate-600" role="status">{hits.length} result{hits.length === 1 ? "" : "s"}</p>}
        {groups.map(([t, h]) => (
          <section key={t} className="mt-8">
            <h2 className="text-lg font-extrabold">{t === "Article" ? "News & articles" : `${t}s`}</h2>
            <ul className="mt-3 space-y-2">
              {h.map((x) => <li key={x.href}><Link href={x.href} className="card card-hover block p-4"><span className="font-bold">{x.title}</span>{x.snippet && <span className="mt-1 line-clamp-2 block text-sm text-slate-600">{x.snippet}</span>}</Link></li>)}
            </ul>
          </section>
        ))}
        {q && !hits.length && <p className="mt-6 text-slate-600">Nothing matched. Try a team name (for example “Patna”), a player or a season number. Or browse <Link className="link" href="/teams/">teams</Link> and <Link className="link" href="/players/">players</Link>.</p>}
      </div>
    </>
  );
}
