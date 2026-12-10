import { notFound } from "next/navigation";
import { getArticles, getCategories } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { ArticleIndex } from "@/components/ArticleIndex";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 600;
export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const c = (await getCategories()).find((x) => x.slug === slug);
  if (!c) return {};
  // Empty archives are thin content: keep them out of the index until they have articles.
  return pageMeta({ title: `${c.name}: PKL Articles`, description: `${c.description} ${c._count.articles} ${c._count.articles === 1 ? "article" : "articles"} on Pro Kabaddi League, each fact-checked and sourced.`, path: `/category/${c.slug}/`, noindex: c._count.articles === 0 });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const cats = await getCategories();
  const c = cats.find((x) => x.slug === slug);
  if (!c) notFound();
  const articles = await getArticles({ category: slug });
  return (
    <>
      <PageHeader title={c.name} eyebrow="Category" crumbs={[{ name: "Home", path: "/" }, { name: "News", path: "/news/" }, { name: c.name, path: `/category/${slug}/` }]} intro={c.description} />
      <div className="container-x py-10"><ArticleIndex articles={articles} categories={cats} active={slug} /></div>
      <JsonLd data={graph(webPageLd({ path: `/category/${slug}/`, title: c.name, description: c.description, type: "CollectionPage" }))} />
    </>
  );
}
