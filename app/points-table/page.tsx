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
import { teamInsights } from "@/lib/season-insights";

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
  const ins = teamInsights(rows, matches);
  const nth = (n: number) => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n - 1] ?? String(n);
  const moves = ins.map((t) => ({ t, d: t.halfway.position - t.position }));
  const climber = [...moves].sort((a, b) => b.d - a.d)[0];
  const faller = [...moves].sort((a, b) => a.d - b.d)[0];
  const clutch = [...ins].sort((a, b) => (b.close.won - b.close.lost) - (a.close.won - a.close.lost) || b.close.won - a.close.won)[0];
  const streak = [...ins].sort((a, b) => b.longestWin - a.longestWin)[0];
  const halfLeader = ins.find((t) => t.halfway.position === 1)!;
  const champ = ins.find((t) => t.finish === "Champions");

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
            <h3>The Season 12 tie-breaker</h3>
            <p>
              Season 12 removed tied results from the league stage. If scores were level at the end of regular time, the match went to a
              five-raid shootout: seven players a side, no outs or revivals, and the baulk line became the bonus line. Each team named five
              different raiders who raided in turn. If it was still level, a golden raid decided the match, and if that failed, a coin toss.
              The winner took the full 2 points.
            </p>
            <h2>How to read this table</h2>
            <ol>
              <li><strong>Start with Pts, then SD.</strong> Points rank the teams. When two teams have the same points, the one with the better score difference usually sits higher.</li>
              <li><strong>Check the lines.</strong> The colour markers show which playoff round each position led to. A single win separated several teams around the cut.</li>
              <li><strong>Look at For and Against.</strong> A team with a high For total scores freely; a low Against total points to a strong defence.</li>
              <li><strong>Remember the tie-breakers.</strong> Scores here are regulation time only. A match settled by a shootout counts as a win for one team even though both scored the same in regular time.</li>
            </ol>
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

        <section className="mt-14" aria-labelledby="team-by-team">
          <h2 id="team-by-team" className="section-title">Season 12 team by team</h2>
          <p className="mt-3 max-w-3xl text-slate-600">
            Every figure below is calculated from the {league.length} league match results. &ldquo;Halfway&rdquo; is the order after the first {Math.floor(league.length / 2)} league
            matches, ranked by points and then score difference. Close games are those decided by 5 points or fewer, or by a tie-breaker.
          </p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[760px] text-sm">
              <caption className="sr-only">Season 12 team-by-team summary calculated from match results</caption>
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600">
                <tr><th className="px-3 py-2">Pos</th><th className="px-3 py-2">Team</th><th className="px-3 py-2">Halfway</th><th className="px-3 py-2">Last 5</th><th className="px-3 py-2">Best run</th><th className="px-3 py-2">Close games</th><th className="px-3 py-2">Biggest win</th><th className="px-3 py-2">Playoffs</th></tr>
              </thead>
              <tbody>
                {ins.map((t) => (
                  <tr key={t.team.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 tabular-nums font-bold">{t.position}</td>
                    <td className="px-3 py-2"><Link href={`/teams/${t.team.slug}/`} className="link font-semibold">{t.team.name}</Link></td>
                    <td className="px-3 py-2 tabular-nums">{t.halfway.position}</td>
                    <td className="px-3 py-2"><span className="flex gap-1" aria-label={`Last five: ${t.form.join(" ")}`}>{t.form.map((r, i) => (
                      <span key={i} className={`inline-grid h-5 w-5 place-items-center rounded text-[10px] font-bold ${r === "W" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>{r}</span>
                    ))}</span></td>
                    <td className="px-3 py-2 tabular-nums">{t.longestWin} W</td>
                    <td className="px-3 py-2 tabular-nums">{t.close.won}–{t.close.lost}</td>
                    <td className="px-3 py-2 tabular-nums">{t.bigWin ? `${t.bigWin.for}–${t.bigWin.against} v ${t.bigWin.opp.name}` : "–"}</td>
                    <td className="px-3 py-2">{t.finish}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="prose prose-slate mt-8 max-w-3xl">
            <h3>How the table changed during the season</h3>
            <p>
              At the halfway mark, {halfLeader.team.name} led the table with {halfLeader.halfway.points} points; they finished {halfLeader.position === 1 ? "top as well" : nth(halfLeader.position)}.
              {climber.d > 0 && <> The biggest climber was {climber.t.team.name}, who moved from {nth(climber.t.halfway.position)} at halfway to {nth(climber.t.position)} at the end.</>}
              {faller.d < 0 && <> The biggest drop belonged to {faller.t.team.name}, from {nth(faller.t.halfway.position)} to {nth(faller.t.position)}.</>}
            </p>
            <p>
              {streak.team.name} put together the longest winning run of the league stage, {streak.longestWin} matches in a row.
              In close games, {clutch.team.name} had the best record ({clutch.close.won} won, {clutch.close.lost} lost), which made a real difference in a table where a single win moved teams several places.
              {champ && <> {champ.team.name} finished {champ.position === 1 ? "top of the table" : `${nth(champ.position)} in the league`} and went on to win the title.</>}
            </p>
          </div>
        </section>

        <section className="mt-12" aria-labelledby="faq"><h2 id="faq" className="section-title">Points table FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/points-table/", title: "PKL Points Table Season 12", description: "Final PKL Season 12 standings." }), faqLd(faq))} />
    </>
  );
}
