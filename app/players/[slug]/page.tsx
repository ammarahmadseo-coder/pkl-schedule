import Link from "next/link";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { notFound } from "next/navigation";
import { Crown } from "lucide-react";
import { prisma } from "@/lib/db";
import { getPlayer } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { TeamMark } from "@/components/TeamMark";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { abs, fmtDate, plural } from "@/lib/site";
import { STAT, fmtVal } from "@/lib/stats";

export const revalidate = 3600;
export async function generateStaticParams() {
  return (await prisma.player.findMany({ select: { slug: true } })).map((p) => ({ slug: p.slug }));
}

const ROLE = { RAIDER: "Raider", DEFENDER: "Defender", ALL_ROUNDER: "All-rounder" } as const;
const ORDER = ["player-total-points", "player-raid-points", "player-tackle-points", "super-10s", "high-5s", "player-super-raids", "player-super-tackles", "player-successful-raids", "player-successful-tackles", "player-avg-raid-points", "player-avg-tackle-points", "player-successful-raid-percent", "player-successful-tackle-percent", "player-dod-raid-points", "top-allrounder"];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPlayer((await params).slug);
  if (!p) return {};
  const e = p.squadEntries[0];
  const thin = !p.statLeaders.length && !p.performances.length && !p.allTime.length && !p.seasonStats.length;
  return pageMeta({
    title: [`${p.name}${e ? ` (${e.team.name})` : ""}: PKL Stats & Profile`, `${p.name}: PKL Stats & Profile`].find((t) => t.length <= 60) ?? `${p.name}: PKL Stats & Profile`,
    description: `${p.name}${e ? `, ${ROLE[e.group].toLowerCase()} (${e.position}) for ${e.team.name} in PKL Season ${e.seasonId}` : ""}. Official Season 12 stats, leaderboard ranks and top-scoring matches.`,
    path: `/players/${p.slug}/`, noindex: thin,
  });
}

export default async function PlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPlayer((await params).slug);
  if (!p) notFound();
  const e = p.squadEntries[0];
  const lines = [...p.statLeaders].filter((l) => l.seasonId === 12 && ORDER.includes(l.category)).sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  const uniq = lines.filter((l, i) => lines.findIndex((x) => x.category === l.category) === i);
  const perf = p.performances;
  const best = [...perf].sort((a, b) => b.points - a.points)[0];
  const total = uniq.find((l) => l.category === "player-total-points");
  const raid = uniq.find((l) => l.category === "player-raid-points");
  const tackle = uniq.find((l) => l.category === "player-tackle-points");

  const summary: string[] = [];
  if (e) summary.push(`${p.name} was listed in the official Season ${e.seasonId} squad of ${e.team.name} as ${e.group === "ALL_ROUNDER" ? "an" : "a"} ${ROLE[e.group].toLowerCase()}${e.position.toLowerCase() !== ROLE[e.group].toLowerCase() ? ` (${e.position})` : ""}${e.isCaptain ? " and was the team captain" : ""}.`);
  if (raid) summary.push(`He finished ${ordinal(raid.rank)} in the Season 12 raid points list with ${fmtVal(raid.value)} in ${raid.matches} matches.`);
  if (tackle) summary.push(`He finished ${ordinal(tackle.rank)} in tackle points with ${fmtVal(tackle.value)}.`);
  if (total && !raid && !tackle) summary.push(`He ranked ${ordinal(total.rank)} for total points with ${fmtVal(total.value)}.`);
  const seasons = p.seasonStats.filter((s) => s.matches > 0);
  // The league stamps profiles as "M/D/YYYY h:mm:ss AM"; show an unambiguous date.
  const asOfParts = p.profileAsOf?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  const asOf = asOfParts ? fmtDate(new Date(Date.UTC(+asOfParts[3], +asOfParts[1] - 1, +asOfParts[2], 12)), { day: "numeric", month: "long", year: "numeric" }) : null;
  const n = (v: number | null | undefined) => (v ?? 0).toLocaleString("en-IN");
  const careerTeams = [...new Set(seasons.flatMap((s) => s.teams.split(", ").filter(Boolean)))];
  if (seasons.length && p.careerMatches != null) {
    const span = seasons.length === 1 ? `Season ${seasons[0].seasonId}` : `Seasons ${seasons[0].seasonId} to ${seasons[seasons.length - 1].seasonId}`;
    summary.push(`His official league profile records ${plural(p.careerMatches, "PKL match", "PKL matches")} across ${plural(seasons.length, "season")} (${span}), with ${n(p.careerPoints)} points: ${n(p.careerRaidPoints)} from raids and ${n(p.careerTacklePoints)} from tackles${careerTeams.length ? `, playing for ${careerTeams.join(", ").replace(/, ([^,]*)$/, " and $1")}` : ""}.`);
  }
  if (best) summary.push(`His best match listed in the official match centre was ${best.points} points against ${best.match.homeTeam.slug === best.teamSlug ? best.match.awayTeam.name : best.match.homeTeam.name} (${best.match.name}).`);
  if (!summary.length) summary.push(`${p.name} appears in official Pro Kabaddi League records.`);

  const person = {
    "@type": "Person", "@id": `${abs(`/players/${p.slug}/`)}#person`, name: p.name,
    ...(p.nationality ? { nationality: p.nationality } : {}),
    ...(p.dateOfBirth ? { birthDate: p.dateOfBirth.toISOString().slice(0, 10) } : {}),
    ...(e ? { memberOf: { "@type": "SportsTeam", sport: "Kabaddi", name: e.team.name, url: abs(`/teams/${e.team.slug}/`) } } : {}),
  };

  return (
    <>
      <PageHeader title={`${p.name}: PKL Stats and Profile`} eyebrow={e ? `${ROLE[e.group]} · ${e.team.name}` : "Player"}
        crumbs={[{ name: "Home", path: "/" }, { name: "Players", path: "/players/" }, { name: p.name, path: `/players/${p.slug}/` }]}>
        {e && <div className="mt-5 flex items-center gap-3"><TeamMark team={e.team} size={48} priority />{e.isCaptain && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-sm"><Crown className="h-4 w-4" />Season {e.seasonId} captain</span>}</div>}
      </PageHeader>
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          <div className="prose prose-slate max-w-none"><p className="lead">{summary.join(" ")}</p></div>

          {uniq.length > 0 && (
            <section className="mt-8" aria-labelledby="s12">
              <h2 id="s12" className="section-title">Season 12 statistics</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {uniq.map((l) => (
                  <Link key={l.id} href={`/stats/${l.category}/`} className="card card-hover p-3">
                    <p className="text-[13px] text-slate-600 first-letter:uppercase">{STAT[l.category].label.replace(/^(Most|Best|Top) /, "")}</p>
                    <p className="font-display text-2xl font-extrabold tabular">{fmtVal(l.value)}</p>
                    <p className="text-xs text-brand-700">Rank {l.rank} in Season 12</p>
                  </Link>
                ))}
              </div>
              <p className="mt-2 text-[13px] text-slate-600">Shown only where the player is in the official top 20 for that statistic.</p>
            </section>
          )}

          {seasons.length > 0 && (
            <section className="mt-10" aria-labelledby="by-season">
              <h2 id="by-season" className="section-title">PKL career by season</h2>
              <p className="mt-1 text-sm text-slate-600">Official totals from {p.name}&apos;s league profile{asOf ? `, last updated by the league on ${asOf}` : ""}.</p>
              <div className="card mt-4 overflow-hidden"><div className="table-scroll">
                <table className="data-table min-w-[640px]">
                  <caption className="sr-only">{p.name} statistics by PKL season</caption>
                  <thead><tr><th scope="col">Season</th><th scope="col">Team</th><th scope="col" className="text-right">Matches</th><th scope="col" className="text-right">Points</th><th scope="col" className="text-right">Raid pts</th><th scope="col" className="text-right">Tackle pts</th><th scope="col" className="text-right">Super 10s</th><th scope="col" className="text-right">High 5s</th></tr></thead>
                  <tbody>
                    {seasons.map((s) => (
                      <tr key={s.id}><th scope="row"><Link className="hover:text-brand-700" href={`/seasons/season-${s.seasonId}/`}>Season {s.seasonId}</Link></th><td>{s.teams ? <TeamNameList text={s.teams} /> : "Not listed"}</td><td className="text-right tabular">{s.matches}</td><td className="text-right font-bold tabular">{s.totalPoints}</td><td className="text-right tabular">{s.raidPoints}</td><td className="text-right tabular">{s.tacklePoints}</td><td className="text-right tabular">{s.super10s ?? "—"}</td><td className="text-right tabular">{s.high5s ?? "—"}</td></tr>
                    ))}
                  </tbody>
                  {p.careerMatches != null && (
                    <tfoot><tr className="font-bold"><th scope="row">Career</th><td>{plural(careerTeams.length, "team")}</td><td className="text-right tabular">{n(p.careerMatches)}</td><td className="text-right tabular">{n(p.careerPoints)}</td><td className="text-right tabular">{n(p.careerRaidPoints)}</td><td className="text-right tabular">{n(p.careerTacklePoints)}</td><td className="text-right tabular">{p.careerSuper10s ?? "—"}</td><td className="text-right tabular">{p.careerHigh5s ?? "—"}</td></tr></tfoot>
                  )}
                </table>
              </div></div>
              {p.careerBestMatch != null && <p className="mt-2 text-sm text-slate-600">Best single-match haul on record: <strong>{p.careerBestMatch} points</strong>.</p>}
              {p.careerMatches != null && p.seasonStats.reduce((n, s) => n + s.matches, 0) !== p.careerMatches && (
                <p className="mt-2 text-sm text-slate-600">The official career total lists {p.careerMatches} matches, while the season rows add up to {p.seasonStats.reduce((n, s) => n + s.matches, 0)}. Both figures are shown as published by the league.</p>
              )}
            </section>
          )}

          {p.allTime.length > 0 && (
            <section className="mt-10" aria-labelledby="career">
              <h2 id="career" className="section-title">Career records (Seasons 1–12)</h2>
              <ul className="card mt-4 divide-y divide-slate-100">
                {p.allTime.map((a) => <li key={a.id} className="flex justify-between gap-3 px-4 py-2.5 text-sm"><span className="first-letter:uppercase">{STAT[a.category]?.label.replace(/^(Most|Top) /, "") ?? a.label}: <strong>#{a.rank}</strong> all-time</span><span className="font-bold tabular">{fmtVal(a.value)} in {a.matches} matches</span></li>)}
              </ul>
            </section>
          )}

          {perf.length > 0 && (
            <section className="mt-10" aria-labelledby="matches">
              <h2 id="matches" className="section-title">Top-scoring appearances</h2>
              <p className="mt-1 text-sm text-slate-600">Matches in which the official match centre listed {p.name} among his team&apos;s leading performers.</p>
              <div className="card mt-4 overflow-hidden"><div className="table-scroll">
                <table className="data-table min-w-[520px]">
                  <caption className="sr-only">{p.name} top-scoring appearances</caption>
                  <thead><tr><th scope="col">Match</th><th scope="col">Date</th><th scope="col">Opponent</th><th scope="col">Result</th><th scope="col" className="text-right">Points</th></tr></thead>
                  <tbody>
                    {perf.map((x) => {
                      const home = x.match.homeTeam.slug === x.teamSlug;
                      const opp = home ? x.match.awayTeam : x.match.homeTeam;
                      const won = x.match.winner?.slug === x.teamSlug;
                      return <tr key={x.id}><td><Link className="font-semibold hover:text-brand-700" href={`/matches/${x.matchId}/`}>{x.match.name}</Link></td><td>{fmtDate(x.match.startsAt)}</td><td><TeamName name={opp.name} slug={opp.slug} size={20} /></td><td className={won ? "text-emerald-700" : "text-rose-700"}>{won ? "Won" : "Lost"} {x.match.homeScore}–{x.match.awayScore}{x.match.tieBreaker ? " (tie-breaker)" : ""}</td><td className="text-right font-bold">{x.points}</td></tr>;
                    })}
                  </tbody>
                </table>
              </div></div>
            </section>
          )}

          <section className="mt-10 card border-dashed p-5">
            <h2 className="font-extrabold">Season 13 status</h2>
            <p className="mt-1 text-sm text-slate-600">Not confirmed. Season 13 retentions and the player auction have not been announced, so we do not list {p.name} with any Season 13 team yet.{!e && seasons.length > 0 && seasons[seasons.length - 1].seasonId < 12 ? ` His most recent PKL season on record is Season ${seasons[seasons.length - 1].seasonId}.` : ""}</p>
          </section>
          <SourceNote sources={[...(e ? [{ name: e.source.name, url: e.source.url }] : []), ...(p.profileSourceUrl ? [{ name: `PKL official player profile: ${p.name}`, url: p.profileSourceUrl }] : []), { name: "PKL official statistics", url: "https://www.prokabaddi.com/stats" }]} />
        </article>
        <aside className="space-y-4">
          <div className="card overflow-hidden">
            <table className="data-table">
              <caption className="border-b border-slate-100 px-4 py-3 text-left font-extrabold">Profile</caption>
              <tbody>
                <tr><th scope="row">Name</th><td>{p.fullName && p.fullName !== p.name ? p.fullName : p.name}</td></tr>
                {e && <><tr><th scope="row">Team (S{e.seasonId})</th><td><TeamName name={e.team.name} slug={e.team.slug} size={20} /></td></tr>
                <tr><th scope="row">Role</th><td>{ROLE[e.group]}</td></tr><tr><th scope="row">Position</th><td>{e.position}</td></tr>
                {e.jersey && <tr><th scope="row">Jersey</th><td>{e.jersey}</td></tr>}</>}
                {!e && p.position && <tr><th scope="row">Position</th><td>{p.position}</td></tr>}
                {careerTeams.length > 0 && <tr><th scope="row">PKL teams</th><td><TeamNameList text={careerTeams.join(", ")} /></td></tr>}
                {p.careerMatches != null && <tr><th scope="row">PKL matches</th><td>{p.careerMatches}</td></tr>}
                {p.nationality && <tr><th scope="row">Nationality</th><td>{p.nationality}</td></tr>}
                {p.dateOfBirth && <tr><th scope="row">Date of birth</th><td>{fmtDate(p.dateOfBirth, { day: "numeric", month: "long", year: "numeric" })}</td></tr>}
                <tr><th scope="row">Leaderboards</th><td>{plural(uniq.length, "Season 12 top-20 list")}</td></tr>
              </tbody>
            </table>
          </div>
          {e && <Link href={`/teams/${e.team.slug}/#squad`} className="btn-outline w-full justify-center">Full {e.team.name} squad</Link>}
          <Link href="/stats/compare/" className="btn-outline w-full justify-center">Compare players side by side</Link>
        </aside>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/players/${p.slug}/`, title: `${p.name} PKL profile`, description: summary[0] }), person)} />
    </>
  );
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
