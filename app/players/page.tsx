import Link from "next/link";
import { getLeaders, getPlayers, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { PlayerDirectory, type DirPlayer } from "@/components/PlayerDirectory";
import { Leaderboard } from "@/components/Leaderboard";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Players: Season 12 Player Directory (All 12 Squads)",
  description: "Search every Pro Kabaddi League Season 12 player by name, team and role. Player profiles with Season 12 stats, match records and official squad details.",
  path: "/players/",
});

const ROLE = { RAIDER: "Raider", DEFENDER: "Defender", ALL_ROUNDER: "All-rounder" } as const;

export default async function PlayersPage() {
  const [players, teams, raiders, defenders] = await Promise.all([getPlayers(), getTeams(), getLeaders(12, "player-raid-points", 5), getLeaders(12, "player-tackle-points", 5)]);
  const rows: DirPlayer[] = players.flatMap((p) => {
    const e = p.squadEntries.find((s) => s.seasonId === 12);
    return e ? [{ slug: p.slug, name: p.name, team: e.team.name, teamSlug: e.team.slug, role: ROLE[e.group], position: e.position, nationality: p.nationality, captain: e.isCaptain }] : [];
  });
  const foreign = rows.filter((r) => r.nationality && r.nationality !== "India").length;
  return (
    <>
      <PageHeader title="PKL Players: Season 12 Player Directory" eyebrow="Players"
        crumbs={[{ name: "Home", path: "/" }, { name: "Players", path: "/players/" }]}
        intro={`All ${rows.length} players in the official Season 12 squads, including ${foreign} overseas players. Season 13 squads have not been announced.`} />
      <div className="container-x py-10">
        <h2 className="mb-4 text-2xl font-extrabold">Season 12 leaders</h2>
        <div className="mb-10 grid gap-4 md:grid-cols-2">
          <Leaderboard title="Season 12 top raiders" unit="raid pts" rows={raiders} href="/stats/player-raid-points/" />
          <Leaderboard title="Season 12 top defenders" unit="tackle pts" rows={defenders} href="/stats/player-tackle-points/" />
        </div>
        <h2 className="mb-4 text-2xl font-extrabold">Find a player</h2>
        <PlayerDirectory players={rows} teams={teams.map((t) => ({ slug: t.slug, name: t.name }))} />
        <SourceNote sources={[{ name: "PKL official team squads", url: "https://www.prokabaddi.com/teams" }]} />
        <p className="mt-6 text-sm text-slate-600">Looking for retired greats? See the <Link className="link" href="/records/">all-time records</Link>.</p>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/players/", title: "PKL players directory", description: "Season 12 player directory." }))} />
    </>
  );
}
