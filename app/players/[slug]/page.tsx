import Link from "next/link";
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
  const thin = !p.statLeaders.length && !p.performances.length && !p.allTime.length;
  return pageMeta({
    title: `${p.name}${e ? ` (${e.team.name})` : ""}: PKL Stats & Profile`,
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
  if (best) summary.push(`His best match listed in the official match centre was ${best.points} points against ${best.match.homeTeam.slug === best.teamSlug ? best.match.awayTeam.name : best.match.homeTeam.name} (${best.match.name}).`);
  if (!summary.length) summary.push(`${p.name} appears in official Pro Kabaddi League records.`);

  const person = {
    "@type": "Person", "@id": `${abs(`/players/${p.slug}/`)}#person`, name: p.name,
    ...(p.nationality ? { nationality: p.nationality } : {}),
    ...(e ? { memberOf: { "@type": "SportsTeam", name: e.team.name, url: abs(`/teams/${e.team.slug}/`) } } : {}),
  };

  return (
    <>
      <PageHeader title={`${p.name}: PKL Stats and Profile`} eyebrow={e ? `${ROLE[e.group]} · ${e.team.name}` : "Player"}
        crumbs={[{ name: "Home", path: "/" }, { name: "Players", path: "/players/" }, { name: p.name, path: `/players/${p.slug}/` }]}>
        {e && <div className="mt-5 flex items-center gap-3"><TeamMark team={e.team} size={48} />{e.isCaptain && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-sm"><Crown className="h-4 w-4" />Season {e.seasonId} captain</span>}</div>}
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
                    <p className="text-xs text-slate-500 first-letter:uppercase">{STAT[l.category].label.replace(/^(Most|Best|Top) /, "")}</p>
                    <p className="font-display text-2xl font-extrabold tabular">{fmtVal(l.value)}</p>
                    <p className="text-xs text-brand-700">Rank {l.rank} in Season 12</p>
                  </Link>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">Shown only where the player is in the official top 20 for that statistic.</p>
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
                      return <tr key={x.id}><td><Link className="font-semibold hover:text-brand-700" href={`/matches/${x.matchId}/`}>{x.match.name}</Link></td><td>{fmtDate(x.match.startsAt)}</td><td>{opp.name}</td><td className={won ? "text-emerald-700" : "text-rose-700"}>{won ? "Won" : "Lost"} {x.match.homeScore}–{x.match.awayScore}{x.match.tieBreaker ? " (tie-breaker)" : ""}</td><td className="text-right font-bold">{x.points}</td></tr>;
                    })}
                  </tbody>
                </table>
              </div></div>
            </section>
          )}

          <section className="mt-10 card border-dashed p-5">
            <h2 className="font-extrabold">Season 13 status</h2>
            <p className="mt-1 text-sm text-slate-600">Not confirmed. Season 13 retentions and the player auction have not been announced, so we do not list {p.name} with any Season 13 team yet.</p>
          </section>
          <SourceNote sources={[...(e ? [{ name: e.source.name, url: e.source.url }] : []), { name: "PKL official statistics", url: "https://www.prokabaddi.com/stats" }]} />
        </article>
        <aside className="space-y-4">
          <div className="card overflow-hidden">
            <table className="data-table text-sm">
              <caption className="border-b border-slate-100 px-4 py-3 text-left font-extrabold">Profile</caption>
              <tbody>
                <tr><th scope="row">Name</th><td>{p.fullName && p.fullName !== p.name ? p.fullName : p.name}</td></tr>
                {e && <><tr><th scope="row">Team (S{e.seasonId})</th><td><Link className="hover:text-brand-700" href={`/teams/${e.team.slug}/`}>{e.team.name}</Link></td></tr>
                <tr><th scope="row">Role</th><td>{ROLE[e.group]}</td></tr><tr><th scope="row">Position</th><td>{e.position}</td></tr>
                {e.jersey && <tr><th scope="row">Jersey</th><td>{e.jersey}</td></tr>}</>}
                {p.nationality && <tr><th scope="row">Nationality</th><td>{p.nationality}</td></tr>}
                {p.dateOfBirth && <tr><th scope="row">Date of birth</th><td>{fmtDate(p.dateOfBirth, { day: "numeric", month: "long", year: "numeric" })}</td></tr>}
                <tr><th scope="row">Leaderboards</th><td>{plural(uniq.length, "Season 12 top-20 list")}</td></tr>
              </tbody>
            </table>
          </div>
          {e && <Link href={`/teams/${e.team.slug}/#squad`} className="btn-outline w-full justify-center">Full {e.team.shortName} squad</Link>}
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
