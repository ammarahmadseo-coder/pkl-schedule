import { renderMarkdown } from "@/lib/markdown";

export function Prose({ md, shiftHeadings = 0, className = "" }: { md: string; shiftHeadings?: number; className?: string }) {
  const { html } = renderMarkdown(md, { shiftHeadings });
  return <div className={`prose prose-slate max-w-none prose-headings:font-display prose-headings:font-extrabold prose-headings:text-navy-900 prose-a:text-brand-700 prose-a:underline-offset-2 prose-strong:text-navy-900 prose-li:my-1 prose-pkl ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
