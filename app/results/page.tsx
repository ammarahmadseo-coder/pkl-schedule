import { getMatches, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { MatchList } from "@/components/MatchList";
import { MatchCard } from "@/components/MatchCard";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Results: Season 12 Match Results and Playoffs",
  description: "Every Pro Kabaddi League Season 12 result: final, playoff results and all 108 league matches with scores, tie-breakers and venues. Filter by team.",
  path: "/results/",
});

export default async function ResultsPage() {
  const [matches, teams] = await Promise.all([getMatches(12), getTeams()]);
  const done = matches.filter((m) => m.status === "COMPLETED");
  const playoffs = done.filter((m) => m.stage !== "League").reverse();
  const scored = done.filter((m) => m.homeScore != null && m.awayScore != null);
  const league = scored.filter((m) => m.stage === "League");
  const total = (m: (typeof scored)[number]) => m.homeScore! + m.awayScore!;
  const diff = (m: (typeof scored)[number]) => Math.abs(m.homeScore! - m.awayScore!);
  const line = (m: (typeof scored)[number]) => `${m.homeTeam.name} ${m.homeScore}–${m.awayScore} ${m.awayTeam.name}`;
  const biggest = [...league].sort((a, b) => diff(b) - diff(a))[0];
  const highest = [...scored].sort((a, b) => total(b) - total(a))[0];
  const lowest = [...scored].sort((a, b) => total(a) - total(b))[0];
  const avg = scored.reduce((a, m) => a + total(m), 0) / (scored.length || 1);
  const tb = league.filter((m) => m.tieBreaker).length;
  const close = league.filter((m) => !m.tieBreaker && diff(m) <= 5).length;
  const final = done.find((m) => m.stage === "Final");
  const faq = [
    ...(final ? [{ q: "Who won the PKL Season 12 final?", a: `${final.winner?.name} won the final ${line(final)}.` }] : []),
    { q: "What was the biggest win of PKL Season 12?", a: biggest ? `${line(biggest)}, a margin of ${diff(biggest)} points in the league stage.` : "Not available." },
    { q: "How many Season 12 matches went to a tie-breaker?", a: `${tb} of the ${league.length} league matches were level after regular time and were decided by a tie-breaker.` },
    { q: "When will Season 13 results be available?", a: "Season 13 has not started and its dates have not been officially announced. Results will be added here after each match once the season begins." },
  ];
  return (
    <>
      <PageHeader title="PKL Results: Season 12 Match Results and Playoffs" eyebrow="Results"
        crumbs={[{ name: "Home", path: "/" }, { name: "Results", path: "/results/" }]}
        intro={`All ${done.length} completed Season 12 matches, newest first. Season 13 results will appear here once the season begins.`} />
      <div className="container-x py-10">
        <section className="prose prose-slate mb-10 max-w-3xl" aria-labelledby="numbers">
          <h2 id="numbers">Season 12 results in numbers</h2>
          <ul>
            <li><strong>{scored.length} matches</strong> were completed: {league.length} in the league stage and {scored.length - league.length} in the playoffs and final.</li>
            <li>An average of <strong>{avg.toFixed(1)} points</strong> per match were scored by the two teams combined, in regular time.</li>
            <li><strong>{tb} league matches</strong> finished level and were settled by the tie-breaker. Another {close} were won by 5 points or fewer.</li>
            {biggest && <li><strong>Biggest win:</strong> {line(biggest)} ({diff(biggest)} points).</li>}
            {highest && <li><strong>Highest-scoring match:</strong> {line(highest)} ({total(highest)} points in total).</li>}
            {lowest && <li><strong>Lowest-scoring match:</strong> {line(lowest)} ({total(lowest)} points in total).</li>}
          </ul>
          <p>
            Scores are regulation-time totals from the official results. Where a match went to a tie-breaker, the winner is shown on the match card.
            For how these results shaped the table, see the <Link href="/points-table/">Season 12 points table</Link>; for individual numbers, see the <Link href="/stats/">statistics hub</Link>.
          </p>
        </section>
        <h2 className="section-title">Playoff results</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{playoffs.map((m) => <MatchCard key={m.id} m={m} />)}</div>
        <h2 className="section-title mt-12">All Season 12 results</h2>
        <div className="mt-5"><MatchList matches={done} teams={teams.map((t) => ({ id: t.id, slug: t.slug, name: t.name }))} newestFirst /></div>
        <SourceNote sources={[{ name: "PKL official schedule, fixtures and results", url: "https://www.prokabaddi.com/schedule-fixtures-results" }]} />
        <section className="mt-10 max-w-3xl" aria-labelledby="faq"><h2 id="faq" className="section-title">Results FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/results/", title: "PKL Season 12 results", description: "All Season 12 results." }), faqLd(faq))} />
    </>
  );
}
