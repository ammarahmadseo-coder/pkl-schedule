import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";
import { asFaq } from "@/lib/content";
import { faqLd, graph, webPageLd } from "@/lib/seo";
import { fmtDate } from "@/lib/site";
import { PageHeader } from "./PageHeader";
import { Faq } from "./Faq";
import { JsonLd } from "./JsonLd";

type P = { slug: string; title: string; metaDescription: string; body: string; faq: unknown; updatedAt: Date };

export function PageView({ page, crumbs, intro, children, schemaType }: { page: P; crumbs: { name: string; path: string }[]; intro?: string; children?: React.ReactNode; schemaType?: string }) {
  const { html, toc } = renderMarkdown(page.body);
  const faq = asFaq(page.faq);
  const path = crumbs.at(-1)!.path;
  const h2 = toc.filter((t) => t.level === 2);
  return (
    <>
      <PageHeader title={page.title} crumbs={crumbs} intro={intro ?? page.metaDescription} />
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_260px]">
        <article className="min-w-0">
          <div className="prose prose-slate prose-lg max-w-none prose-headings:font-display prose-headings:font-extrabold prose-headings:text-navy-900 prose-a:text-brand-700 prose-pkl" dangerouslySetInnerHTML={{ __html: html }} />
          {children}
          {faq.length > 0 && <section className="mt-10" aria-labelledby="faq"><h2 id="faq" className="section-title">Frequently asked questions</h2><div className="mt-4"><Faq items={faq} /></div></section>}
          <p className="mt-10 border-t border-slate-200 pt-4 text-sm text-slate-600">Written by <Link className="link" href="/author/vikas-sharma/">Vikas Sharma</Link> · Last updated <time dateTime={page.updatedAt.toISOString()}>{fmtDate(page.updatedAt, { day: "numeric", month: "long", year: "numeric" })}</time></p>
        </article>
        {h2.length > 2 && (
          <nav aria-label="On this page" className="card h-fit p-4 text-sm lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">On this page</p>
            <ol className="mt-2 space-y-1.5">{h2.map((t) => <li key={t.id}><a href={`#${t.id}`} className="hover:text-brand-700">{t.text}</a></li>)}</ol>
          </nav>
        )}
      </div>
      <JsonLd data={graph(webPageLd({ path, title: page.title, description: page.metaDescription, type: schemaType, dateModified: page.updatedAt.toISOString() }), ...(faq.length ? [faqLd(faq)] : []))} />
    </>
  );
}
