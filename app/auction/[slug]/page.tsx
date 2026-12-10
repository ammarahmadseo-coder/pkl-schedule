import Link from "next/link";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/queries";
import { PageView } from "@/components/PageView";
import { pageMeta } from "@/lib/seo";
import { AUCTION_PAGES as SUBPAGES } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => SUBPAGES.map(([slug]) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await getPage(`auction/${slug}`);
  return p ? pageMeta({ title: p.seoTitle, description: p.metaDescription, path: `/auction/${slug}/` }) : {};
}

export default async function AuctionSubPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await getPage(`auction/${slug}`);
  if (!p) notFound();
  return (
    <PageView page={p} crumbs={[{ name: "Home", path: "/" }, { name: "Auction", path: "/auction/" }, { name: SUBPAGES.find(([s]) => s === slug)![1], path: `/auction/${slug}/` }]}>
      <nav aria-label="Other auction guides" className="mt-10 flex flex-wrap gap-2 text-sm">
        {SUBPAGES.filter(([s]) => s !== slug).map(([s, l]) => <Link key={s} href={`/auction/${s}/`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 hover:border-brand-500">{l}</Link>)}
      </nav>
    </PageView>
  );
}
