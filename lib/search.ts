import { prisma } from "./db";

export type Hit = { type: "Team" | "Player" | "Article" | "Page" | "Season"; title: string; href: string; snippet?: string };

/** Simple case-insensitive search across the main content types. */
export async function search(q: string, limit = 8): Promise<Hit[]> {
  const term = q.trim().slice(0, 80);
  if (term.length < 2) return [];
  const ci = { contains: term, mode: "insensitive" as const };
  const [teams, players, articles, pages, seasons] = await Promise.all([
    prisma.team.findMany({ where: { OR: [{ name: ci }, { shortName: ci }, { city: ci }] }, take: limit }),
    prisma.player.findMany({ where: { OR: [{ name: ci }, { fullName: ci }] }, take: limit, include: { squadEntries: { include: { team: true }, take: 1, orderBy: { seasonId: "desc" } } } }),
    prisma.article.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: new Date() }, OR: [{ title: ci }, { excerpt: ci }, { body: ci }] }, take: limit, orderBy: { publishedAt: "desc" } }),
    prisma.page.findMany({ where: { slug: { not: "home" }, OR: [{ title: ci }, { body: ci }] }, take: limit }),
    prisma.season.findMany({ where: { OR: [{ name: ci }, { summary: ci }, { year: ci }] }, take: limit }),
  ]);
  return [
    ...teams.map((t) => ({ type: "Team" as const, title: t.name, href: `/teams/${t.slug}/`, snippet: `${t.city} · ${t.titles} title${t.titles === 1 ? "" : "s"}` })),
    ...players.map((p) => ({ type: "Player" as const, title: p.name, href: `/players/${p.slug}/`, snippet: p.squadEntries[0] ? `${p.squadEntries[0].team.name}, Season ${p.squadEntries[0].seasonId}` : undefined })),
    ...articles.map((a) => ({ type: "Article" as const, title: a.title, href: `/${a.section === "NEWS" ? "news" : "blog"}/${a.slug}/`, snippet: a.excerpt })),
    ...pages.map((p) => ({ type: "Page" as const, title: p.title, href: `/${p.slug}/`, snippet: p.metaDescription })),
    ...seasons.map((s) => ({ type: "Season" as const, title: `${s.name} (${s.year})`, href: `/seasons/${s.slug}/`, snippet: s.summary })),
  ];
}
