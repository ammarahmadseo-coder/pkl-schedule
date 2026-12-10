/**
 * Idempotent import of verified data into PostgreSQL.
 * - Sports data (teams, seasons, matches, standings, stats) is upserted on every run.
 * - Editorial content (articles, pages, announcements) is created if missing; set
 *   FORCE_CONTENT=1 to overwrite it from the repository files.
 * A JSON import report is written to reports/data-import-log.json.
 */
import { PrismaClient, SourceType, PlayerGroup, StatKind, InfoLabel, DataStatus, ArticleSection } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const root = process.cwd();
const read = <T>(p: string): T => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const FORCE = process.env.FORCE_CONTENT === "1";

type Log = { imported: Record<string, number>; warnings: string[]; errors: string[]; duplicates: string[] };
const log: Log = { imported: {}, warnings: [], errors: [], duplicates: [] };
const count = (k: string, n = 1) => (log.imported[k] = (log.imported[k] ?? 0) + n);

function parseFrontmatter(raw: string): { data: Record<string, any>; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, any> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    const k = line.slice(0, i).trim();
    let v: any = line.slice(i + 1).trim();
    if (v.startsWith("[") || v.startsWith("{")) {
      try { v = JSON.parse(v); } catch { log.errors.push(`Bad JSON frontmatter for key ${k}`); }
    } else v = v.replace(/^"(.*)"$/, "$1");
    data[k] = v;
  }
  return { data, body: m[2].trim() };
}

async function main() {
  const VERIFIED_ON = new Date("2026-12-10T00:00:00Z");

  // ---------- sources ----------
  const sources = read<any[]>("data/sources.json");
  const ann = read<any>("data/announcements.json");
  const allSources = [
    ...sources,
    ...ann.sources.map((s: any) => ({ ...s, verifiedOn: "2026-12-10" })),
    { id: "pklschedule-editorial", name: "PKL Schedule editorial team", url: "https://pklschedule.org/editorial-policy/", type: "EDITORIAL", verifiedOn: "2026-12-10" },
  ];
  for (const s of allSources) {
    await prisma.source.upsert({
      where: { id: s.id },
      update: { name: s.name, url: s.url, type: s.type as SourceType, verifiedOn: new Date(s.verifiedOn) },
      create: { id: s.id, name: s.name, url: s.url, type: s.type as SourceType, verifiedOn: new Date(s.verifiedOn) },
    });
    count("sources");
  }

  // ---------- teams ----------
  const teams = read<any[]>("data/teams.json");
  const meta = read<Record<string, any>>("data/team-meta.json");
  const teamId: Record<string, number> = {};
  for (const t of teams) {
    const m = meta[t.slug];
    if (!m) { log.errors.push(`Missing team meta for ${t.slug}`); continue; }
    const history = fs.readFileSync(path.join(root, "content/teams", `${t.slug}.md`), "utf8");
    const data = {
      officialId: t.officialId, name: t.name, shortName: t.shortName, city: m.city, state: m.state,
      debutSeason: m.debutSeason, foundedYear: t.foundedYear, homeVenue: t.homeVenue, owner: t.owner,
      titles: t.titles, primaryColor: m.primary, secondaryColor: m.secondary, summary: m.summary, history,
      sourceId: t.source,
    };
    const row = await prisma.team.upsert({ where: { slug: t.slug }, update: data, create: { slug: t.slug, ...data } });
    teamId[t.slug] = row.id;
    count("teams");
  }

  // ---------- seasons ----------
  const seasons = read<any[]>("data/seasons.json");
  const champs = read<Record<string, string>>("data/champions-official.json");
  for (const s of seasons) {
    if (champs[String(s.id)] !== s.champion) log.errors.push(`Champion mismatch for Season ${s.id}: official=${champs[String(s.id)]} file=${s.champion}`);
    const data = {
      slug: `season-${s.id}`, name: `Pro Kabaddi League Season ${s.id}`, year: s.year, teamsCount: s.teamsCount,
      status: "COMPLETED", format: s.format, championId: teamId[s.champion], runnerUpId: teamId[s.runnerUp],
      finalScore: s.finalScore, finalVenue: s.finalVenue, finalDate: s.finalDate ? new Date(s.finalDate) : null,
      startDate: s.startDate ? new Date(s.startDate) : null, endDate: s.finalDate ? new Date(s.finalDate) : null,
      topRaider: s.topRaider, topDefender: s.topDefender, mostTotalPoints: s.mostTotalPoints, summary: s.summary,
      sourceId: "wiki-pkl",
    };
    await prisma.season.upsert({ where: { id: s.id }, update: data, create: { id: s.id, ...data } });
    for (const [name, winner] of [["Top raider", s.topRaider], ["Top defender", s.topDefender]]) {
      if (!winner) continue;
      await prisma.award.upsert({
        where: { seasonId_name: { seasonId: s.id, name } }, update: { winner, sourceId: "wiki-pkl" },
        create: { seasonId: s.id, name, winner, sourceId: "wiki-pkl" },
      });
      count("awards");
    }
    count("seasons");
  }
  await prisma.season.upsert({
    where: { id: 13 },
    update: {},
    create: {
      id: 13, slug: "season-13", name: "Pro Kabaddi League Season 13", year: "2027 (reported)", teamsCount: 12,
      status: "UPCOMING", summary: "Season 13 has not been officially scheduled. Media reports point to a June–July 2027 window.",
      sourceId: "khelnow-pkl13-2027",
    },
  });
  count("seasons");

  // ---------- players ----------
  const players = read<any[]>("data/players.json");
  const playerId: Record<number, number> = {};
  const seenSlugs = new Set<string>();
  for (const p of players) {
    if (seenSlugs.has(p.slug)) { log.duplicates.push(`player slug ${p.slug}`); continue; }
    seenSlugs.add(p.slug);
    const data = { slug: p.slug, name: p.name.replace(/\s+/g, " ").trim(), fullName: (p.fullName ?? p.name).replace(/\s+/g, " ").trim(), nationality: p.nationality, dateOfBirth: p.dob ? new Date(p.dob) : null };
    const row = await prisma.player.upsert({ where: { officialId: p.officialId }, update: data, create: { officialId: p.officialId, ...data } });
    playerId[p.officialId] = row.id;
    count("players");
  }

  // ---------- squads & staff (Season 12) ----------
  for (const s of read<any[]>("data/squads-s12.json")) {
    const pid = playerId[s.playerOfficialId];
    if (!pid) { log.errors.push(`Squad entry without player ${s.playerOfficialId}`); continue; }
    const data = { position: s.position, group: s.group as PlayerGroup, jersey: s.jersey ?? null, isCaptain: s.isCaptain, sourceId: s.source };
    await prisma.squadEntry.upsert({
      where: { seasonId_teamId_playerId: { seasonId: 12, teamId: teamId[s.team], playerId: pid } },
      update: data, create: { seasonId: 12, teamId: teamId[s.team], playerId: pid, ...data },
    });
    count("squadEntries");
  }
  for (const s of read<any[]>("data/staff-s12.json")) {
    await prisma.staffAssignment.upsert({
      where: { seasonId_teamId_name_role: { seasonId: 12, teamId: teamId[s.team], name: s.name, role: s.role } },
      update: { sourceId: s.source }, create: { seasonId: 12, teamId: teamId[s.team], name: s.name, role: s.role, sourceId: s.source },
    });
    count("staff");
  }

  // ---------- matches (Season 12) ----------
  // Every data/matches-s{N}.json file is imported, so a new season only needs its file.
  const matchFiles = fs.readdirSync(path.join(root, "data")).filter((f) => /^matches-s\d+\.json$/.test(f)).sort();
  const matches = matchFiles.flatMap((f) => read<any[]>(`data/${f}`));
  const venueId: Record<string, number> = {};
  for (const m of matches) {
    if (m.venue && !venueId[m.venue]) {
      const city = m.venue.split(",").pop()?.trim() ?? null;
      const v = await prisma.venue.upsert({ where: { name: m.venue }, update: { city }, create: { name: m.venue, city } });
      venueId[m.venue] = v.id;
      count("venues");
    }
    const tb = /Five Raids/.test(m.summary) ? "Five-raid tie-breaker" : /Golden Raid/.test(m.summary) ? "Golden Raid" : null;
    const data = {
      seasonId: Number(m.season ?? 12), order: m.order, name: m.name, stage: m.stage, startsAt: new Date(m.start), venueId: m.venue ? venueId[m.venue] : null,
      homeTeamId: teamId[m.home.team], awayTeamId: teamId[m.away.team], homeScore: m.home.score, awayScore: m.away.score,
      winnerId: m.winner ? teamId[m.winner] : null, tieBreaker: tb, summary: m.summary, margin: m.margin,
      status: (m.status ?? "COMPLETED") as "COMPLETED" | "SCHEDULED" | "LIVE" | "ABANDONED", sourceId: m.source,
    };
    if (data.homeScore != null && data.awayScore != null && data.homeScore === data.awayScore && !data.winnerId)
      log.warnings.push(`Tied match ${m.name} without a recorded winner`);
    const row = await prisma.match.upsert({ where: { officialId: m.officialId }, update: data, create: { officialId: m.officialId, ...data } });
    for (const side of [m.home, m.away]) {
      for (const p of side.performers) {
        let pid = playerId[p.officialId];
        if (!pid) {
          const slug = `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${p.officialId}`;
          const created = await prisma.player.upsert({ where: { officialId: p.officialId }, update: {}, create: { officialId: p.officialId, slug, name: p.name } });
          pid = playerId[p.officialId] = created.id;
          count("playersFromMatchData");
        }
        await prisma.matchPerformance.upsert({
          where: { matchId_playerId: { matchId: row.id, playerId: pid } },
          update: { points: p.points, role: p.role, teamSlug: side.team },
          create: { matchId: row.id, playerId: pid, points: p.points, role: p.role, teamSlug: side.team },
        });
        count("matchPerformances");
      }
    }
    count("matches");
  }

  // ---------- standings (Season 12) with qualification derived from playoff fixtures ----------
  const stageFor = (pos: number) => (pos <= 2 ? "Qualifier 1" : pos <= 4 ? "Mini-Qualifier" : pos <= 8 ? "Play-in" : "Eliminated");
  // Points for/against are computed from the 108 league-stage scorecards (regulation time).
  // The official standings feed's points_scored/points_conceded cover every match a team played,
  // playoffs included, and also differ wherever tie-breakers were played, while its score_diff is the
  // league-stage figure. Mixing them made PF - PA disagree with the score difference on 11 of 12 rows.
  // See reports/statistical-data-validation.md.
  const league = matches.filter((m) => m.season === 12 && m.stage === "League" && m.status === "COMPLETED");
  const pf: Record<string, number> = {}, pa: Record<string, number> = {}, gp: Record<string, number> = {};
  for (const m of league) {
    for (const [a, b] of [[m.home, m.away], [m.away, m.home]]) {
      pf[a.team] = (pf[a.team] ?? 0) + a.score; pa[a.team] = (pa[a.team] ?? 0) + b.score; gp[a.team] = (gp[a.team] ?? 0) + 1;
    }
  }
  for (const s of read<any[]>("data/standings-s12.json")) {
    if (gp[s.team] !== s.played || pf[s.team] - pa[s.team] !== s.scoreDiff || s.won + s.lost + s.tied !== s.played || s.points !== 2 * s.won + s.tied) {
      throw new Error(`Season 12 standings do not reconcile with league scorecards for ${s.team}`);
    }
    const data = {
      position: s.position, played: s.played, won: s.won, lost: s.lost, tied: s.tied, scoreDiff: s.scoreDiff,
      pointsScored: pf[s.team], pointsConceded: pa[s.team], points: s.points, qualification: stageFor(s.position), sourceId: s.source,
    };
    await prisma.standing.upsert({
      where: { seasonId_teamId: { seasonId: 12, teamId: teamId[s.team] } }, update: data, create: { seasonId: 12, teamId: teamId[s.team], ...data },
    });
    count("standings");
  }
  // sanity: every team placed 1-8 must appear in a playoff fixture
  const playoffTeams = new Set(matches.filter((m) => m.stage !== "League").flatMap((m) => [m.home.team, m.away.team]));
  for (const s of read<any[]>("data/standings-s12.json"))
    if ((s.position <= 8) !== playoffTeams.has(s.team)) log.errors.push(`Qualification check failed for ${s.team}`);

  // ---------- team seasons ----------
  for (const r of read<any[]>("data/team-seasons.json")) {
    if (r.season === 0) {
      const d = { matches: r.matches, wins: r.wins, draws: r.draws, losses: r.losses, scoreDiff: r.scoreDiff, allOutsInflicted: r.allOutsInflicted,
        tacklePoints: r.tacklePoints, topRaider: r.topRaider, topRaiderPoints: r.topRaiderPoints, topDefender: r.topDefender, topDefenderPoints: r.topDefenderPoints, sourceId: r.source };
      await prisma.teamAllTime.upsert({ where: { teamSlug: r.team }, update: d, create: { teamSlug: r.team, ...d } });
      count("teamAllTime");
      continue;
    }
    const d = {
      matches: r.matches, wins: r.wins, draws: r.draws, losses: r.losses, leaguePoints: r.leaguePoints, scoreDiff: r.scoreDiff,
      allOutsInflicted: r.allOutsInflicted, tacklePoints: r.tacklePoints, allOutPoints: r.allOutPoints,
      topRaider: r.topRaider, topRaiderPoints: r.topRaiderPoints, topDefender: r.topDefender, topDefenderPoints: r.topDefenderPoints,
      topAllRounder: r.topAllRounder, topAllRounderPoints: r.topAllRounderPoints, sourceId: r.source,
    };
    await prisma.teamSeason.upsert({
      where: { seasonId_teamId: { seasonId: r.season, teamId: teamId[r.team] } }, update: d, create: { seasonId: r.season, teamId: teamId[r.team], ...d },
    });
    count("teamSeasons");
  }

  // ---------- stat leaders ----------
  await prisma.statLeader.deleteMany({ where: { seasonId: 12 } });
  const leaders = read<any[]>("data/stat-leaders-s12.json");
  const key = new Set<string>();
  const rows = [];
  for (const l of leaders) {
    const k = `${l.category}|${l.rank}|${l.team}|${l.playerOfficialId}`;
    if (key.has(k)) { log.duplicates.push(`stat ${k}`); continue; }
    key.add(k);
    rows.push({
      seasonId: 12, category: l.category, label: l.label, kind: l.kind as StatKind, rank: l.rank, value: Number(l.value), matches: l.matches,
      teamId: l.team ? teamId[l.team] : null, playerId: l.playerOfficialId ? playerId[l.playerOfficialId] : null, sourceId: l.source,
    });
  }
  await prisma.statLeader.createMany({ data: rows });
  count("statLeaders", rows.length);

  // ---------- player careers (official player profiles) ----------
  // Fills date of birth, nationality and position where missing, adds per-season PKL totals,
  // and creates profiles for retired players who appear in the all-time leaderboards.
  const careersFile = path.join(root, "data/player-careers.json");
  if (fs.existsSync(careersFile)) {
    if (!(await prisma.source.findUnique({ where: { id: "pkl-player-profiles" } }))) {
      await prisma.source.create({ data: { id: "pkl-player-profiles", name: "Pro Kabaddi League – official player profiles", url: "https://www.prokabaddi.com/players", type: SourceType.OFFICIAL_LEAGUE, verifiedOn: new Date() } });
    }
    const usedSlugs = new Set((await prisma.player.findMany({ select: { slug: true } })).map((r) => r.slug));
    for (const c of read<any[]>("data/player-careers.json")) {
      if (!c.name) { log.warnings.push(`player profile ${c.officialId} has no name`); continue; }
      let pid = playerId[c.officialId];
      const existing = pid ? null : await prisma.player.findUnique({ where: { officialId: c.officialId } });
      if (existing) pid = playerId[c.officialId] = existing.id;
      const career = c.career ?? {};
      const fields = {
        position: c.position, careerMatches: career.matches ?? null, careerPoints: career.totalPoints ?? null,
        careerRaidPoints: career.raidPoints ?? null, careerTacklePoints: career.tacklePoints ?? null,
        careerSuper10s: career.super10s ?? null, careerHigh5s: career.high5s ?? null, careerBestMatch: career.bestMatchPoints ?? null,
        profileAsOf: c.lastUpdated ?? null, profileSourceUrl: c.sourceUrl,
      };
      if (pid) {
        const cur = await prisma.player.findUniqueOrThrow({ where: { id: pid } });
        await prisma.player.update({ where: { id: pid }, data: {
          ...fields,
          dateOfBirth: cur.dateOfBirth ?? (c.dob ? new Date(c.dob) : null),
          nationality: cur.nationality ?? c.nationality,
        } });
      } else {
        if (!c.seasons?.length) continue; // only create profiles for players with PKL records
        const base = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const slug = usedSlugs.has(base) ? `${base}-${c.officialId}` : base;
        usedSlugs.add(slug);
        const row = await prisma.player.create({ data: {
          officialId: c.officialId, slug, name: c.name.replace(/\s+/g, " ").trim(), fullName: c.name.replace(/\s+/g, " ").trim(),
          nationality: c.nationality, dateOfBirth: c.dob ? new Date(c.dob) : null, ...fields,
        } });
        pid = playerId[c.officialId] = row.id;
        count("playersFromProfiles");
      }
      await prisma.playerSeasonStat.deleteMany({ where: { playerId: pid } });
      const rows = (c.seasons ?? []).filter((s: any) => s.season >= 1 && s.season <= 13).map((s: any) => ({
        playerId: pid!, seasonId: s.season, teams: (s.teams ?? []).join(", "), matches: s.matches, totalPoints: s.totalPoints,
        raidPoints: s.raidPoints, tacklePoints: s.tacklePoints, raids: s.raids, successfulRaids: s.successfulRaids,
        emptyRaids: s.emptyRaids, raidSuccessPct: s.raidSuccessPct, superRaids: s.superRaids, super10s: s.super10s,
        raidBonusPoints: s.raidBonusPoints, tackles: s.tackles, successfulTackles: s.successfulTackles,
        tackleSuccessPct: s.tackleSuccessPct, superTackles: s.superTackles, high5s: s.high5s, bestMatchPoints: s.bestMatchPoints,
      }));
      if (rows.length) await prisma.playerSeasonStat.createMany({ data: rows });
      count("playerSeasonStats", rows.length);
    }
  }

  // ---------- all-time leaderboards (official, Seasons 1–12) ----------
  await prisma.allTimeLeader.deleteMany({});
  const at = read<any[]>("data/records-alltime.json");
  const atRows = at.map((r) => ({
    category: r.category, label: r.label, rank: r.rank, officialPlayerId: r.officialPlayerId, playerName: r.player,
    playerId: playerId[r.officialPlayerId] ?? null, teamName: r.team, matches: r.matches, value: Number(r.value),
    asOf: r.lastUpdated, sourceUrl: r.sourceUrl, sourceId: "pkl-stats",
  }));
  await prisma.allTimeLeader.createMany({ data: atRows });
  count("allTimeLeaders", atRows.length);

  // ---------- Season 13 tracker ----------
  for (const a of ann.announcements) {
    const exists = await prisma.announcement.findFirst({ where: { title: a.title } });
    const src = allSources.find((s) => s.id === a.source);
    const data = {
      date: new Date(a.date), title: a.title, body: a.body, category: a.category, label: a.label as InfoLabel,
      status: DataStatus.PUBLISHED, sourceId: a.source, sourceName: src?.name, sourceUrl: src?.url,
    };
    if (!exists) await prisma.announcement.create({ data });
    else if (FORCE) await prisma.announcement.update({ where: { id: exists.id }, data });
    count("announcements");
  }
  for (const f of ann.facts) {
    const data = { label: f.label, value: f.value, infoLabel: f.infoLabel as InfoLabel, note: f.note ?? null, sourceUrl: f.sourceUrl ?? null, sortOrder: f.sortOrder };
    await prisma.seasonFact.upsert({ where: { key: f.key }, update: FORCE ? data : {}, create: { key: f.key, ...data } });
    count("seasonFacts");
  }

  // ---------- authors, categories, articles, pages ----------
  const author = await prisma.author.upsert({
    where: { slug: "vikas-sharma" },
    update: { bio: "Vikas Sharma writes for PKL Schedule. He follows the Pro Kabaddi League season by season and writes the site's schedule guides, team histories, statistics explainers and Season 13 updates." },
    create: {
      slug: "vikas-sharma", name: "Vikas Sharma",
      bio: "Vikas Sharma writes for PKL Schedule. He follows the Pro Kabaddi League season by season and writes the site's schedule guides, team histories, statistics explainers and Season 13 updates.",
      interests: "Pro Kabaddi League scheduling and results, team and squad building, raiding and defensive statistics, kabaddi rules for new fans",
    },
  });
  const categories = read<any[]>("content/categories.json");
  const catId: Record<string, number> = {};
  for (const c of categories) {
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: { name: c.name, description: c.description }, create: c });
    catId[c.slug] = row.id;
    count("categories");
  }
  const artDir = path.join(root, "content/articles");
  for (const f of fs.readdirSync(artDir).filter((x) => x.endsWith(".md"))) {
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(artDir, f), "utf8"));
    const slug = f.replace(/\.md$/, "");
    for (const req of ["title", "seoTitle", "metaDescription", "excerpt", "category", "section", "publishedAt"])
      if (!data[req]) log.errors.push(`Article ${slug} missing ${req}`);
    if (!catId[data.category]) { log.errors.push(`Article ${slug} has unknown category ${data.category}`); continue; }
    const payload = {
      section: data.section as ArticleSection, title: data.title, seoTitle: data.seoTitle, metaDescription: data.metaDescription,
      excerpt: data.excerpt, body, heroAlt: data.heroAlt ?? data.title, heroVariant: data.heroVariant ?? "court",
      categoryId: catId[data.category], authorId: author.id, status: DataStatus.PUBLISHED,
      publishedAt: new Date(data.publishedAt), faq: data.faq ?? undefined, sources: data.sources ?? undefined,
    };
    const exists = await prisma.article.findUnique({ where: { slug } });
    let id: number;
    if (!exists) id = (await prisma.article.create({ data: { slug, ...payload } })).id;
    else { id = exists.id; if (FORCE) await prisma.article.update({ where: { slug }, data: payload }); }
    if (Array.isArray(data.teams)) {
      for (const t of data.teams) {
        if (!teamId[t]) { log.warnings.push(`Article ${slug} references unknown team ${t}`); continue; }
        await prisma.articleTeam.upsert({ where: { articleId_teamId: { articleId: id, teamId: teamId[t] } }, update: {}, create: { articleId: id, teamId: teamId[t] } });
      }
    }
    count("articles");
  }
  const pageDir = path.join(root, "content/pages");
  for (const f of fs.readdirSync(pageDir).filter((x) => x.endsWith(".md"))) {
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(pageDir, f), "utf8"));
    const slug = f.replace(/\.md$/, "").replace("--", "/");
    for (const req of ["title", "seoTitle", "metaDescription"]) if (!data[req]) log.errors.push(`Page ${slug} missing ${req}`);
    const payload = { title: data.title, seoTitle: data.seoTitle, metaDescription: data.metaDescription, body, faq: data.faq ?? undefined };
    await prisma.page.upsert({ where: { slug }, update: FORCE ? payload : {}, create: { slug, ...payload } });
    count("pages");
  }

  // ---------- admin ----------
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD !== "change-me") {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    await prisma.adminUser.upsert({ where: { email }, update: {}, create: { email, passwordHash: hash, role: "ADMIN" } });
    count("adminUsers");
  } else log.warnings.push("ADMIN_EMAIL/ADMIN_PASSWORD not set: no admin account created");

  fs.mkdirSync(path.join(root, "reports"), { recursive: true });
  fs.writeFileSync(path.join(root, "reports/data-import-log.json"), JSON.stringify({ ranAt: new Date().toISOString(), verifiedOn: VERIFIED_ON, ...log }, null, 2));
  console.log("Import complete", log.imported);
  if (log.warnings.length) console.warn("Warnings:", log.warnings);
  if (log.errors.length) { console.error("Errors:", log.errors); process.exitCode = 1; }
}

main().finally(() => prisma.$disconnect());
