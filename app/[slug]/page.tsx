import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPage } from "@/lib/queries";
import { PageView } from "@/components/PageView";
import { pageMeta } from "@/lib/seo";

/** Editorial pages stored in the CMS: rules guides, about, policies, legal. */
export const revalidate = 3600;
const RESERVED = new Set(["home", "contact-us"]);
const TYPE: Record<string, string> = { "about-us": "AboutPage", "contact-us": "ContactPage" };

export async function generateStaticParams() {
  const pages = await prisma.page.findMany({ select: { slug: true } });
  return pages.filter((p) => !p.slug.includes("/") && !RESERVED.has(p.slug)).map((p) => ({ slug: p.slug }));
}

async function load(slug: string) {
  if (RESERVED.has(slug)) return null;
  return getPage(slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await load(slug);
  return p ? pageMeta({ title: p.seoTitle, description: p.metaDescription, path: `/${slug}/` }) : {};
}

export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await load(slug);
  if (!p) notFound();
  return <PageView page={p} crumbs={[{ name: "Home", path: "/" }, { name: p.title.split(":")[0], path: `/${slug}/` }]} schemaType={TYPE[slug]} />;
}
