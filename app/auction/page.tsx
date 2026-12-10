import Link from "next/link";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/queries";
import { PageView } from "@/components/PageView";
import { pageMeta } from "@/lib/seo";
import { AUCTION_PAGES as SUBPAGES } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata() {
  const p = await getPage("auction");
  return p ? pageMeta({ title: p.seoTitle, description: p.metaDescription, path: "/auction/" }) : {};
}

export default async function AuctionPage() {
  const p = await getPage("auction");
  if (!p) notFound();
  return (
    <PageView page={p} crumbs={[{ name: "Home", path: "/" }, { name: "Auction", path: "/auction/" }]}>
      <nav aria-label="Auction guides" className="mt-10 grid gap-3 sm:grid-cols-2">
        {SUBPAGES.map(([s, l]) => <Link key={s} href={`/auction/${s}/`} className="card card-hover p-4 font-bold">{l} →</Link>)}
      </nav>
    </PageView>
  );
}
