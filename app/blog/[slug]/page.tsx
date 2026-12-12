import { notFound, permanentRedirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getArticle, getArticles } from "@/lib/queries";
import { ArticleView } from "@/components/ArticleView";
import { articleHref } from "@/components/ArticleCard";
import { pageMeta } from "@/lib/seo";
import { featuredImage } from "@/lib/media";

export const revalidate = 600;
export async function generateStaticParams() {
  return (await prisma.article.findMany({ where: { section: "BLOG", status: "PUBLISHED" }, select: { slug: true } })).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a || a.section !== "BLOG") return {};
  return pageMeta({ title: a.seoTitle, description: a.metaDescription, path: articleHref(a), type: "article", publishedTime: a.publishedAt?.toISOString(), modifiedTime: a.updatedAt.toISOString(), image: featuredImage(a).social, imageAlt: featuredImage(a).alt ?? a.heroAlt });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  if (a.section !== "BLOG") permanentRedirect(articleHref(a));
  const pool = await getArticles({ category: a.category.slug, take: 4 });
  const more = pool.length < 4 ? await getArticles({ take: 6 }) : [];
  const related = [...pool, ...more].filter((x, i, arr) => x.id !== a.id && arr.findIndex((y) => y.id === x.id) === i).slice(0, 3);
  return <ArticleView a={a} related={related} />;
}
