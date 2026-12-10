import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { abs } from "@/lib/site";
import { RECORDS, STAT_PAGES } from "@/lib/stats";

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
  const now = new Date();
  const u = (path: string, lastModified: Date = now, priority = 0.6): MetadataRoute.Sitemap[number] => ({ url: abs(path), lastModified, priority });
  return [
    u("/", now, 1), u("/schedule/", now, 0.9), u("/points-table/", now, 0.9), u("/results/", now, 0.8), u("/live-scores/", now, 0.5),
    u("/teams/", now, 0.9), u("/players/", now, 0.8), u("/stats/", now, 0.8), u("/stats/compare/", now, 0.6), u("/records/", now, 0.8),
    u("/seasons/", now, 0.7), u("/news/", now, 0.8), u("/blog/", now, 0.7), u("/author/vikas-sharma/", now, 0.5), u("/contact-us/", now, 0.3),
    ...STAT_PAGES.map((c) => u(`/stats/${c}/`)),
    ...Object.keys(RECORDS).map((r) => u(`/records/${r}/`, now, 0.7)), u("/records/most-titles/", now, 0.7), u("/records/best-team-performance/", now, 0.7),
    ...teams.map((t) => u(`/teams/${t.slug}/`, t.updatedAt, 0.8)),
    ...players.filter((p) => p._count.statLeaders + p._count.performances + p._count.allTime + p._count.seasonStats > 0).map((p) => u(`/players/${p.slug}/`, p.updatedAt, 0.5)),
    ...seasons.map((s) => u(`/seasons/${s.slug}/`, s.updatedAt, s.slug === "season-13" ? 0.9 : 0.6)),
    ...matches.map((m) => u(`/matches/${m.id}/`, m.updatedAt, 0.4)),
    ...articles.map((a) => u(`/${a.section === "NEWS" ? "news" : "blog"}/${a.slug}/`, a.updatedAt, 0.7)),
    ...pages.filter((p) => p.slug !== "home").map((p) => u(`/${p.slug}/`, p.updatedAt, p.slug.startsWith("auction") || p.slug.startsWith("kabaddi") ? 0.7 : 0.3)),
    ...cats.filter((c) => c._count.articles > 0).map((c) => u(`/category/${c.slug}/`, now, 0.4)),
  ].filter((x, i, arr) => arr.findIndex((y) => y.url === x.url) === i);
}
