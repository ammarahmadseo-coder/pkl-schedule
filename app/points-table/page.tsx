import Link from "next/link";
import { getMatches, getStandings } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { StandingsTable } from "@/components/StandingsTable";
import { SourceNote } from "@/components/SourceNote";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { InfoBadge } from "@/components/InfoBadge";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { signed } from "@/lib/site";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Points Table 2025: Season 12 Final Standings",
  description: "Final Pro Kabaddi League Season 12 points table with wins, losses, points and score difference for all 12 teams, playoff qualification and how tie-breakers worked. Season 13 table status.",
  path: "/points-table/",
});

export default async function PointsTablePage() {
  const [rows, matches] = await Promise.all([getStandings(12), getMatches(12)]);
  const league = matches.filter((m) => m.stage === "League");
  const ties = league.filter((m) => m.tieBreaker);
  const top = rows[0], bottom = rows.at(-1)!;
  const bestAttack = [...rows].sort((a, b) => (b.pointsScored ?? 0) - (a.pointsScored ?? 0))[0];
  const bestDef = [...rows].sort((a, b) => (a.pointsConceded ?? 0) - (b.pointsConceded ?? 0))[0];
  const cut = rows[7], out = rows[8];

  const faq = [
    { q: "Who topped the PKL Season 12 points table?", a: `${top.team.name} finished first with ${top.won} wins from ${top.played} matches and ${top.points} points.` },
    { q: "How many points does a team get for a win in PKL Season 12?", a: "A win was worth 2 points and a defeat 0. Season 12 had no tied results in the league stage: level matches went to a tie-breaker, so every match produced a winner." },
    { q: "How many teams qualified for the Season 12 playoffs?", a: "Eight. Teams 1–2 went to Qualifier 1, teams 3–4 to the Mini-Qualifier and teams 5–8 to the Play-in round. Teams 9–12 were eliminated." },
    { q: "What decides positions when teams are level on points?", a: "Score difference was the main separator in the final table, as shown in the official standings. Where points and score difference both matched, the official table order is used." },
    { q: "Is there a PKL Season 13 points table yet?", a: "No. Season 13 has not started and its schedule has not been announced. This page will switch to the Season 13 table once matches begin." },
  ];

  return (
    <>
      <PageHeader title="PKL Points Table: Season 12 Final Standings" eyebrow="Pro Kabaddi League standings"
        crumbs={[{ name: "Home", path: "/" }, { name: "Points Table", path: "/points-table/" }]}
        intro="The final league table for Pro Kabaddi League Season 12 (2025), taken from the official standings. Season 13 has not started, so its table is empty for now." />
      <div className="container-x py-10">
        <div className="card mb-8 flex flex-wrap items-center gap-3 border-l-4 border-l-brand-500 p-4 text-sm">
          <InfoBadge label="CONFIRMED" /><span><strong>Season 13 points table:</strong> not available. The season has not started and no fixtures have been announced.</span>
          <Link href="/seasons/season-13/" className="link ml-auto">Season 13 tracker</Link>
        </div>

        <StandingsTable rows={rows} caption="Pro Kabaddi League Season 12 final league standings" />
        <SourceNote sources={[{ name: "PKL official standings", url: "https://www.prokabaddi.com/standings" }]} />

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="prose prose-slate max-w-none">
            <h2>Season 12 table: what the numbers say</h2>
            <p>
              <Link href={`/teams/${top.team.slug}/`}>{top.team.name}</Link> finished top with {top.points} points and a score difference of {signed(top.scoreDiff)}.
              {" "}<Link href={`/teams/${bottom.team.slug}/`}>{bottom.team.name}</Link> finished last with {bottom.won} {bottom.won === 1 ? "win" : "wins"}.
              Across the 18 league matches, {bestAttack.team.name} scored the most points ({bestAttack.pointsScored}), while {bestDef.team.name} conceded the fewest ({bestDef.pointsConceded}). These totals count regulation time only, so For minus Against equals the official score difference.
            </p>
            <p>
              The playoff line fell between {cut.team.name} in 8th ({cut.points} points) and {out.team.name} in 9th ({out.points} points).
              {cut.points === out.points ? " They finished level on points, so score difference decided the last playoff place." : ""}
            </p>
            <p>
              Of the {league.length} league matches, {ties.length} finished level and were settled by a tie-breaker
              ({ties.filter((m) => /five/i.test(m.tieBreaker ?? "")).length} by the five-raid tie-breaker and {ties.filter((m) => /golden/i.test(m.tieBreaker ?? "")).length} by a golden raid).
              That is why the table has no tied results column with any values in it.
            </p>
            <h2>How the PKL points table works</h2>
            <ul>
              <li><strong>Win:</strong> 2 points. <strong>Loss:</strong> 0 points.</li>
              <li><strong>Score difference (SD):</strong> points scored minus points conceded across league matches.</li>
              <li><strong>Positions 1–2:</strong> Qualifier 1. The winner goes straight to the final; the loser gets another chance in Qualifier 2.</li>
              <li><strong>Positions 3–4:</strong> Mini-Qualifier. <strong>Positions 5–8:</strong> Play-in round. Teams in positions 9–12 are eliminated.</li>
            </ul>
            <p>See the <Link href="/results/">Season 12 results</Link> for every match, or the <Link href="/seasons/season-12/">Season 12 review</Link> for the playoff bracket.</p>
          </div>
          <aside className="card h-fit p-5 text-sm">
            <h2 className="text-base font-extrabold">Qualification key</h2>
            <ul className="mt-3 space-y-2">
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-emerald-500" />Qualifier 1 (positions 1–2)</li>
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-sky-500" />Mini-Qualifier (3–4)</li>
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-500" />Play-in (5–8)</li>
              <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-slate-300" />Eliminated (9–12)</li>
            </ul>
            <p className="mt-4 text-slate-600">P = played, W = won, L = lost, T = tied, SD = score difference, Pts = points.</p>
          </aside>
        </div>

        <section className="mt-12" aria-labelledby="faq"><h2 id="faq" className="section-title">Points table FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/points-table/", title: "PKL Points Table Season 12", description: "Final PKL Season 12 standings." }), faqLd(faq))} />
    </>
  );
}
