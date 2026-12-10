import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSeasons, getStandings, getTeamAllTime, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { TeamMark } from "@/components/TeamMark";
import { JsonLd } from "@/components/JsonLd";
import { SourceNote } from "@/components/SourceNote";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { signed } from "@/lib/site";

export const revalidate = 3600;
const TITLE = "PKL Teams: All 12 Pro Kabaddi League Franchises";
const DESC = "All 12 Pro Kabaddi teams with home cities, titles, Season 12 finishes, all-time records and links to each franchise's history, squad and results.";
export const metadata = pageMeta({ title: TITLE, description: DESC, path: "/teams/" });

export default async function TeamsPage() {
  const [teams, standings, allTime, seasons] = await Promise.all([getTeams(), getStandings(12), getTeamAllTime(), getSeasons()]);
  const pos = new Map(standings.map((s) => [s.teamId, s]));
  const at = new Map(allTime.map((a) => [a.teamSlug, a]));
  const finals = (id: number) => seasons.filter((s) => s.runnerUpId === id).length;
  return (
    <>
      <PageHeader title={TITLE} crumbs={[{ name: "Home", path: "/" }, { name: "Teams", path: "/teams/" }]} eyebrow="Franchises"
        intro="Eight franchises have played since the first season in 2014 and four joined in 2017. Here is how all twelve compare, from titles to all-time win records." />
      <div className="container-x section">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((t) => {
            const st = pos.get(t.id); const a = at.get(t.slug);
            return (
              <article key={t.id} className="card card-hover flex flex-col overflow-hidden">
                <div className="h-2" style={{ background: `linear-gradient(90deg, ${t.primaryColor}, ${t.secondaryColor})` }} />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3">
                    <TeamMark team={t} size={56} />
                    <div>
                      <h2 className="text-lg font-extrabold leading-tight"><Link href={`/teams/${t.slug}/`} className="hover:text-brand-700">{t.name}</Link></h2>
                      <p className="text-sm text-slate-500">{t.city}, {t.state} · debut Season {t.debutSeason}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600">{t.summary}</p>
                  <dl className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-slate-50 p-2"><dt className="text-slate-500">Titles</dt><dd className="text-lg font-extrabold">{t.titles}</dd></div>
                    <div className="rounded-lg bg-slate-50 p-2"><dt className="text-slate-500">Lost finals</dt><dd className="text-lg font-extrabold">{finals(t.id)}</dd></div>
                    <div className="rounded-lg bg-slate-50 p-2"><dt className="text-slate-500">S12 league</dt><dd className="text-lg font-extrabold">#{st?.position}</dd></div>
                    <div className="rounded-lg bg-slate-50 p-2"><dt className="text-slate-500">All-time W</dt><dd className="text-lg font-extrabold">{a?.wins}</dd></div>
                  </dl>
                  <Link href={`/teams/${t.slug}/`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">{t.name} history, squad &amp; results <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </article>
            );
          })}
        </div>

        <h2 className="section-title mt-16">All-time team records</h2>
        <p className="lead mt-2 max-w-3xl">Official career totals for each franchise across Seasons 1 to 12, including playoff matches. Teams that joined in Season 5 have played fewer matches.</p>
        <div className="card mt-6 overflow-hidden">
          <div className="table-scroll">
            <table className="data-table min-w-[760px]">
              <caption className="sr-only">All-time Pro Kabaddi League records by franchise</caption>
              <thead><tr><th scope="col">Team</th><th scope="col" className="text-right">Played</th><th scope="col" className="text-right">Won</th><th scope="col" className="text-right">Lost</th><th scope="col" className="text-right">Tied</th><th scope="col" className="text-right">Win %</th><th scope="col" className="text-right">SD</th><th scope="col">Top raider (pts)</th><th scope="col">Top defender (pts)</th></tr></thead>
              <tbody>
                {teams.map((t) => ({ t, a: at.get(t.slug)! })).sort((x, y) => y.a.wins / y.a.matches - x.a.wins / x.a.matches).map(({ t, a }) => (
                  <tr key={t.id}>
                    <td><Link href={`/teams/${t.slug}/`} className="flex items-center gap-2 font-semibold hover:text-brand-700"><TeamMark team={t} size={24} />{t.name}</Link></td>
                    <td className="text-right">{a.matches}</td><td className="text-right">{a.wins}</td><td className="text-right">{a.losses}</td><td className="text-right">{a.draws}</td>
                    <td className="text-right font-semibold">{((a.wins / a.matches) * 100).toFixed(1)}%</td>
                    <td className={`text-right ${a.scoreDiff >= 0 ? "text-emerald-700" : "text-rose-700"}`}>{signed(a.scoreDiff)}</td>
                    <td>{a.topRaider} ({a.topRaiderPoints})</td><td>{a.topDefender} ({a.topDefenderPoints})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <SourceNote sources={[{ name: "Pro Kabaddi League official team profiles (all-time stats)", url: "https://www.prokabaddi.com/teams" }]} />
      </div>
      <JsonLd data={graph(webPageLd({ path: "/teams/", title: TITLE, description: DESC, type: "CollectionPage" }))} />
    </>
  );
}
