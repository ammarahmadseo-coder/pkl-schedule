import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { SITE, abs } from "./site";
import { bannerFor } from "./banners";
import { hreflang } from "./i18n";

/** Pre-generated social images (scripts/assets/build_featured.py), so OG images work on any host. */
const OG_DIR = path.join(process.cwd(), "public", "images", "og");
const ogExists = (rel: string) => { try { return fs.existsSync(path.join(OG_DIR, rel)); } catch { return false; } };
export function ogImageFor(p: string): string {
  const mapped = bannerFor(p);
  if (mapped) return mapped.og;
  const seg = p.split("/").filter(Boolean);
  const candidates: string[] = [];
  if (seg.length === 0) candidates.push("pages/home.jpg");
  if ((seg[0] === "news" || seg[0] === "blog") && seg[1]) candidates.push(`articles/${seg[1]}.jpg`);
  if (seg[0] === "teams" && seg[1]) candidates.push(`teams/${seg[1]}.jpg`);
  if (seg[0] === "players" && seg[1]) candidates.push(`players/${seg[1]}.jpg`);
  if (seg.length === 2) candidates.push(`generated/${seg[0]}/${seg[1]}.jpg`);
  const hit0 = candidates.find(ogExists);
  if (hit0) return `${SITE.url}/images/og/${hit0}`;
  // Pages below a section share the section's reviewed banner, else its generated card.
  const section = seg[0] ? bannerFor(`/${seg[0]}/`) : undefined;
  if (section) return section.og;
  if (seg[0]) candidates.push(`pages/${seg[0]}.jpg`);
  const hit = candidates.find(ogExists);
  return `${SITE.url}/images/og/${hit ?? "default.jpg"}`;
}

const BRAND_SUFFIX = " | PKL Schedule";

/** Keep meta descriptions within about 160 characters, ending on a full sentence where possible. */
export function clampDescription(d: string, max = 160): string {
  const t = d.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  if (sentence >= 100) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–-]$/, "") + "…";
}

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  image?: string;
  imageAlt?: string;
  locale?: "en_IN" | "hi_IN";
}): Metadata {
  const url = abs(opts.path);
  const description = clampDescription(opts.description);
  // Add the " | PKL Schedule" suffix only when the full title still fits in about 60 characters.
  const title: Metadata["title"] = opts.title.length + BRAND_SUFFIX.length <= 60 && !opts.title.includes("PKL Schedule") ? opts.title : { absolute: opts.title };
  const og = opts.image ?? ogImageFor(opts.path);
  const ogAlt = opts.imageAlt ?? bannerFor(opts.path)?.alt ?? opts.title;
  return {
    title,
    description,
    alternates: { canonical: url, ...(hreflang(opts.path) ? { languages: hreflang(opts.path) } : {}) },
    robots: opts.noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title: opts.title,
      description,
      url,
      siteName: SITE.name,
      type: opts.type ?? "website",
      locale: opts.locale ?? (/[\u0900-\u097F]/.test(opts.title) ? "hi_IN" : "en_IN"),
      images: [{ url: og, width: 1200, height: 628, alt: ogAlt }],
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: opts.title, description, images: [{ url: og, alt: ogAlt }] },
  };
}

export const orgLd = () => ({
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  url: SITE.url,
  logo: { "@type": "ImageObject", url: `${SITE.url}/images/brand/logo.png`, width: 720, height: 231 },
});

export const websiteLd = () => ({
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  url: SITE.url,
  name: SITE.name,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE.url}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/search/?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
});

export const webPageLd = (opts: { path: string; title: string; description: string; type?: string; dateModified?: string }) => ({
  "@type": opts.type ?? "WebPage",
  "@id": `${abs(opts.path)}#webpage`,
  url: abs(opts.path),
  name: opts.title,
  description: opts.description,
  isPartOf: { "@id": `${SITE.url}/#website` },
  inLanguage: "en-IN",
  ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
});

export const faqLd = (faq: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
