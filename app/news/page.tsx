import { getArticles, getCategories } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { ArticleIndex } from "@/components/ArticleIndex";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 600;
export const metadata = pageMeta({ title: "PKL News: Season 13 Updates, Team and Player News", description: "Fact-checked Pro Kabaddi League news: Season 13 updates, auction news, team and player news and Season 12 match reports, with sources on every story.", path: "/news/" });

export default async function Page() {
  const [articles, categories] = await Promise.all([getArticles({ section: "NEWS" }), getCategories()]);
  return (
    <>
      <PageHeader title="PKL News: Season 13 Updates, Team and Player News" crumbs={[{ name: "Home", path: "/" }, { name: "News", path: "/news/" }]} intro="Fact-checked PKL news. Every story names its sources and labels unconfirmed reports clearly." />
      <div className="container-x py-10"><ArticleIndex articles={articles} categories={categories} /></div>
      <JsonLd data={graph(webPageLd({ path: "/news/", title: "PKL News: Season 13 Updates, Team and Player News", description: "Fact-checked Pro Kabaddi League news: Season 13 updates, auction news, team and player news and Season 12 match reports, with sources on every story.", type: "CollectionPage" }))} />
    </>
  );
}
