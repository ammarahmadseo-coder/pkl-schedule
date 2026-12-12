import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { abs } from "@/lib/site";
import { RECORDS, STAT_PAGES } from "@/lib/stats";
import { bannerFor } from "@/lib/banners";
import { featuredImage } from "@/lib/media";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [teams, players, seasons, matches, articles, pages, cats] = await Promise.all([
    prisma.team.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.player.findMany({ select: { slug: true, updatedAt: true, _count: { select: { statLeaders: true, performances: true, allTime: true, seasonStats: true } } } }),
    prisma.season.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.match.findMany({ select: { id: true, updatedAt: true } }),
    prisma.article.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: new Date() } }, select: { slug: true, section: true, updatedAt: true } }),
    prisma.page.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true, _count: { select: { articles: { where: { status: "PUBLISHED" } } } } } }),
  ]);
  // Hub pages take the latest change among the records they list, never the request time.
  const latest = (ds: Date[]) => new Date(Math.max(0, ...ds.map((d) => d.getTime())));
  const tM = latest(matches.map((m) => m.updatedAt)), tT = latest(teams.map((t) => t.updatedAt)), tP = latest(players.map((p) => p.updatedAt));
  const tS = latest(seasons.map((x) => x.updatedAt)), tA = latest(articles.map((a) => a.updatedAt));
  const tNews = latest(articles.filter((a) => a.section === "NEWS").map((a) => a.updatedAt)), tBlog = latest(articles.filter((a) => a.section !== "NEWS").map((a) => a.updatedAt));
  const page = (slug: string) => pages.find((p) => p.slug === slug)?.updatedAt;
  const now = latest([tM, tT, tP, tS, tA, page("home") ?? new Date(0)]);
  // Image sitemap entries: the page's reviewed illustration (1200px delivery copy).
  const u = (path: string, lastModified: Date = now, priority = 0.6, image?: string): MetadataRoute.Sitemap[number] => {
    const img = image ?? bannerFor(path)?.src;
    return { url: abs(path), lastModified, priority, ...(img ? { images: [abs(img)] } : {}) };
  };
  return [
    u("/", now, 1), u("/schedule/", tM, 0.9), u("/points-table/", tS, 0.9), u("/results/", tM, 0.8), u("/live-scores/", tM, 0.5),
    u("/teams/", tT, 0.9), u("/players/", tP, 0.8), u("/stats/", tP, 0.8), u("/stats/compare/", tP, 0.6), u("/records/", tP, 0.8),
    u("/seasons/", tS, 0.7), u("/news/", tNews, 0.8), u("/blog/", tBlog, 0.7), u("/author/vikas-sharma/", tA, 0.5), u("/contact-us/", page("contact-us") ?? now, 0.3),
    ...STAT_PAGES.map((c) => u(`/stats/${c}/`, tP)),
    ...Object.keys(RECORDS).map((r) => u(`/records/${r}/`, tP, 0.7)), u("/records/most-titles/", tS, 0.7), u("/records/best-team-performance/", tS, 0.7),
    ...teams.map((t) => u(`/teams/${t.slug}/`, t.updatedAt, 0.8)),
    ...players.filter((p) => p._count.statLeaders + p._count.performances + p._count.allTime + p._count.seasonStats > 0).map((p) => u(`/players/${p.slug}/`, p.updatedAt, 0.5)),
    ...seasons.map((s) => u(`/seasons/${s.slug}/`, s.updatedAt, s.slug === "season-13" ? 0.9 : 0.6)),
    ...matches.map((m) => u(`/matches/${m.id}/`, m.updatedAt, 0.4)),
    ...articles.map((a) => {
      const img = featuredImage({ slug: a.slug, title: "", section: a.section }).src;
      return u(`/${a.section === "NEWS" ? "news" : "blog"}/${a.slug}/`, a.updatedAt, 0.7, img.startsWith("/images/") ? img : undefined);
    }),
    ...pages.filter((p) => p.slug !== "home").map((p) => u(`/${p.slug}/`, p.updatedAt, p.slug.startsWith("auction") || p.slug.startsWith("kabaddi") ? 0.7 : 0.3)),
    ...cats.filter((c) => c._count.articles > 0).map((c) => u(`/category/${c.slug}/`, tA, 0.4)),
  ].filter((x, i, arr) => arr.findIndex((y) => y.url === x.url) === i);
}
