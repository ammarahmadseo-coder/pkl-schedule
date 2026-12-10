/** Friendly labels and units for official stat categories. */
export const STAT: Record<string, { label: string; unit: string; desc: string }> = {
  "player-raid-points": { label: "Most raid points", unit: "raid pts", desc: "Points scored while raiding, including bonus points." },
  "player-tackle-points": { label: "Most tackle points", unit: "tackle pts", desc: "Points earned by defenders for successful tackles." },
  "player-total-points": { label: "Most total points", unit: "points", desc: "Raid points plus tackle points." },
  "top-allrounder": { label: "Top all-rounders", unit: "points", desc: "Total points scored by players registered as all-rounders." },
  "super-10s": { label: "Most Super 10s", unit: "Super 10s", desc: "Matches in which a raider scored 10 or more raid points." },
  "high-5s": { label: "Most High 5s", unit: "High 5s", desc: "Matches in which a defender scored 5 or more tackle points." },
  "player-super-raids": { label: "Most Super Raids", unit: "Super Raids", desc: "Single raids worth three or more points." },
  "player-super-tackles": { label: "Most Super Tackles", unit: "Super Tackles", desc: "Tackles made with three or fewer defenders on court, worth 2 points." },
  "player-successful-raids": { label: "Most successful raids", unit: "raids", desc: "Raids that earned at least one point." },
  "player-successful-tackles": { label: "Most successful tackles", unit: "tackles", desc: "Tackles that stopped the raider." },
  "player-dod-raid-points": { label: "Most do-or-die raid points", unit: "pts", desc: "Raid points scored on do-or-die raids." },
  "player-avg-raid-points": { label: "Best raid points per match", unit: "per match", desc: "Average raid points per match played." },
  "player-avg-tackle-points": { label: "Best tackle points per match", unit: "per match", desc: "Average tackle points per match played." },
  "player-successful-raid-percent": { label: "Best raid success rate", unit: "%", desc: "Share of raids that earned a point." },
  "player-successful-tackle-percent": { label: "Best tackle success rate", unit: "%", desc: "Share of tackle attempts that succeeded." },
  "player-successful-raids-per-match": { label: "Successful raids per match", unit: "per match", desc: "" },
  "player-successful-tackles-per-match": { label: "Successful tackles per match", unit: "per match", desc: "" },
  "top-raider": { label: "Top raiders", unit: "raid pts", desc: "" },
  "top-defender": { label: "Top defenders", unit: "tackle pts", desc: "" },
};

export const TEAM_STAT: Record<string, string> = {
  "team-total-points": "Points scored", "team-total-points-conceded": "Points conceded", "team-avg-points-scored": "Avg points / match",
  "team-raid-points": "Raid points", "team-tackle-points": "Tackle points", "team-raid": "Raids attempted", "team-successful-raids": "Successful raids",
  "team-successful-raid-percent": "Raid success %", "team-successful-tackles": "Successful tackles", "team-successful-tackle-percent": "Tackle success %",
  "team-all-outs-inflicted": "All-outs inflicted", "team-all-outs-conceded": "All-outs conceded", "team-super-raid": "Super Raids",
  "team-super-tackles": "Super Tackles", "team-dod-raid-points": "Do-or-die raid points",
};

/** Leaderboard pages offered at /stats/{slug}/ (Season 12). */
export const STAT_PAGES = [
  "player-raid-points", "player-tackle-points", "player-total-points", "super-10s", "high-5s", "player-super-raids",
  "player-super-tackles", "player-successful-raids", "player-successful-tackles", "player-dod-raid-points",
  "player-avg-raid-points", "player-avg-tackle-points", "player-successful-raid-percent", "player-successful-tackle-percent", "top-allrounder",
] as const;

/** Competition ranking (1, 2, 2, 4) for tied values. */
export function rankTies<T extends { value: number }>(rows: T[]): (T & { pos: number })[] {
  return rows.map((r, i) => ({ ...r, pos: rows.findIndex((x) => x.value === r.value) + 1 || i + 1 }));
}

export const fmtVal = (v: number) => (Number.isInteger(v) ? v.toLocaleString("en-IN") : v.toFixed(2));

export const RECORDS = {
  "most-raid-points": { cat: "player-raid-points", title: "Most Raid Points in PKL History", short: "Most raid points" },
  "most-tackle-points": { cat: "player-tackle-points", title: "Most Tackle Points in PKL History", short: "Most tackle points" },
  "most-super-10s": { cat: "super-10s", title: "Most Super 10s in PKL History", short: "Most Super 10s" },
  "most-high-5s": { cat: "high-5s", title: "Most High 5s in PKL History", short: "Most High 5s" },
  "most-super-raids": { cat: "player-super-raids", title: "Most Super Raids in PKL History", short: "Most Super Raids" },
  "most-super-tackles": { cat: "player-super-tackles", title: "Most Super Tackles in PKL History", short: "Most Super Tackles" },
} as const;
