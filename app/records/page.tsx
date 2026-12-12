import Link from "next/link";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { Trophy } from "lucide-react";
import { getAllTimeLeaders, getSeasons, getTeamAllTime, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { RECORDS, STAT, fmtVal } from "@/lib/stats";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Records: All-Time Pro Kabaddi Records (Seasons 1–12)",
  description: "All-time Pro Kabaddi League records from official statistics: most raid points, tackle points, Super 10s, High 5s, Super Raids, Super Tackles, most titles and best team seasons.",
  path: "/records/",
});

export default async function RecordsPage() {
  const slugs = Object.keys(RECORDS) as (keyof typeof RECORDS)[];
  const [tops, seasons, teams, allTime] = await Promise.all([
    Promise.all(slugs.map((s) => getAllTimeLeaders(RECORDS[s].cat, 3))), getSeasons(), getTeams(), getTeamAllTime(),
  ]);
  const titleCount = teams.map((t) => ({ t, n: seasons.filter((s) => s.championId === t.id).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const bestWin = [...allTime].sort((a, b) => b.wins / b.matches - a.wins / a.matches)[0];
  const bestTeam = teams.find((t) => t.slug === bestWin.teamSlug)!;
  const appear = new Map<string, string[]>();
  tops.forEach((list, i) => list.forEach((r) => appear.set(r.playerName, [...(appear.get(r.playerName) ?? []), RECORDS[slugs[i]].short.toLowerCase()])));
  const multi = [...appear.entries()].filter(([, v]) => v.length > 1).sort((a, b) => b[1].length - a[1].length);
  const asOf = "Season 12 (official statistics updated 31 October 2025)";
  const faq = [
    { q: "Who has the most raid points in PKL history?", a: `${tops[0][0].playerName}, with ${fmtVal(tops[0][0].value)} raid points in ${tops[0][0].matches} matches, according to official all-time statistics up to the end of Season 12.` },
    { q: "Who has the most tackle points in PKL history?", a: `${tops[1][0].playerName}, with ${fmtVal(tops[1][0].value)} tackle points in ${tops[1][0].matches} matches.` },
    { q: "Which team has won the most PKL titles?", a: `${titleCount[0].t.name} lead with ${titleCount[0].n} titles${titleCount[1]?.n === titleCount[0].n ? `, level with ${titleCount.filter((x) => x.n === titleCount[0].n).slice(1).map((x) => x.t.name).join(" and ")}` : ""}.` },
    { q: "Are these records updated during Season 13?", a: "Yes. When Season 13 starts, we update the records from official statistics after each round of matches and note the date of the last update." },
  ];
  return (
    <>
      <PageHeader title="PKL Records: All-Time Pro Kabaddi League Records" eyebrow="Seasons 1–12"
        crumbs={[{ name: "Home", path: "/" }, { name: "Records", path: "/records/" }]}
        intro={`Career leaderboards from the official Pro Kabaddi League all-time statistics, current to the end of ${asOf}.`} />
      <div className="container-x py-10">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {slugs.map((s, i) => (
            <Link key={s} href={`/records/${s}/`} className="card card-hover p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{RECORDS[s].short}</p>
              <p className="mt-2 text-xl font-extrabold">{tops[i].filter((x) => x.value === tops[i][0].value).map((x) => x.playerName).join(" & ")}</p>
              <p className="font-display text-3xl font-extrabold text-brand-600 tabular">{fmtVal(tops[i][0].value)} <span className="text-sm font-semibold text-slate-500">{STAT[RECORDS[s].cat].unit}</span></p>
              <ol className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-600">
                {tops[i].slice(1).map((r) => <li key={r.id} className="flex justify-between"><span>{tops[i].findIndex((x) => x.value === r.value) + 1}. {r.playerName}</span><span className="tabular">{fmtVal(r.value)}</span></li>)}
              </ol>
              <p className="mt-3 text-sm font-semibold text-brand-700">Top 50 list →</p>
            </Link>
          ))}
          <Link href="/records/most-titles/" className="card card-hover p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Most titles</p>
            <p className="mt-2 text-xl font-extrabold"><TeamName name={titleCount[0].t.name} slug={titleCount[0].t.slug} link={false} size={28} /></p>
            <p className="font-display text-3xl font-extrabold text-brand-600">{titleCount[0].n} <span className="text-sm font-semibold text-slate-500">titles</span></p>
            <ol className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-600">
              {titleCount.slice(1, 3).map((x) => <li key={x.t.id} className="flex justify-between"><TeamName name={x.t.name} slug={x.t.slug} link={false} size={18} /><span>{x.n}</span></li>)}
            </ol>
            <p className="mt-3 text-sm font-semibold text-brand-700">All champions →</p>
          </Link>
          <Link href="/records/best-team-performance/" className="card card-hover p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Best all-time win rate</p>
            <p className="mt-2 text-xl font-extrabold"><TeamName name={bestTeam.name} link={false} size={28} /></p>
            <p className="font-display text-3xl font-extrabold text-brand-600">{((bestWin.wins / bestWin.matches) * 100).toFixed(1)}%</p>
            <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">{bestWin.wins} wins in {bestWin.matches} matches</p>
            <p className="mt-3 text-sm font-semibold text-brand-700">Best team seasons →</p>
          </Link>
        </div>
        <SourceNote sources={[{ name: "PKL official statistics (All Seasons)", url: "https://www.prokabaddi.com/stats/0-22-player-raid-points-statistics" }]} />
        <div className="prose prose-slate mt-10 max-w-none">
          <h2>About these records</h2>
          <p>Player records come from the league&apos;s official all-time statistics. The team shown next to each player is the team the official listing gives, which is usually their most recent team, not every club they played for. Records cover Seasons 1–12; nothing from Season 13 is included because it has not started.</p>
          {multi.length > 0 && (
            <>
              <h3>Players on more than one record list</h3>
              <p>Some names appear in the top three of several categories, which shows how dominant they have been:</p>
              <ul>{multi.map(([n, v]) => <li key={n}><strong>{n}</strong>: {v.join(", ")}</li>)}</ul>
            </>
          )}
          <h3>How to use these records</h3>
          <ul>
            <li><strong>Totals reward longevity.</strong> A player with many seasons has had more chances to add points. Each record page also ranks players by rate per match, among those with at least 50 matches.</li>
            <li><strong>Raiders and defenders are not comparable on totals.</strong> A raid can earn several points; a tackle earns 1 or 2. Compare raiders with raiders and defenders with defenders.</li>
            <li><strong>Team records count playoffs.</strong> The best team performances page uses every match a team played in a season, including playoffs.</li>
          </ul>
          <p>For single-season numbers, see the <Link href="/stats/">Season 12 statistics hub</Link>. <Trophy className="inline h-4 w-4" aria-hidden /> For champions by season, see the <Link href="/seasons/">season archive</Link>.</p>
        </div>
        <section className="mt-10" aria-labelledby="faq"><h2 id="faq" className="section-title">Records FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/records/", title: "PKL all-time records", description: "All-time PKL records." }), faqLd(faq))} />
    </>
  );
}
