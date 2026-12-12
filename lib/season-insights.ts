// Facts computed from stored match results. Nothing here is estimated: every
// number is derived from the Match and Standing rows for the season.

type TeamLite = { id: number; name: string; slug: string; shortName?: string | null };
type MatchLite = {
  stage: string; name: string; startsAt: Date;
  homeTeamId: number; awayTeamId: number; homeTeam: TeamLite; awayTeam: TeamLite;
  homeScore: number | null; awayScore: number | null; winnerId: number | null; tieBreaker: string | null;
};
type RowLite = { position: number; points: number; won: number; lost: number; team: TeamLite };

export type TeamInsight = {
  team: TeamLite; position: number; points: number;
  form: ("W" | "L")[]; // last five league matches, oldest first
  longestWin: number; longestLoss: number;
  close: { won: number; lost: number }; // league matches decided by 5 points or fewer, or by tie-breaker
  tieBreak: { won: number; lost: number };
  bigWin?: { opp: TeamLite; for: number; against: number };
  halfway: { position: number; points: number };
  finish: string; // playoff outcome in words
};

const played = (m: MatchLite) => m.homeScore != null && m.awayScore != null && m.winnerId != null;

function rank(points: Map<number, { pts: number; sd: number }>) {
  return [...points.entries()].sort((a, b) => b[1].pts - a[1].pts || b[1].sd - a[1].sd).map(([id]) => id);
}

export function teamInsights(rows: RowLite[], matches: MatchLite[]): TeamInsight[] {
  const league = matches.filter((m) => m.stage === "League" && played(m));
  const playoffs = matches.filter((m) => m.stage !== "League" && played(m));

  // Table at the halfway mark: after the first half of league matches by date.
  const half = league.slice(0, Math.floor(league.length / 2));
  const tally = new Map(rows.map((r) => [r.team.id, { pts: 0, sd: 0 }]));
  for (const m of half) {
    const h = tally.get(m.homeTeamId)!, a = tally.get(m.awayTeamId)!;
    h.sd += m.homeScore! - m.awayScore!; a.sd += m.awayScore! - m.homeScore!;
    (m.winnerId === m.homeTeamId ? h : a).pts += 2;
  }
  const halfOrder = rank(tally);

  return rows.map((r) => {
    const id = r.team.id;
    const mine = league.filter((m) => m.homeTeamId === id || m.awayTeamId === id);
    const res = mine.map((m) => (m.winnerId === id ? "W" : "L") as "W" | "L");
    let lw = 0, ll = 0, cw = 0, cl = 0;
    for (const x of res) {
      cw = x === "W" ? cw + 1 : 0; cl = x === "L" ? cl + 1 : 0;
      lw = Math.max(lw, cw); ll = Math.max(ll, cl);
    }
    const close = { won: 0, lost: 0 }, tieBreak = { won: 0, lost: 0 };
    let bigWin: TeamInsight["bigWin"];
    for (const m of mine) {
      const home = m.homeTeamId === id;
      const f = home ? m.homeScore! : m.awayScore!, a = home ? m.awayScore! : m.homeScore!;
      const won = m.winnerId === id;
      if (m.tieBreaker) won ? tieBreak.won++ : tieBreak.lost++;
      if (m.tieBreaker || Math.abs(f - a) <= 5) won ? close.won++ : close.lost++;
      if (won && (!bigWin || f - a > bigWin.for - bigWin.against)) bigWin = { opp: home ? m.awayTeam : m.homeTeam, for: f, against: a };
    }
    const po = playoffs.filter((m) => m.homeTeamId === id || m.awayTeamId === id);
    const last = po.at(-1);
    let finish = "Did not qualify for the playoffs";
    if (last) {
      if (last.stage === "Final") finish = last.winnerId === id ? "Champions" : "Runners-up";
      else if (last.winnerId === id) finish = `Won ${last.name}`;
      else finish = `Lost in ${last.name}`;
    }
    const hp = halfOrder.indexOf(id) + 1;
    return {
      team: r.team, position: r.position, points: r.points, form: res.slice(-5), longestWin: lw, longestLoss: ll,
      close, tieBreak, bigWin, halfway: { position: hp, points: tally.get(id)!.pts }, finish,
    };
  });
}
