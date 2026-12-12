import Link from "next/link";
import { RadioTower } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";

const faq = [
  { q: "Is there a live PKL match today?", a: "No. Season 12 ended on 31 October 2025 and Season 13 has not started. Its dates have not been officially announced." },
  { q: "Where can I watch PKL live?", a: "Only on the league's official broadcast and streaming partners. When Season 13 is announced, we will list the confirmed partners on our where-to-watch page. We do not link to unofficial streams." },
  { q: "Will this page show ball-by-ball updates?", a: "This page will show the score and key events only from a verified data feed. If the feed is delayed, we will say so instead of guessing." },
];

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
          <h2>How to read a kabaddi live score</h2>
          <p>A PKL scoreline is the sum of several kinds of points. Knowing them makes a live score far easier to follow:</p>
          <ul>
            <li><strong>Raid points:</strong> touch points and bonus points earned by the attacking raider.</li>
            <li><strong>Tackle points:</strong> earned when defenders stop the raider. A super tackle, made with three or fewer defenders on court, is worth 2.</li>
            <li><strong>All-out points:</strong> 2 extra points to a team that puts out every player on the opposing side.</li>
            <li><strong>Extra points:</strong> technical points awarded by the officials, for example for a rule breach.</li>
          </ul>
          <p>
            A live score also tells you who is on court. A team with only two or three players left is close to conceding an all-out, which can swing the score by several points in one raid.
            Our <Link href="/kabaddi-scoring-system/">kabaddi scoring guide</Link> explains every rule, and the <Link href="/kabaddi-terms/">kabaddi glossary</Link> covers the terms used in commentary.
          </p>
          <h2>While you wait for Season 13</h2>
          <ul>
            <li>Every Season 12 score is on the <Link href="/results/">results page</Link>.</li>
            <li>The final league table is on the <Link href="/points-table/">points table</Link>.</li>
            <li>Season 13 dates, when they are announced, will appear on the <Link href="/schedule/">schedule page</Link> and the <Link href="/seasons/season-13/">Season 13 tracker</Link>.</li>
          </ul>
        </div>
        <section className="mx-auto mt-10 max-w-2xl" aria-labelledby="faq"><h2 id="faq" className="section-title">Live score FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/live-scores/", title: "PKL Live Score", description: "No live PKL match right now." }), faqLd(faq))} />
    </>
  );
}
