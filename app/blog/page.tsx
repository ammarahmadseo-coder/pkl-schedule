import { getArticles, getCategories } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { ArticleIndex } from "@/components/ArticleIndex";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 600;
export const metadata = pageMeta({ title: "PKL Blog: Kabaddi Guides, Analysis and History", description: "Pro Kabaddi guides and analysis: rules explained, team and player analysis, records and PKL history, written for new and long-time fans.", path: "/blog/" });

export default async function Page() {
  const [articles, categories] = await Promise.all([getArticles({ section: "BLOG" }), getCategories()]);
  return (
    <>
      <PageHeader title="PKL Blog: Kabaddi Guides, Analysis and History" crumbs={[{ name: "Home", path: "/" }, { name: "Blog", path: "/blog/" }]} intro="Guides, explainers and analysis built on official data." />
      <div className="container-x py-10"><ArticleIndex articles={articles} categories={categories} /></div>
      <JsonLd data={graph(webPageLd({ path: "/blog/", title: "PKL Blog: Kabaddi Guides, Analysis and History", description: "Pro Kabaddi guides and analysis: rules explained, team and player analysis, records and PKL history, written for new and long-time fans.", type: "CollectionPage" }))} />
    </>
  );
}
