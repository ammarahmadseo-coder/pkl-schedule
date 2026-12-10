/**
 * Automated data validation against the database.
 * Run: npx tsx scripts/validate/data-checks.ts   (exit code 1 on any failure)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
type Result = { check: string; ok: boolean; detail: string };
const results: Result[] = [];
const check = (name: string, failures: string[], total: number) =>
  results.push({ check: name, ok: failures.length === 0, detail: failures.length ? failures.slice(0, 8).join("; ") : `${total} checked` });

async function main() {
  const standings = await prisma.standing.findMany({ include: { team: true } });
  const matches = await prisma.match.findMany();
  const league = matches.filter((m) => m.stage === "League" && m.status === "COMPLETED");

  check("Standings: played = won + lost + tied", standings.filter((s) => s.won + s.lost + s.tied !== s.played).map((s) => s.team.slug), standings.length);
  check("Standings: Season 12 points = 2 × wins + ties", standings.filter((s) => s.seasonId === 12 && s.points !== 2 * s.won + s.tied).map((s) => s.team.slug), standings.length);
  check("Standings: For − Against = score difference", standings.filter((s) => s.pointsScored != null && s.pointsConceded != null && s.pointsScored - s.pointsConceded !== s.scoreDiff).map((s) => s.team.slug), standings.length);
  const recompute = standings.map((s) => {
    const mine = league.filter((m) => m.seasonId === s.seasonId && (m.homeTeamId === s.teamId || m.awayTeamId === s.teamId));
    const won = mine.filter((m) => m.winnerId === s.teamId).length;
    const f = mine.reduce((a, m) => a + (m.homeTeamId === s.teamId ? m.homeScore! : m.awayScore!), 0);
    const g = mine.reduce((a, m) => a + (m.homeTeamId === s.teamId ? m.awayScore! : m.homeScore!), 0);
    return { s, n: mine.length, won, diff: f - g };
  });
  check("Standings match league scorecards (played, won, score difference)", recompute.filter((r) => r.n !== r.s.played || r.won !== r.s.won || r.diff !== r.s.scoreDiff).map((r) => `${r.s.team.slug}: ${r.n}/${r.won}/${r.diff} vs ${r.s.played}/${r.s.won}/${r.s.scoreDiff}`), recompute.length);
  const positions = new Map<string, number>();
  standings.forEach((s) => positions.set(`${s.seasonId}:${s.position}`, (positions.get(`${s.seasonId}:${s.position}`) ?? 0) + 1));
  check("Standings: unique positions per season", [...positions].filter(([, n]) => n > 1).map(([k]) => k), positions.size);

  check("Matches: winner is one of the two teams", matches.filter((m) => m.winnerId && m.winnerId !== m.homeTeamId && m.winnerId !== m.awayTeamId).map((m) => m.name), matches.length);
  check("Matches: higher score wins (ties decided by tie-breaker)", matches.filter((m) => m.status === "COMPLETED" && m.homeScore !== m.awayScore && m.winnerId !== (m.homeScore! > m.awayScore! ? m.homeTeamId : m.awayTeamId)).map((m) => m.name), matches.length);
  check("Matches: level scores have a recorded tie-breaker", matches.filter((m) => m.status === "COMPLETED" && m.homeScore === m.awayScore && m.winnerId && !m.tieBreaker).map((m) => m.name), matches.length);
  check("Matches: a team never plays itself", matches.filter((m) => m.homeTeamId === m.awayTeamId).map((m) => m.name), matches.length);
  const pairKey = (m: (typeof matches)[number]) => `${m.seasonId}:${m.startsAt.toISOString()}:${[m.homeTeamId, m.awayTeamId].sort().join("-")}`;
  const seen = new Map<string, number>();
  matches.forEach((m) => seen.set(pairKey(m), (seen.get(pairKey(m)) ?? 0) + 1));
  check("Matches: no duplicate fixtures", [...seen].filter(([, n]) => n > 1).map(([k]) => k), matches.length);

  const perfs = await prisma.matchPerformance.findMany({ include: { match: { include: { homeTeam: true, awayTeam: true } } } });
  check("Match performances: player's team took part in the match", perfs.filter((p) => p.teamSlug !== p.match.homeTeam.slug && p.teamSlug !== p.match.awayTeam.slug).map((p) => `${p.match.name}/${p.playerId}`), perfs.length);

  const players = await prisma.player.findMany({ select: { slug: true, name: true, officialId: true } });
  const ids = new Map<number, number>();
  players.forEach((p) => p.officialId && ids.set(p.officialId, (ids.get(p.officialId) ?? 0) + 1));
  check("Players: no duplicate official IDs", [...ids].filter(([, n]) => n > 1).map(([k]) => String(k)), players.length);

  const seasons = await prisma.season.findMany();
  const done = seasons.filter((s) => s.status === "COMPLETED");
  check("Seasons: every completed season has a champion and runner-up", done.filter((s) => !s.championId || !s.runnerUpId || s.championId === s.runnerUpId).map((s) => s.slug), done.length);
  const final = matches.find((m) => m.seasonId === 12 && m.stage === "Final");
  const s12 = seasons.find((s) => s.id === 12);
  check("Season 12: champion equals final winner", final && s12 && final.winnerId === s12.championId ? [] : ["mismatch"], 1);
  const s13 = await prisma.match.count({ where: { seasonId: 13, dataStatus: "VERIFIED" } });
  check("Season 13: no verified fixtures before an official announcement", s13 === 0 ? [] : [`${s13} verified Season 13 fixtures found: confirm the source`], 1);

  for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.check}  (${r.detail})`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  await prisma.$disconnect();
  process.exit(failed ? 1 : 0);
}
main();
