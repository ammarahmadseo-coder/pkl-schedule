import Link from "next/link";
import { RadioTower } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "PKL Live Score: Pro Kabaddi Live Updates",
  description: "Pro Kabaddi League live score page. No PKL match is being played right now: Season 13 has not started. See the latest results and the Season 13 schedule status.",
  path: "/live-scores/",
});

export default function LiveScoresPage() {
  return (
    <>
      <PageHeader title="PKL Live Score" eyebrow="Live"
        crumbs={[{ name: "Home", path: "/" }, { name: "Live Scores", path: "/live-scores/" }]}
        intro="Live scores appear here only while a Pro Kabaddi League match is actually being played." />
      <div className="container-x py-10">
        <div className="card mx-auto max-w-2xl p-8 text-center">
          <RadioTower className="mx-auto h-10 w-10 text-slate-500" aria-hidden />
          <h2 className="mt-4 text-2xl font-extrabold">No live PKL match right now</h2>
          <p className="mt-2 text-slate-600">Season 12 ended on 31 October 2025, and Season 13 has not started. Its dates have not been officially announced.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/results/" className="btn-primary">Latest results</Link>
            <Link href="/schedule/" className="btn-outline">Season 13 schedule status</Link>
          </div>
        </div>
        <div className="prose prose-slate mx-auto mt-10 max-w-2xl">
          <h2>How live scores will work on PKL Schedule</h2>
          <p>When Season 13 begins, this page will show scores only from a verified data feed. We will not show estimated or simulated scores. If the feed is delayed, the page will say so.</p>
          <p>For official live coverage, follow the league&apos;s official website and its official broadcast partners. We do not link to unofficial streams.</p>
        </div>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/live-scores/", title: "PKL Live Score", description: "No live PKL match right now." }))} />
    </>
  );
}
