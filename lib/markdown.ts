import { marked } from "marked";

export type TocItem = { id: string; text: string; level: number };

const decode = (s: string) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const slug = (s: string) => decode(s.replace(/<[^>]+>/g, "")).toLowerCase().replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Renders trusted markdown (written by the editorial team, stored in the database).
 * Raw HTML in the source is escaped, headings get stable ids and tables get a scroll wrapper.
 */
export function renderMarkdown(md: string, opts: { shiftHeadings?: number } = {}): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const shift = opts.shiftHeadings ?? 0;
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    const level = Math.min(6, depth + shift);
    const id = slug(text);
    if (level <= 3) toc.push({ id, text: decode(text.replace(/<[^>]+>/g, "")), level });
    return `<h${level} id="${id}">${text}</h${level}>`;
  };
  renderer.html = ({ text }) => text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  renderer.table = function (token) {
    const head = token.header.map((c) => `<th scope="col"${c.align ? ` style="text-align:${c.align}"` : ""}>${this.parser.parseInline(c.tokens)}</th>`).join("");
    const body = token.rows
      .map((r) => `<tr>${r.map((c) => `<td${c.align ? ` style="text-align:${c.align}"` : ""}>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`)
      .join("");
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const external = /^https?:\/\//.test(href) && !href.includes("pklschedule.org");
    return `<a href="${href}"${title ? ` title="${title}"` : ""}${external ? ' rel="noopener" target="_blank"' : ""}>${text}</a>`;
  };
  const html = marked.parse(md, { renderer, async: false, gfm: true }) as string;
  return { html, toc };
}

export const readingTime = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 220));
export const wordCount = (md: string) => md.split(/\s+/).filter(Boolean).length;
