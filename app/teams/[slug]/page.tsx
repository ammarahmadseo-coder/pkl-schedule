import Link from "next/link";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { notFound } from "next/navigation";
import { CalendarClock, Crown, Shield, Target, Trophy, Users } from "lucide-react";
import {
  getArticles, getHeadToHead, getSeasons, getSquad, getStaff, getStandings, getTeam, getTeamAllTime, getTeamMatches,
  getTeamSeasons, getTeamStatLines, getTeams,
} from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { TeamMark, TeamLink } from "@/components/TeamMark";
import { Prose } from "@/components/Prose";
import { Tabs } from "@/components/Tabs";
import { MatchCard } from "@/components/MatchCard";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SourceNote } from "@/components/SourceNote";
import { InfoBadge } from "@/components/InfoBadge";
import { ArticleCard } from "@/components/ArticleCard";
import { WinPctChart } from "@/components/LazyCharts";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { abs, fmtDate, plural, signed } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getTeams()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTeam(slug);
  if (!t) return {};
  return pageMeta({
    title: `${t.name}: Squad, Results, History & Stats`,
    description: `${t.name} team guide: ${plural(t.titles, "PKL title")}, Season 12 squad and results, coach and captain, season-by-season record and head-to-head data. Season 13 status included.`,
    path: `/teams/${slug}/`,
  });
}

const GROUP_LABEL = { RAIDER: "Raider", DEFENDER: "Defender", ALL_ROUNDER: "All-rounder" } as const;
const ord = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const team = await getTeam(slug);
  if (!team) notFound();
  const [squad, staff, matches, standings, seasonsAll, teamSeasons, allTime, statLines, related, h2hAll] = await Promise.all([
    getSquad(team.id, 12), getStaff(team.id, 12), getTeamMatches(team.id, 12), getStandings(12), getSeasons(), getTeamSeasons(team.id),
    getTeamAllTime(), getTeamStatLines(12, team.id), getArticles({ teamSlug: slug, take: 6 }), getHeadToHead(team.id),
  ]);
  const st = standings.find((s) => s.teamId === team.id)!;
  const s12 = teamSeasons.find((x) => x.seasonId === 12);
  const s11 = teamSeasons.find((x) => x.seasonId === 11);
  const s10 = teamSeasons.find((x) => x.seasonId === 10);
  const at = allTime.find((a) => a.teamSlug === slug)!;
  const titles = seasonsAll.filter((s) => s.championId === team.id);
  const lostFinals = seasonsAll.filter((s) => s.runnerUpId === team.id);
  const captain = squad.find((s) => s.isCaptain);
  const coach = staff.filter((s) => /coach/i.test(s.role));
  const stat = (c: string) => statLines.find((l) => l.category === c);

  // ----- Season 12 review (computed from official match data) -----
  const res = matches.map((m) => {
    const home = m.homeTeamId === team.id;
    const opp = home ? m.awayTeam : m.homeTeam;
    const us = (home ? m.homeScore : m.awayScore) ?? 0, them = (home ? m.awayScore : m.homeScore) ?? 0;
    return { m, opp, us, them, won: m.winnerId === team.id, diff: us - them };
  });
  const league = res.filter((r) => r.m.stage === "League");
  const playoffs = res.filter((r) => r.m.stage !== "League");
  const bestWin = [...league].filter((r) => r.won).sort((a, b) => b.diff - a.diff)[0];
  const worstLoss = [...league].filter((r) => !r.won).sort((a, b) => a.diff - b.diff)[0];
  const tieBreaks = league.filter((r) => r.m.tieBreaker);
  const tbWon = tieBreaks.filter((r) => r.won).length;
  let streak = 0, best = 0;
  for (const r of league) { streak = r.won ? streak + 1 : 0; best = Math.max(best, streak); }
  const firstHalf = league.slice(0, 9).filter((r) => r.won).length, secondHalf = league.slice(9).filter((r) => r.won).length;

  // ----- Season 12 head-to-head by opponent -----
  const h2h = new Map<string, { opp: (typeof res)[0]["opp"]; w: number; l: number; pf: number; pa: number }>();
  for (const r of res) {
    const e = h2h.get(r.opp.slug) ?? { opp: r.opp, w: 0, l: 0, pf: 0, pa: 0 };
    r.won ? e.w++ : e.l++; e.pf += r.us; e.pa += r.them; h2h.set(r.opp.slug, e);
  }
  const h2hRows = [...h2h.values()].sort((a, b) => a.opp.name.localeCompare(b.opp.name));
  void h2hAll;

  const finalFinish = playoffs.length
    ? playoffs.at(-1)!.m.stage === "Final" ? (playoffs.at(-1)!.won ? "Champions" : "Runners-up") : `Eliminated in ${playoffs.at(-1)!.m.name}`
    : "Did not qualify for the playoffs";

  const winData = teamSeasons.map((x) => ({ season: `S${x.seasonId}`, winPct: Math.round((x.wins / x.matches) * 1000) / 10, wins: x.wins, matches: x.matches }));
  const bestSeason = [...teamSeasons].sort((a, b) => b.wins / b.matches - a.wins / a.matches)[0];

  const faq = [
    { q: `How many PKL titles have ${team.name} won?`, a: titles.length ? `${team.name} have won ${plural(titles.length, "title")}: ${titles.map((t) => `Season ${t.id} (${t.year}, beat ${t.runnerUp?.name} ${t.finalScore})`).join("; ")}.` : `${team.name} have not won a PKL title yet.${lostFinals.length ? ` They have reached ${plural(lostFinals.length, "final")} (${lostFinals.map((s) => `Season ${s.id}`).join(", ")}).` : ""}` },
    { q: `Where did ${team.name} finish in Season 12?`, a: `${team.name} finished ${ord(st.position)} in the Season 12 league table with ${st.won} wins, ${st.lost} losses, ${st.points} points and a score difference of ${signed(st.scoreDiff)}. Final outcome: ${finalFinish.toLowerCase()}.` },
    { q: `Who was the ${team.name} captain in Season 12?`, a: captain ? `${captain.player.name} was listed as captain in the official Season 12 squad.` : `The official Season 12 squad data does not list a captain for ${team.name}.` },
    { q: `Who coached ${team.name} in Season 12?`, a: coach.length ? `The official Season 12 squad data lists ${coach.map((c) => `${c.name} (${c.role})`).join(" and ")}.` : `The official Season 12 squad data does not list a coach for ${team.name}, so we do not name one here.` },
    { q: `Who was ${team.name}'s top raider in Season 12?`, a: s12?.topRaider ? `${s12.topRaider} led ${team.name} with ${s12.topRaiderPoints} raid points across all Season 12 matches, according to the official team record.` : "Not available." },
    { q: `Who was ${team.name}'s best defender in Season 12?`, a: s12?.topDefender ? `${s12.topDefender} recorded ${s12.topDefenderPoints} tackle points, the most in the team.` : "Not available." },
    { q: `What is ${team.name}'s home venue?`, a: `The official team profile lists ${team.homeVenue} as the home venue. Season 13 venues have not been announced.` },
    { q: `Has the ${team.name} Season 13 squad been announced?`, a: `No. Season 13 squads depend on official retentions and the player auction, and neither has been announced. We will publish the squad only after it is confirmed.` },
  ];

  const crumbs = [{ name: "Home", path: "/" }, { name: "Teams", path: "/teams/" }, { name: team.name, path: `/teams/${slug}/` }];
  const desc = `${team.name} squad, results, history and statistics.`;
  const sportsTeam = {
    "@type": "SportsTeam", "@id": `${abs(`/teams/${slug}/`)}#team`, name: team.name, url: abs(`/teams/${slug}/`), sport: "Kabaddi",
    memberOf: { "@type": "SportsOrganization", name: "Pro Kabaddi League" },
    location: { "@type": "Place", name: team.homeVenue, address: { "@type": "PostalAddress", addressLocality: team.city, addressRegion: team.state, addressCountry: "IN" } },
    ...(coach[0] ? { coach: { "@type": "Person", name: coach[0].name } } : {}),
  };

  const SquadTable = () => (
    <div className="card overflow-hidden">
      <div className="table-scroll">
        <table className="data-table min-w-[560px]">
          <caption className="sr-only">{team.name} official Season 12 squad</caption>
          <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Role</th><th scope="col">Position</th><th scope="col">Nationality</th></tr></thead>
          <tbody>
            {squad.map((s) => (
              <tr key={s.id}>
                <td className="text-slate-500">{s.jersey ?? "—"}</td>
                <td><Link href={`/players/${s.player.slug}/`} className="font-semibold hover:text-brand-700">{s.player.name}</Link>{s.isCaptain && <span className="ml-2 inline-flex items-center gap-1 rounded bg-brand-50 px-1.5 py-0.5 text-xs font-bold text-brand-700"><Crown className="h-3 w-3" />Captain</span>}</td>
                <td>{GROUP_LABEL[s.group]}</td>
                <td className="text-slate-600">{s.position}</td>
                <td className="text-slate-600">{s.player.nationality ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-100 px-4 py-3 text-[13px] text-slate-600">{squad.length} players in the official Season 12 squad. Contract status for Season 13 is not public; players appear here only for the season they are officially listed.</p>
    </div>
  );
  const KeyPlayers = ({ r, season }: { r: typeof s11; season: number }) => r ? (
    <div className="card p-5">
      <p className="text-sm text-slate-600">Full Season {season} squad lists have not been imported yet. These are the team&apos;s official Season {season} leaders.</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        <li className="rounded-xl bg-slate-50 p-3"><p className="text-[13px] text-slate-600">Top raider</p><p className="font-bold">{r.topRaider}</p><p className="text-xs">{r.topRaiderPoints} raid points</p></li>
        <li className="rounded-xl bg-slate-50 p-3"><p className="text-[13px] text-slate-600">Top defender</p><p className="font-bold">{r.topDefender}</p><p className="text-xs">{r.topDefenderPoints} tackle points</p></li>
        <li className="rounded-xl bg-slate-50 p-3"><p className="text-[13px] text-slate-600">Top all-rounder</p><p className="font-bold">{r.topAllRounder ?? "—"}</p><p className="text-xs">{r.topAllRounderPoints ?? "—"} points</p></li>
      </ul>
      <p className="mt-3 text-sm">Record: {r.wins} wins, {r.losses} losses, {r.draws} ties in {r.matches} matches (score difference {signed(r.scoreDiff)}).</p>
    </div>
  ) : <p className="text-sm text-slate-600">{team.name} did not play in Season {season}.</p>;

  return (
    <>
      <PageHeader title={`${team.name}: Squad, Results, History & Stats`} crumbs={crumbs} eyebrow={`${team.city}, ${team.state}`}
        intro={team.summary}>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <TeamMark team={team} size={72} priority />
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-white/10 px-3 py-1"><Trophy className="mr-1 inline h-4 w-4" />{plural(team.titles, "title")}</span>
            <span className="rounded-full bg-white/10 px-3 py-1">Season 12: {ord(st.position)} in league</span>
            <span className="rounded-full bg-white/10 px-3 py-1">Debut: Season {team.debutSeason}</span>
          </div>
        </div>
      </PageHeader>

      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          {/* A + B */}
          <section aria-labelledby="overview">
            <h2 id="overview" className="section-title">{team.name} team overview</h2>
            <p className="lead mt-2">{team.name} represent {team.city} in the Pro Kabaddi League. The franchise made its debut in Season {team.debutSeason} ({seasonsAll.find((s) => s.id === team.debutSeason)?.year}) and has {titles.length ? `won ${plural(titles.length, "championship")}` : "not yet won a championship"}{lostFinals.length ? ` and finished runner-up ${plural(lostFinals.length, "time")}` : ""}.</p>
            <div className="card mt-6 overflow-hidden">
              <table className="data-table">
                <caption className="sr-only">{team.name} key facts</caption>
                <tbody>
                  {[
                    ["Team", <TeamName key="t" name={team.name} slug={team.slug} link={false} />], ["Home city", `${team.city}, ${team.state}`], ["Home venue (official profile)", team.homeVenue],
                    ["Owner (official profile)", team.owner], ["League debut", `Season ${team.debutSeason}`],
                    ["Titles", titles.length ? `${titles.length} (Season ${titles.map((t) => t.id).join(", Season ")})` : "0"],
                    ["Previous season", "Season 12 (2025)"], ["Previous league position", `${ord(st.position)} of 12`], ["Previous season wins (league)", String(st.won)],
                    ["Previous season losses (league)", String(st.lost)], ["Previous season points", String(st.points)], ["Season 12 outcome", finalFinish],
                  ].map(([k, v]) => <tr key={String(k)}><th scope="row" className="w-1/2 !normal-case !tracking-normal !text-sm !font-medium !text-slate-800">{k}</th><td className="font-semibold">{v}</td></tr>)}
                  <tr><th scope="row" className="!normal-case !tracking-normal !text-sm !font-medium !text-slate-800">Season 13 status</th><td className="font-semibold">Awaiting official confirmation <InfoBadge label="CONFIRMED" /></td></tr>
                </tbody>
              </table>
            </div>
            <SourceNote sources={[{ name: team.source.name, url: team.source.url }, { name: "PKL official standings", url: "https://www.prokabaddi.com/standings" }]} />
          </section>

          {/* C */}
          <section aria-labelledby="history" className="mt-12">
            <h2 id="history" className="section-title">{team.name} history</h2>
            <div className="mt-2"><Prose md={team.history} shiftHeadings={1} /></div>
          </section>

          {/* D */}
          <section aria-labelledby="squad" className="mt-12">
            <h2 id="squad" className="section-title">{team.name} squad</h2>
            <p className="mt-2 text-slate-600">Season tabs keep each season&apos;s players separate. The Season 13 squad has not been announced.</p>
            <div className="mt-5">
              <Tabs labels={["Season 12 squad", "Season 13", "Season 11", "Season 10"]}>
                {[
                  <SquadTable key="12" />,
                  <div key="13" className="card border-dashed p-6"><p className="font-bold">Season 13 squad: awaiting official confirmation</p><p className="mt-2 text-sm text-slate-600">Squads depend on official retentions, New Young Player signings and the player auction. We will list players here only after the franchise or the league confirms them.</p></div>,
                  <KeyPlayers key="11" r={s11} season={11} />,
                  <KeyPlayers key="10" r={s10} season={10} />,
                ]}
              </Tabs>
            </div>
          </section>

          {/* E */}
          <section aria-labelledby="staff" className="mt-12">
            <h2 id="staff" className="section-title">Captain and coaching staff (Season 12)</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="card p-4"><p className="text-xs uppercase text-slate-500">Captain</p><p className="mt-1 text-lg font-bold">{captain ? <Link className="hover:text-brand-700" href={`/players/${captain.player.slug}/`}>{captain.player.name}</Link> : "Not listed"}</p></div>
              {staff.length ? staff.map((s) => (
                <div key={s.id} className="card p-4"><p className="text-xs uppercase text-slate-500">{s.role}</p><p className="mt-1 text-lg font-bold">{s.name}</p></div>
              )) : <div className="card p-4"><p className="text-xs uppercase text-slate-500">Coaching staff</p><p className="mt-1 text-sm text-slate-600">The official Season 12 squad data does not list staff for this team. We do not name coaches without a source.</p></div>}
            </div>
          </section>

          {/* F */}
          <section aria-labelledby="stats" className="mt-12">
            <h2 id="stats" className="section-title">{team.name} statistics</h2>
            <h3 className="mt-6 text-lg font-extrabold">Season 12 team numbers</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Matches played", s12?.matches], ["Wins", s12?.wins], ["Losses", s12?.losses], ["Total points", stat("team-total-points")?.value],
                ["Raid points", stat("team-raid-points")?.value], ["Tackle points", stat("team-tackle-points")?.value], ["Successful raids", stat("team-successful-raids")?.value],
                ["Successful tackles", stat("team-successful-tackles")?.value], ["All-outs inflicted", stat("team-all-outs-inflicted")?.value], ["All-outs conceded", stat("team-all-outs-conceded")?.value],
                ["Super Tackles", stat("team-super-tackles")?.value], ["League position", ord(st.position)],
              ].map(([k, v]) => (
                <div key={k as string} className="card p-3"><p className="text-[13px] text-slate-600">{k}</p><p className="font-display text-xl font-extrabold tabular">{v ?? "—"}</p></div>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-slate-600">Includes playoff matches, as published in the official team statistics.</p>

            <h3 className="mt-8 text-lg font-extrabold">Season-by-season record</h3>
            <div className="mt-3 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
              <div className="card overflow-hidden">
                <div className="table-scroll">
                  <table className="data-table min-w-[560px]">
                    <caption className="sr-only">{team.name} record by season</caption>
                    <thead><tr><th scope="col">Season</th><th scope="col" className="text-right">P</th><th scope="col" className="text-right">W</th><th scope="col" className="text-right">L</th><th scope="col" className="text-right">T</th><th scope="col" className="text-right">SD</th><th scope="col">Outcome</th></tr></thead>
                    <tbody>
                      {teamSeasons.map((x) => {
                        const sea = seasonsAll.find((s) => s.id === x.seasonId)!;
                        const out = sea.championId === team.id ? "Champions" : sea.runnerUpId === team.id ? "Runners-up" : "";
                        return (
                          <tr key={x.id}>
                            <td><Link href={`/seasons/season-${x.seasonId}/`} className="font-semibold hover:text-brand-700">S{x.seasonId}</Link> <span className="text-[13px] text-slate-600">{sea.year}</span></td>
                            <td className="text-right">{x.matches}</td><td className="text-right">{x.wins}</td><td className="text-right">{x.losses}</td><td className="text-right">{x.draws}</td>
                            <td className={`text-right ${x.scoreDiff >= 0 ? "text-emerald-700" : "text-rose-700"}`}>{signed(x.scoreDiff)}</td>
                            <td>{out && <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${out === "Champions" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{out}</span>}</td>
                          </tr>
                        );
                      })}
                      <tr className="bg-slate-50 font-bold"><td>All-time</td><td className="text-right">{at.matches}</td><td className="text-right">{at.wins}</td><td className="text-right">{at.losses}</td><td className="text-right">{at.draws}</td><td className="text-right">{signed(at.scoreDiff)}</td><td>{plural(titles.length, "title")}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <WinPctChart data={winData} title={`${team.name} win rate by season`} />
            </div>
            <p className="mt-3 text-sm text-slate-600">Best season by win rate: Season {bestSeason.seasonId} ({bestSeason.wins} wins from {bestSeason.matches} matches). All-time leading raider for the club: {at.topRaider} ({at.topRaiderPoints} raid points). All-time leading defender: {at.topDefender} ({at.topDefenderPoints} tackle points).</p>
          </section>

          {/* G */}
          <section aria-labelledby="review" className="mt-12">
            <h2 id="review" className="section-title">Season 12 review</h2>
            <div className="prose prose-slate mt-3 max-w-none">
              <p>
                {team.name} finished the Season 12 league stage {ord(st.position)} with {st.won} wins and {st.lost} defeats ({st.points} points, score difference {signed(st.scoreDiff)}).
                They won {firstHalf} of their first nine league matches and {secondHalf} of the last nine, and their longest winning run was {plural(best, "match", "matches")}.
              </p>
              {bestWin && <p><strong>Best performance:</strong> a {bestWin.us}–{bestWin.them} win over {bestWin.opp.name} in {bestWin.m.name} on {fmtDate(bestWin.m.startsAt)} at {bestWin.m.venue?.name}.</p>}
              {worstLoss && <p><strong>Toughest night:</strong> a {worstLoss.us}–{worstLoss.them} defeat to {worstLoss.opp.name} in {worstLoss.m.name} on {fmtDate(worstLoss.m.startsAt)}.</p>}
              {tieBreaks.length > 0 && <p><strong>Tie-breakers:</strong> {plural(tieBreaks.length, "league match", "league matches")} finished level and went to a tie-breaker; {team.name} won {tbWon} of them.</p>}
              <p><strong>Key players:</strong> {s12?.topRaider} led the raiding with {s12?.topRaiderPoints} raid points and {s12?.topDefender} led the defence with {s12?.topDefenderPoints} tackle points{s12?.topAllRounder ? `, while ${s12.topAllRounder} was the leading all-rounder (${s12.topAllRounderPoints} points)` : ""}.</p>
              <p><strong>Playoffs:</strong> {playoffs.length ? playoffs.map((r) => `${r.m.name}: ${r.won ? "beat" : "lost to"} ${r.opp.name} ${r.us}–${r.them}${r.m.tieBreaker ? ` (decided by ${r.m.tieBreaker.toLowerCase()})` : ""}`).join("; ") + "." : "did not qualify (only the top eight reached the playoffs)."} Final outcome: <strong>{finalFinish}</strong>.</p>
            </div>
            <p className="mt-3 text-[13px] text-slate-600">Player totals in this section come from the official team profile. The league&apos;s statistics table sometimes differs by a few points; leaderboards on this site use the statistics table.</p>
          </section>

          {/* H */}
          <section aria-labelledby="results" className="mt-12">
            <h2 id="results" className="section-title">{team.name} schedule and results</h2>
            <Tabs labels={["Season 12 results", "Season 13 fixtures"]}>
              {[
                <div key="12" className="grid gap-3 md:grid-cols-2">{matches.map((m) => <MatchCard key={m.id} m={m} perspective={team.id} />)}</div>,
                <div key="13" className="card flex items-start gap-3 border-dashed p-6"><CalendarClock className="h-6 w-6 shrink-0 text-slate-500" /><div><p className="font-bold">No Season 13 fixtures yet</p><p className="mt-1 text-sm text-slate-600">The league has not released the Season 13 schedule. {team.name}&apos;s fixtures will appear here once they are official.</p></div></div>,
              ]}
            </Tabs>
          </section>

          {/* I */}
          <section aria-labelledby="h2h" className="mt-12">
            <h2 id="h2h" className="section-title">Head-to-head and rivalries (Season 12)</h2>
            <p className="mt-2 text-sm text-slate-600">Match-by-match results are imported for Season 12. Earlier head-to-head records will be added as older fixtures are verified.</p>
            <div className="card mt-4 overflow-hidden">
              <div className="table-scroll">
                <table className="data-table min-w-[480px]">
                  <caption className="sr-only">{team.name} Season 12 head-to-head record by opponent</caption>
                  <thead><tr><th scope="col">Opponent</th><th scope="col" className="text-right">Played</th><th scope="col" className="text-right">Won</th><th scope="col" className="text-right">Lost</th><th scope="col" className="text-right">Points for–against</th></tr></thead>
                  <tbody>
                    {h2hRows.map((r) => (
                      <tr key={r.opp.slug}>
                        <td><TeamLink team={r.opp} /></td>
                        <td className="text-right">{r.w + r.l}</td><td className="text-right">{r.w}</td><td className="text-right">{r.l}</td>
                        <td className="text-right">{r.pf}–{r.pa}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <SourceNote sources={[{ name: "PKL official schedule, fixtures and results", url: "https://www.prokabaddi.com/schedule-fixtures-results" }]} />
          </section>

          {/* J */}
          <section aria-labelledby="faq" className="mt-12">
            <h2 id="faq" className="section-title">{team.name} FAQ</h2>
            <div className="mt-4"><Faq items={faq} /></div>
          </section>

          {/* K */}
          <section aria-labelledby="related" className="mt-12">
            <h2 id="related" className="section-title">Related articles</h2>
            {related.length ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2">{related.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
            ) : (
              <p className="mt-2 text-sm text-slate-600">No articles about {team.name} yet. Browse the <Link className="link" href="/news/">newsroom</Link>.</p>
            )}
          </section>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="On this page" className="card p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">On this page</p>
            <ul className="mt-2 space-y-1.5">
              {[["overview", "Overview"], ["history", "History"], ["squad", "Squad"], ["staff", "Captain & coach"], ["stats", "Statistics"], ["review", "Season 12 review"], ["results", "Results"], ["h2h", "Head-to-head"], ["faq", "FAQ"]].map(([id, l]) => (
                <li key={id}><a href={`#${id}`} className="hover:text-brand-700">{l}</a></li>
              ))}
            </ul>
          </nav>
          <div className="card p-4 text-sm">
            <p className="flex items-center gap-2 font-bold"><Users className="h-4 w-4 text-brand-600" />Other teams</p>
            <ul className="mt-2 space-y-1.5">
              {standings.filter((s) => s.teamId !== team.id).map((s) => <li key={s.id}><TeamName name={s.team.name} slug={s.team.slug} size={20} /></li>)}
            </ul>
          </div>
          <div className="card p-4 text-sm">
            <p className="flex items-center gap-2 font-bold"><Target className="h-4 w-4 text-brand-600" />Explore</p>
            <ul className="mt-2 space-y-1.5">
              <li><Link className="hover:text-brand-700" href="/points-table/">Season 12 points table</Link></li>
              <li><Link className="hover:text-brand-700" href="/stats/">Statistics hub</Link></li>
              <li><Link className="hover:text-brand-700" href="/seasons/season-13/">Season 13 tracker</Link></li>
              <li className="flex items-center gap-1"><Shield className="h-3.5 w-3.5" /><Link className="hover:text-brand-700" href="/records/">PKL records</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/teams/${slug}/`, title: `${team.name} team guide`, description: desc, dateModified: team.updatedAt.toISOString() }), sportsTeam, faqLd(faq))} />
    </>
  );
}
