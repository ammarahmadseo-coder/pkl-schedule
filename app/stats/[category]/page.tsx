import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeaders } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { TeamMark } from "@/components/TeamMark";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { RECORDS, STAT, STAT_PAGES, fmtVal, rankTies } from "@/lib/stats";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => STAT_PAGES.map((category) => ({ category }));

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const s = STAT[category];
  if (!s) return {};
  return pageMeta({ title: `PKL Season 12 ${s.label.replace(/\b[a-z]/g, (c) => c.toUpperCase())}: Top 20`, description: `${s.label} in Pro Kabaddi League Season 12: official top 20 with teams and matches played. ${s.desc}`, path: `/stats/${category}/` });
}

export default async function StatCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const s = STAT[category];
  if (!s || !(STAT_PAGES as readonly string[]).includes(category)) notFound();
  const rows = rankTies(await getLeaders(12, category, 20));
  const lead = rows[0];
  // Plain-language summary computed from the leaderboard itself.
  const second = rows.find((r) => r.value < (lead?.value ?? 0));
  const teamCount = new Map<string, { name: string; slug: string; n: number }>();
  for (const r of rows) if (r.team) { const t = teamCount.get(r.team.slug) ?? { name: r.team.name, slug: r.team.slug, n: 0 }; t.n++; teamCount.set(r.team.slug, t); }
  const topTeam = [...teamCount.values()].sort((a, b) => b.n - a.n)[0];
  const record = Object.entries(RECORDS).find(([, v]) => v.cat === category);
  return (
    <>
      <PageHeader title={`PKL Season 12 ${s.label}`} eyebrow="Season 12 leaderboard"
        crumbs={[{ name: "Home", path: "/" }, { name: "Stats", path: "/stats/" }, { name: s.label, path: `/stats/${category}/` }]}
        intro={`${s.desc} ${lead ? `${lead.player?.name} led Season 12 with ${fmtVal(lead.value)} ${s.unit}.` : ""}`} />
      <div className="container-x py-10">
        <div className="card overflow-hidden">
          <div className="table-scroll">
            <table className="data-table min-w-[520px]">
              <caption className="sr-only">{s.label}, PKL Season 12, top 20</caption>
              <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Team</th><th scope="col" className="text-right">Matches</th><th scope="col" className="text-right">{s.unit}</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="font-bold text-slate-500">{r.pos}</td>
                    <td>{r.player ? <Link href={`/players/${r.player.slug}/`} className="font-semibold hover:text-brand-700">{r.player.name}</Link> : "—"}</td>
                    <td>{r.team && <Link href={`/teams/${r.team.slug}/`} className="flex items-center gap-2 hover:text-brand-700"><TeamMark team={r.team} size={22} />{r.team.name}</Link>}</td>
                    <td className="text-right">{r.matches ?? "—"}</td>
                    <td className="text-right font-display font-extrabold tabular">{fmtVal(r.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {lead && (
          <section className="mt-8 max-w-3xl" aria-labelledby="summary">
            <h2 id="summary" className="section-title">What the Season 12 numbers show</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-800">
              <li>{lead.player?.name}{lead.team ? ` (${lead.team.name})` : ""} finished first with {fmtVal(lead.value)} {s.unit}{lead.matches ? ` from ${lead.matches} matches` : ""}.</li>
              {second && <li>The next best total was {fmtVal(second.value)}, by {rows.filter((r) => r.value === second.value).map((r) => r.player?.name).join(" and ")}: a gap of {fmtVal(Number((lead.value - second.value).toFixed(2)))}.</li>}
              {topTeam && topTeam.n > 1 && <li><Link className="link" href={`/teams/${topTeam.slug}/`}>{topTeam.name}</Link> had the most players in this top 20 ({topTeam.n}).</li>}
              <li>{s.desc} The terms are explained in our <Link className="link" href="/kabaddi-scoring-system/">kabaddi scoring guide</Link> and <Link className="link" href="/kabaddi-terms/">kabaddi glossary</Link>.</li>
              {record && <li>For the league&apos;s all-time leaders across Seasons 1–12, see <Link className="link" href={`/records/${record[0]}/`}>{record[1].title.toLowerCase().replace("pkl", "PKL")}</Link>.</li>}
            </ul>
          </section>
        )}
        <SourceNote sources={[{ name: "PKL official statistics", url: "https://www.prokabaddi.com/stats" }]} />
        <nav aria-label="Other leaderboards" className="mt-10">
          <h2 className="text-lg font-extrabold">Other Season 12 leaderboards</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {STAT_PAGES.filter((c) => c !== category).map((c) => <Link key={c} href={`/stats/${c}/`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 hover:border-brand-500">{STAT[c].label}</Link>)}
            <Link href="/records/" className="rounded-full bg-navy-900 px-3 py-1.5 text-white">All-time records</Link>
          </div>
        </nav>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/stats/${category}/`, title: `PKL Season 12 ${s.label}`, description: s.desc }))} />
    </>
  );
}
