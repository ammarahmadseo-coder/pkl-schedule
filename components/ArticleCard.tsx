import Link from "next/link";
import { ArticleThumb } from "./ArticleThumb";
import { fmtDate } from "@/lib/site";

type A = { id: number; slug: string; section: string; title: string; excerpt: string; heroVariant: string; heroAlt: string; publishedAt: Date | null; category: { name: string; slug: string }; author: { name: string } };

export const articleHref = (a: { section: string; slug: string }) => `/${a.section === "NEWS" ? "news" : "blog"}/${a.slug}/`;

export function ArticleCard({ a }: { a: A }) {
  return (
    <article className="card card-hover flex flex-col overflow-hidden">
      <ArticleThumb slug={a.slug} title={a.title} alt={a.heroAlt} section={a.section} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13px] text-slate-600">
          <Link href={`/category/${a.category.slug}/`} className="font-semibold text-brand-700 hover:underline">{a.category.name}</Link> · <time dateTime={a.publishedAt?.toISOString()}>{fmtDate(a.publishedAt)}</time> · {a.author.name}
        </p>
        <h3 className="mt-2 text-base font-extrabold leading-snug"><Link href={articleHref(a)} className="hover:text-brand-700">{a.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{a.excerpt}</p>
      </div>
    </article>
  );
}
