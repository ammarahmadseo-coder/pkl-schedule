import { cache } from "react";
import { prisma } from "./db";

export const getTeams = cache(() => prisma.team.findMany({ orderBy: { name: "asc" } }));

export const getTeam = cache((slug: string) =>
  prisma.team.findUnique({ where: { slug }, include: { source: true, championships: true, runnerUps: true } }),
);

export const getSeasons = cache(() =>
  prisma.season.findMany({ orderBy: { id: "asc" }, include: { champion: true, runnerUp: true, source: true } }),
);

export const getSeason = cache((slug: string) =>
  prisma.season.findUnique({ where: { slug }, include: { champion: true, runnerUp: true, source: true, awards: true } }),
);

export const getStandings = cache((seasonId: number) =>
  prisma.standing.findMany({ where: { seasonId }, orderBy: { position: "asc" }, include: { team: true, source: true } }),
);

export const getMatches = cache((seasonId: number) =>
  prisma.match.findMany({
    where: { seasonId },
    orderBy: [{ startsAt: "asc" }, { order: "asc" }],
    include: { homeTeam: true, awayTeam: true, winner: true, venue: true },
  }),
);

export const getMatch = cache((id: number) =>
  prisma.match.findUnique({
    where: { id },
    include: {
      homeTeam: true, awayTeam: true, winner: true, venue: true, source: true, season: true,
      performances: { include: { player: true }, orderBy: { points: "desc" } },
    },
  }),
);

export const getTeamMatches = cache((teamId: number, seasonId: number) =>
  prisma.match.findMany({
    where: { seasonId, OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }] },
    orderBy: { startsAt: "asc" },
    include: { homeTeam: true, awayTeam: true, winner: true, venue: true },
  }),
);

export const getHeadToHead = cache((teamId: number) =>
  prisma.match.findMany({
    where: { OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }], status: "COMPLETED" },
    include: { homeTeam: true, awayTeam: true, winner: true },
    orderBy: { startsAt: "asc" },
  }),
);

export const getTeamSeasons = cache((teamId: number) =>
  prisma.teamSeason.findMany({ where: { teamId }, orderBy: { seasonId: "asc" } }),
);

export const getAllTeamSeasons = cache(() =>
  prisma.teamSeason.findMany({ include: { team: true, season: true }, orderBy: [{ seasonId: "asc" }] }),
);

export const getTeamAllTime = cache(() => prisma.teamAllTime.findMany());

export const getSquad = cache((teamId: number, seasonId: number) =>
  prisma.squadEntry.findMany({
    where: { teamId, seasonId },
    include: { player: true },
    orderBy: [{ isCaptain: "desc" }, { group: "asc" }, { player: { name: "asc" } }],
  }),
);

export const getStaff = cache((teamId: number, seasonId: number) =>
  prisma.staffAssignment.findMany({ where: { teamId, seasonId }, orderBy: { role: "asc" } }),
);

export const getLeaders = cache((seasonId: number, category: string, take = 10) =>
  prisma.statLeader.findMany({
    where: { seasonId, category },
    orderBy: { rank: "asc" },
    take,
    include: { player: true, team: true },
  }),
);

export const getAllLeaders = cache((seasonId: number) =>
  prisma.statLeader.findMany({ where: { seasonId }, orderBy: [{ category: "asc" }, { rank: "asc" }], include: { player: true, team: true } }),
);

export const getTeamStatLines = cache((seasonId: number, teamId: number) =>
  prisma.statLeader.findMany({ where: { seasonId, teamId, kind: "TEAM" } }),
);

export const getPlayers = cache(() =>
  prisma.player.findMany({
    orderBy: { name: "asc" },
    include: { squadEntries: { include: { team: true }, orderBy: { seasonId: "desc" } } },
  }),
);

export const getPlayer = cache((slug: string) =>
  prisma.player.findUnique({
    where: { slug },
    include: {
      squadEntries: { include: { team: true, season: true, source: true }, orderBy: { seasonId: "desc" } },
      statLeaders: { include: { team: true }, orderBy: [{ seasonId: "desc" }, { rank: "asc" }] },
      performances: { include: { match: { include: { homeTeam: true, awayTeam: true, winner: true } } }, orderBy: { match: { startsAt: "asc" } } },
      allTime: { orderBy: { rank: "asc" } },
      seasonStats: { orderBy: { seasonId: "asc" } },
    },
  }),
);

export const getAnnouncements = cache((take?: number) =>
  prisma.announcement.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ date: "desc" }, { id: "desc" }], take, include: { source: true } }),
);

export const getSeasonFacts = cache(() => prisma.seasonFact.findMany({ orderBy: { sortOrder: "asc" } }));

export const getArticles = cache((opts: { section?: "NEWS" | "BLOG"; category?: string; take?: number; teamSlug?: string } = {}) =>
  prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      ...(opts.section ? { section: opts.section } : {}),
      ...(opts.category ? { category: { slug: opts.category } } : {}),
      ...(opts.teamSlug ? { teams: { some: { team: { slug: opts.teamSlug } } } } : {}),
    },
    orderBy: { publishedAt: "desc" },
    take: opts.take,
    include: { category: true, author: true },
  }),
);

export const getArticle = cache((slug: string) =>
  prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: true, author: true, teams: { include: { team: true } } },
  }),
);

export const getCategories = cache(() =>
  prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { articles: { where: { status: "PUBLISHED" } } } } } }),
);

export const getPage = cache((slug: string) => prisma.page.findUnique({ where: { slug } }));

export const getSources = cache(() => prisma.source.findMany({ orderBy: [{ type: "asc" }, { name: "asc" }] }));

export const getAllTimeLeaders = cache((category: string, take = 50) =>
  prisma.allTimeLeader.findMany({ where: { category }, orderBy: { rank: "asc" }, take, include: { player: true } }),
);
