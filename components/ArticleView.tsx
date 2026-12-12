import Link from "next/link";
import { CalendarDays, Clock, UserRound } from "lucide-react";
import { renderMarkdown, readingTime } from "@/lib/markdown";
import { asFaq } from "@/lib/content";
import { abs, fmtDate, SITE } from "@/lib/site";
import { breadcrumbLd, faqLd, graph } from "@/lib/seo";
import { Breadcrumbs } from "./Breadcrumbs";
import { ArticleThumb } from "./ArticleThumb";
import { featuredImage } from "@/lib/media";
import { translationsFor } from "@/lib/i18n";
import { ArticleCard, articleHref } from "./ArticleCard";
import { Faq } from "./Faq";
import { JsonLd } from "./JsonLd";
import { TeamLink } from "./TeamMark";

type Full = Awaited<ReturnType<typeof import("@/lib/queries").getArticle>> & {};
type Lite = Parameters<typeof ArticleCard>[0]["a"];

export function ArticleView({ a, related }: { a: NonNullable<Full>; related: Lite[] }) {
  const { html, toc } = renderMarkdown(a.body);
  const faq = asFaq(a.faq);
  // Hindi articles are detected from Devanagari in the title (no schema change needed).
  const hindi = /[\u0900-\u097F]/.test(a.title);
  const path = articleHref(a);
  const sectionName = a.section === "NEWS" ? "News" : "Blog";
  const crumbs = [{ name: "Home", path: "/" }, { name: sectionName, path: a.section === "NEWS" ? "/news/" : "/blog/" }, { name: a.title, path }];
  const hero = featuredImage(a);
  const tr = translationsFor(path);
  const modified = a.updatedAt > (a.publishedAt ?? a.updatedAt) ? a.updatedAt : a.publishedAt;
  const ld = {
    "@type": a.section === "NEWS" ? "NewsArticle" : "Article", "@id": `${abs(path)}#article`, headline: a.title, description: a.metaDescription,
    datePublished: a.publishedAt?.toISOString(), dateModified: modified?.toISOString(), mainEntityOfPage: abs(path),
    author: { "@type": "Person", name: a.author.name, url: abs(`/author/${a.author.slug}/`) },
    publisher: { "@id": `${SITE.url}/#organization` }, image: { "@type": "ImageObject", url: hero.social, width: 1200, height: 628, caption: hero.alt ?? a.heroAlt },
    articleSection: a.category.name, inLanguage: hindi ? "hi-IN" : "en-IN",
  };
  return (
    <>
      <div className="border-b border-slate-200 bg-white" lang={hindi ? "hi" : undefined}>
        <div className="container-x py-8 sm:py-12">
          <Breadcrumbs items={crumbs} />
          <p className="mt-6"><Link href={`/category/${a.category.slug}/`} className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-brand-400">{a.category.name}</Link></p>
          <h1 className="mt-4 max-w-4xl font-display text-3xl font-extrabold leading-tight text-slate-950 sm:text-4xl">{a.title}</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-700">{a.excerpt}</p>
          {tr && (hindi
            ? <p className="mt-3 text-sm"><Link href={tr.en} hrefLang="en" lang="en" className="link">Read this in English</Link></p>
            : <p className="mt-3 text-sm"><Link href={tr.hi} hrefLang="hi" lang="hi" className="link">यह लेख हिंदी में पढ़ें</Link></p>)}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
            <span className="flex items-center gap-1.5"><UserRound className="h-4 w-4" />Written by <Link href={`/author/${a.author.slug}/`} className="font-semibold text-slate-950 underline-offset-2 hover:underline">{a.author.name}</Link></span>
            <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />Published <time dateTime={a.publishedAt?.toISOString()}>{fmtDate(a.publishedAt, { day: "numeric", month: "long", year: "numeric" })}</time></span>
            {modified && a.publishedAt && modified.getTime() - a.publishedAt.getTime() > 86400000 && <span>Updated <time dateTime={modified.toISOString()}>{fmtDate(modified, { day: "numeric", month: "long", year: "numeric" })}</time></span>}
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{readingTime(a.body)} min read</span>
          </div>
        </div>
      </div>
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_280px]">
        <article className="min-w-0" lang={hindi ? "hi" : undefined}>
          <figure>
            <div className="overflow-hidden rounded-2xl"><ArticleThumb slug={a.slug} title={a.title} alt={a.heroAlt} section={a.section} priority variant="hero" /></div>
            {hero.illustration && <figcaption className="mt-2 text-[13px] text-slate-600">{hindi ? "चित्रण, यह किसी मैच की असली तस्वीर नहीं है।" : "Illustration, not a match photograph."}</figcaption>}
          </figure>
          <div className="prose prose-slate prose-lg mt-8 max-w-none prose-headings:font-display prose-headings:font-extrabold prose-headings:text-slate-950 prose-p:text-slate-800 prose-li:text-slate-800 prose-a:text-brand-700 prose-pkl" dangerouslySetInnerHTML={{ __html: html }} />
          {faq.length > 0 && <section className="mt-10" aria-labelledby="faq"><h2 id="faq" className="section-title">{hindi ? "अक्सर पूछे जाने वाले सवाल" : "Frequently asked questions"}</h2><div className="mt-4"><Faq items={faq} /></div></section>}
          <div className="mt-10 flex gap-4 rounded-2xl border border-slate-200 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-900 font-display font-extrabold text-white" aria-hidden>VS</div>
            <div>
              <p className="font-extrabold"><Link href={`/author/${a.author.slug}/`} className="hover:text-brand-700">{a.author.name}</Link></p>
              <p className="mt-1 text-sm text-slate-600">{a.author.bio}</p>
              <p className="mt-2 text-[13px] text-slate-600">See our <Link className="link" href="/editorial-policy/">editorial policy</Link> and <Link className="link" href="/corrections-policy/">corrections policy</Link>.</p>
            </div>
          </div>
        </article>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {toc.filter((t) => t.level === 2).length > 2 && (
            <nav aria-label="Contents" className="card p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contents</p>
              <ol className="mt-2 space-y-1.5">{toc.filter((t) => t.level === 2).map((t) => <li key={t.id}><a href={`#${t.id}`} className="hover:text-brand-700">{t.text}</a></li>)}</ol>
            </nav>
          )}
          {a.teams.length > 0 && <div className="card space-y-2 p-4 text-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Teams in this story</p>{a.teams.map((t) => <div key={t.teamId}><TeamLink team={t.team} /></div>)}</div>}
        </aside>
      </div>
      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-10" aria-labelledby="related">
          <div className="container-x">
            <h2 id="related" className="section-title">Related reading</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">{related.map((r) => <ArticleCard key={r.id} a={r} />)}</div>
          </div>
        </section>
      )}
      <JsonLd data={graph(ld, breadcrumbLd(crumbs), ...(faq.length ? [faqLd(faq)] : []))} />
    </>
  );
}
