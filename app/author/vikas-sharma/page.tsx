import Link from "next/link";
import { prisma } from "@/lib/db";
import { getArticles } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { abs, SITE } from "@/lib/site";

export const revalidate = 600;
export const metadata = pageMeta({
  title: "Vikas Sharma, Editor of PKL Schedule",
  description: "About Vikas Sharma, founder and editor of PKL Schedule: what he covers, how he checks Pro Kabaddi data and every article he has written.",
  path: "/author/vikas-sharma/",
});

export default async function AuthorPage() {
  const [author, articles] = await Promise.all([prisma.author.findUnique({ where: { slug: "vikas-sharma" } }), getArticles()]);
  if (!author) return null;
  const mine = articles.filter((a) => a.author.slug === "vikas-sharma");
  const person = { "@type": "Person", "@id": `${abs("/author/vikas-sharma/")}#person`, name: author.name, url: abs("/author/vikas-sharma/"), jobTitle: "Editor", worksFor: { "@id": `${SITE.url}/#organization` }, knowsAbout: ["Pro Kabaddi League", "Kabaddi"] };
  return (
    <>
      <PageHeader title="Vikas Sharma" eyebrow="Founder & editor, PKL Schedule" crumbs={[{ name: "Home", path: "/" }, { name: "Vikas Sharma", path: "/author/vikas-sharma/" }]} intro={author.bio} />
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="prose prose-slate max-w-none">
            <h2>What Vikas covers</h2>
            <p>{author.interests}.</p>
            <h2>How he works</h2>
            <p>Every number on PKL Schedule is checked against the league&apos;s official standings, fixtures, statistics and team pages before it is published. News about Season 13 is labelled <strong>Confirmed</strong> only when the league or a franchise has announced it; media reports are labelled <strong>Reported</strong> and linked to their source. Read the full <Link href="/editorial-policy/">editorial policy</Link> and <Link href="/fact-checking-policy/">fact-checking policy</Link>.</p>
            <p>Spotted a mistake? Use the <Link href="/contact-us/">contact form</Link>. Corrections are handled under our <Link href="/corrections-policy/">corrections policy</Link>.</p>
          </div>
          <h2 className="section-title mt-10">Articles by Vikas Sharma ({mine.length})</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">{mine.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        </div>
        <aside className="card h-fit p-5 text-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy-900 font-display text-xl font-extrabold text-white" aria-hidden>VS</div>
          <p className="mt-3 font-extrabold">Vikas Sharma</p>
          <p className="text-slate-600">Founder and editor</p>
          <p className="mt-3 text-slate-600">PKL Schedule is an independent site and is not affiliated with the Pro Kabaddi League or its organisers.</p>
        </aside>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/author/vikas-sharma/", title: "Vikas Sharma", description: author.bio, type: "ProfilePage" }), person)} />
    </>
  );
}
