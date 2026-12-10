import Link from "next/link";
import { BarChart3, GitCompare, Medal } from "lucide-react";
import { getAllLeaders, getStandings } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { Leaderboard } from "@/components/Leaderboard";
import { TeamLink } from "@/components/TeamMark";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { STAT, STAT_PAGES, TEAM_STAT, fmtVal } from "@/lib/stats";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Stats: Season 12 Leaders, Team Stats and Records",
  description: "Pro Kabaddi League Season 12 statistics: top raiders, defenders, Super 10s, High 5s, Super Raids and Super Tackles, plus full team stats for all 12 teams. Official data.",
  path: "/stats/",
});

const TEAM_COLS = ["team-total-points", "team-total-points-conceded", "team-raid-points", "team-tackle-points", "team-successful-raid-percent", "team-successful-tackle-percent", "team-all-outs-inflicted", "team-all-outs-conceded", "team-super-tackles"];

export default async function StatsPage() {
  const [all, standings] = await Promise.all([getAllLeaders(12), getStandings(12)]);
  const by = (c: string) => all.filter((l) => l.category === c);
  const teamVal = (teamId: number, c: string) => all.find((l) => l.category === c && l.teamId === teamId)?.value;
  const raid = by("player-raid-points")[0], tackle = by("player-tackle-points")[0], s10 = by("super-10s")[0], h5 = by("high-5s")[0];
  const faq = [
    { q: "Who scored the most raid points in PKL Season 12?", a: `${raid.player?.name} (${raid.team?.name}) led Season 12 with ${raid.value} raid points in ${raid.matches} matches.` },
    { q: "Who was the best defender in PKL Season 12?", a: `${tackle.player?.name} (${tackle.team?.name}) finished with the most tackle points: ${tackle.value} in ${tackle.matches} matches.` },
    { q: "Who had the most Super 10s in Season 12?", a: `${s10.player?.name} recorded ${s10.value} Super 10s, the most in the season.` },
    { q: "Who had the most High 5s in Season 12?", a: `${h5.player?.name} recorded ${h5.value} High 5s.` },
    { q: "Do these stats include playoff matches?", a: "Yes. The official season statistics include league and playoff matches." },
  ];
  return (
    <>
      <PageHeader title="PKL Stats: Season 12 Leaders and Team Statistics" eyebrow="Statistics hub"
        crumbs={[{ name: "Home", path: "/" }, { name: "Stats", path: "/stats/" }]}
        intro="Official Pro Kabaddi League Season 12 statistics for players and teams. For all-time numbers, see PKL records." />
      <div className="container-x py-10">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/records/", icon: Medal, t: "PKL records", d: "All-time leaders, Seasons 1–12" },
            { href: "/stats/compare/", icon: GitCompare, t: "Compare teams & players", d: "Side-by-side Season 12 numbers" },
            { href: "/points-table/", icon: BarChart3, t: "Points table", d: "Final Season 12 standings" },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="card card-hover flex items-center gap-3 p-4">
              <c.icon className="h-6 w-6 text-brand-600" aria-hidden /><span><span className="block font-bold">{c.t}</span><span className="text-sm text-slate-600">{c.d}</span></span>
            </Link>
          ))}
        </div>

        <h2 className="section-title mt-12">Season 12 player leaders</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {STAT_PAGES.slice(0, 9).map((c) => (
            <Leaderboard key={c} title={STAT[c].label} unit={STAT[c].unit} rows={by(c).slice(0, 5)} href={`/stats/${c}/`} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          {STAT_PAGES.slice(9).map((c) => <Link key={c} href={`/stats/${c}/`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 hover:border-brand-500">{STAT[c].label}</Link>)}
        </div>

        <h2 className="section-title mt-12">Season 12 team statistics</h2>
        <div className="card mt-5 overflow-hidden">
          <div className="table-scroll">
            <table className="data-table min-w-[980px]">
              <caption className="sr-only">Season 12 team statistics, ordered by league position</caption>
              <thead><tr><th scope="col">Team</th>{TEAM_COLS.map((c) => <th key={c} scope="col" className="text-right">{TEAM_STAT[c]}</th>)}</tr></thead>
              <tbody>
                {standings.map((s) => (
                  <tr key={s.id}><td><TeamLink team={s.team} /></td>{TEAM_COLS.map((c) => { const v = teamVal(s.teamId, c); return <td key={c} className="text-right tabular">{v === undefined ? "—" : fmtVal(v)}</td>; })}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-2 text-[13px] text-slate-600">Teams are ordered by final league position. Includes playoff matches.</p>
        <SourceNote sources={[{ name: "PKL official statistics", url: "https://www.prokabaddi.com/stats" }]} />

        <div className="prose prose-slate mt-12 max-w-none">
          <h2>How to read PKL statistics</h2>
          <p><strong>Raid points</strong> include touch points and bonus points. <strong>Tackle points</strong> are earned by defenders who stop a raider. A <strong>Super 10</strong> is 10 or more raid points in one match, and a <strong>High 5</strong> is 5 or more tackle points in one match. A <strong>Super Raid</strong> earns three or more points in a single raid, and a <strong>Super Tackle</strong> is a successful tackle made with three or fewer defenders on the mat, worth 2 points. More in our <Link href="/kabaddi-scoring-system/">scoring guide</Link> and <Link href="/kabaddi-terms/">kabaddi glossary</Link>.</p>
        </div>
        <section className="mt-10" aria-labelledby="faq"><h2 id="faq" className="section-title">Stats FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/stats/", title: "PKL Season 12 stats", description: "Season 12 player and team statistics." }), faqLd(faq))} />
    </>
  );
}
