import { getAllLeaders, getAllTeamSeasons, getStandings } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { Compare } from "@/components/Compare";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { STAT, TEAM_STAT } from "@/lib/stats";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Team and Player Comparison Tool (Season 12 Stats)",
  description: "Compare any two Pro Kabaddi teams or players side by side using official Season 12 statistics, plus team win rates season by season from Season 1 to Season 12.",
  path: "/stats/compare/",
});

const PCATS = ["player-total-points", "player-raid-points", "player-tackle-points", "super-10s", "high-5s", "player-super-raids", "player-super-tackles", "player-successful-raids", "player-successful-tackles", "player-avg-raid-points", "player-avg-tackle-points", "player-successful-raid-percent", "player-successful-tackle-percent"];

export default async function ComparePage() {
  const [all, standings, ts] = await Promise.all([getAllLeaders(12), getStandings(12), getAllTeamSeasons()]);
  const teams = standings.map((s) => ({
    slug: s.team.slug, name: s.team.name, color: s.team.primaryColor,
    stats: Object.fromEntries(all.filter((l) => l.kind === "TEAM" && l.teamId === s.teamId).map((l) => [l.category, l.value])),
    seasons: Object.fromEntries(ts.filter((x) => x.teamId === s.teamId && x.seasonId > 0).map((x) => [x.seasonId, { w: x.wins, p: x.matches }])),
  }));
  const pm = new Map<string, { slug: string; name: string; team: string; stats: Record<string, number> }>();
  for (const l of all) {
    if (l.kind !== "PLAYER" || !l.player || !PCATS.includes(l.category)) continue;
    const e = pm.get(l.player.slug) ?? { slug: l.player.slug, name: l.player.name, team: l.team?.shortName ?? "", stats: {} };
    e.stats[l.category] = l.value; pm.set(l.player.slug, e);
  }
  const players = [...pm.values()].sort((a, b) => (b.stats["player-total-points"] ?? 0) - (a.stats["player-total-points"] ?? 0) || a.name.localeCompare(b.name));
  const playerLabels = Object.fromEntries(PCATS.map((k) => [k, STAT[k].label.replace(/^(Most|Best) /, "").replace(/^./, (c) => c.toUpperCase())]));
  return (
    <>
      <PageHeader title="PKL Comparison Tool: Teams, Players and Seasons" eyebrow="Compare"
        crumbs={[{ name: "Home", path: "/" }, { name: "Stats", path: "/stats/" }, { name: "Compare", path: "/stats/compare/" }]}
        intro="Pick two teams or two players to compare their official Season 12 numbers, or compare team win rates across all twelve seasons." />
      <div className="container-x py-10">
        <Compare teams={teams} players={players} teamLabels={TEAM_STAT} playerLabels={playerLabels} seasonIds={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]} />
        <SourceNote sources={[{ name: "PKL official statistics", url: "https://www.prokabaddi.com/stats" }, { name: "PKL official team profiles", url: "https://www.prokabaddi.com/teams" }]} />
      </div>
      <JsonLd data={graph(webPageLd({ path: "/stats/compare/", title: "PKL comparison tool", description: "Compare PKL teams and players." }))} />
    </>
  );
}
