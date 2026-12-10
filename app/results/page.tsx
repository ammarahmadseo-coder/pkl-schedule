import { getMatches, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { MatchList } from "@/components/MatchList";
import { MatchCard } from "@/components/MatchCard";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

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
  return (
    <>
      <PageHeader title="PKL Results: Season 12 Match Results and Playoffs" eyebrow="Results"
        crumbs={[{ name: "Home", path: "/" }, { name: "Results", path: "/results/" }]}
        intro={`All ${done.length} completed Season 12 matches, newest first. Season 13 results will appear here once the season begins.`} />
      <div className="container-x py-10">
        <h2 className="section-title">Playoff results</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{playoffs.map((m) => <MatchCard key={m.id} m={m} />)}</div>
        <h2 className="section-title mt-12">All Season 12 results</h2>
        <div className="mt-5"><MatchList matches={done} teams={teams.map((t) => ({ id: t.id, slug: t.slug, name: t.name }))} newestFirst /></div>
        <SourceNote sources={[{ name: "PKL official schedule, fixtures and results", url: "https://www.prokabaddi.com/schedule-fixtures-results" }]} />
      </div>
      <JsonLd data={graph(webPageLd({ path: "/results/", title: "PKL Season 12 results", description: "All Season 12 results." }))} />
    </>
  );
}
