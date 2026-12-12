import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Trophy } from "lucide-react";
import { prisma } from "@/lib/db";
import { getMatch, getMatches } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { TeamMark } from "@/components/TeamMark";
import { MatchCard } from "@/components/MatchCard";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { abs, fmtDate, fmtTime } from "@/lib/site";

export const revalidate = 3600;

export async function generateStaticParams() {
  const ms = await prisma.match.findMany({ select: { id: true } });
  return ms.map((m) => ({ id: String(m.id) }));
}

async function load(id: string) {
  const n = Number(id);
  return Number.isInteger(n) ? getMatch(n) : null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const m = await load((await params).id);
  if (!m) return {};
  const t = `${m.homeTeam.name} vs ${m.awayTeam.name}, ${m.name} (PKL Season ${m.seasonId})`;
  return pageMeta({
    title: [`${m.homeTeam.name} vs ${m.awayTeam.name}: PKL ${m.seasonId} ${m.name} Result`, `${m.homeTeam.name} vs ${m.awayTeam.name}: PKL ${m.seasonId} ${m.name}`].find((t) => t.length <= 60) ?? `${m.homeTeam.name} vs ${m.awayTeam.name}: PKL ${m.seasonId} ${m.name}`,
    description: m.status === "COMPLETED"
      ? `${m.homeTeam.name} ${m.homeScore}–${m.awayScore} ${m.awayTeam.name} on ${fmtDate(m.startsAt)} at ${m.venue?.name}. ${m.tieBreaker ? `Decided by ${m.tieBreaker.toLowerCase()}. ` : ""}Top scorers and match details.`
      : `${m.homeTeam.name} vs ${m.awayTeam.name}, ${m.name} of PKL Season ${m.seasonId}, on ${fmtDate(m.startsAt)}${m.venue ? ` at ${m.venue.name}` : ""}. Official fixture details; the result is added after the match.`,
    path: `/matches/${m.id}/`,
  });
}

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const m = await load((await params).id);
  if (!m) notFound();
  const all = await getMatches(m.seasonId);
  const idx = all.findIndex((x) => x.id === m.id);
  const prev = all[idx - 1], next = all[idx + 1];
  // Context from verified data: final standings, form before this match, other meetings.
  const standings = await prisma.standing.findMany({ where: { seasonId: m.seasonId, teamId: { in: [m.homeTeamId, m.awayTeamId] } }, orderBy: { position: "asc" } });
  const formBefore = (teamId: number) => {
    const played = all.slice(0, idx).filter((x) => x.status === "COMPLETED" && (x.homeTeamId === teamId || x.awayTeamId === teamId));
    return { played: played.length, won: played.filter((x) => x.winnerId === teamId).length };
  };
  const meetings = all.filter((x) => x.id !== m.id && ((x.homeTeamId === m.homeTeamId && x.awayTeamId === m.awayTeamId) || (x.homeTeamId === m.awayTeamId && x.awayTeamId === m.homeTeamId)));
  const done = m.status === "COMPLETED";
  const winner = m.winner, loser = winner?.id === m.homeTeamId ? m.awayTeam : m.homeTeam;
  const perfFor = (slug: string) => m.performances.filter((p) => p.teamSlug === slug);
  const title = `${m.homeTeam.name} vs ${m.awayTeam.name}: ${m.name}, PKL Season ${m.seasonId}`;
  const desc = done && winner
    ? `${winner.name} beat ${loser.name} ${Math.max(m.homeScore!, m.awayScore!)}–${Math.min(m.homeScore!, m.awayScore!)}${m.tieBreaker ? ` after a ${m.tieBreaker.toLowerCase()} (scores were level at full time)` : ""}.`
    : m.status === "ABANDONED" ? "This match was abandoned."
    : `Scheduled for ${fmtDate(m.startsAt, { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })} IST${m.venue ? ` at ${m.venue.name}` : ""}. The result will be added after the match.`;

  const ev = {
    "@type": "SportsEvent", "@id": `${abs(`/matches/${m.id}/`)}#event`, name: `${m.homeTeam.name} vs ${m.awayTeam.name} – ${m.name}`,
    sport: "Kabaddi", startDate: m.startsAt.toISOString(), eventStatus: m.status === "ABANDONED" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: m.venue?.name ?? "TBA" },
    homeTeam: { "@type": "SportsTeam", sport: "Kabaddi", name: m.homeTeam.name, url: abs(`/teams/${m.homeTeam.slug}/`) },
    awayTeam: { "@type": "SportsTeam", sport: "Kabaddi", name: m.awayTeam.name, url: abs(`/teams/${m.awayTeam.slug}/`) },
    superEvent: { "@type": "SportsEvent", name: `Pro Kabaddi League Season ${m.seasonId}` },
    description: desc, image: abs(`/images/og/generated/matches/${m.id}.jpg`),
    organizer: { "@type": "SportsOrganization", name: "Pro Kabaddi League" },
  };

  return (
    <>
      <PageHeader title={title} eyebrow={`${m.stage} · Season ${m.seasonId}`}
        crumbs={[{ name: "Home", path: "/" }, { name: "Results", path: "/results/" }, { name: `${m.homeTeam.shortName} vs ${m.awayTeam.shortName}`, path: `/matches/${m.id}/` }]} />
      <div className="container-x py-10">
        <section className="card p-6" aria-label="Score">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
            {[m.homeTeam, null, m.awayTeam].map((t, i) => t ? (
              <Link key={t.id} href={`/teams/${t.slug}/`} className={`flex flex-col items-center gap-2 text-center ${m.winnerId === t.id ? "" : "opacity-80"}`}>
                <TeamMark team={t} size={64} priority />
                <span className="break-words font-bold [overflow-wrap:anywhere]">{t.name}</span>
                {m.winnerId === t.id && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700"><Trophy className="h-3 w-3" />Won</span>}
              </Link>
            ) : (
              <div key="s" className="text-center">
                <p className="font-display text-4xl font-extrabold tabular sm:text-5xl">{m.homeScore ?? "–"}<span className="mx-2 text-slate-300">:</span>{m.awayScore ?? "–"}</p>
                {m.tieBreaker && <p className="mt-2 rounded bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">{m.tieBreaker}</p>}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{fmtDate(m.startsAt, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {fmtTime(m.startsAt)}</span>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{m.venue?.name}</span>
          </div>
        </section>

        <div className="prose prose-slate mt-8 max-w-none">
          <h2>Match summary</h2>
          <p>{desc} This was {m.name} of <Link href={`/seasons/season-${m.seasonId}/`}>PKL Season {m.seasonId}</Link>{m.stage !== "League" ? `, part of the ${m.stage.toLowerCase()} stage` : ""}.</p>
          {[m.homeTeam, m.awayTeam].map((t) => { const f = formBefore(t.id); return f.played > 0 ? <p key={t.id}>Before this match, <Link href={`/teams/${t.slug}/`}>{t.name}</Link> had won {f.won} of their {f.played} Season {m.seasonId} matches.</p> : <p key={t.id}>This was <Link href={`/teams/${t.slug}/`}>{t.name}</Link>&apos;s first match of Season {m.seasonId}.</p>; })}
          {m.tieBreaker && <p>Since Season 12, league and playoff matches that finish level go to a tie-breaker instead of ending as a tie. See <Link href="/kabaddi-scoring-system/">how kabaddi scoring works</Link>.</p>}
        </div>

        {m.performances.length > 0 && (
          <section className="mt-8" aria-labelledby="top">
            <h2 id="top" className="section-title">Top performers</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[m.homeTeam, m.awayTeam].map((t) => (
                <div key={t.id} className="card overflow-hidden">
                  <h3 className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 font-extrabold"><TeamMark team={t} size={24} />{t.name}</h3>
                  <table className="data-table">
                    <caption className="sr-only">{t.name} top performers</caption>
                    <thead><tr><th scope="col">Player</th><th scope="col">Role</th><th scope="col" className="text-right">Points</th></tr></thead>
                    <tbody>
                      {perfFor(t.slug).map((p) => (
                        <tr key={p.id}><td><Link href={`/players/${p.player.slug}/`} className="font-semibold hover:text-brand-700">{p.player.name}</Link></td><td className="text-slate-600">{p.role.replace("All Rounder", "All-rounder")}</td><td className="text-right font-bold tabular">{p.points}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-slate-600">The official match centre lists the leading performers for each team, not the full box score.</p>
          </section>
        )}
        {standings.length === 2 && (
          <section className="mt-8" aria-labelledby="standing">
            <h2 id="standing" className="section-title">Where both teams finished in Season {m.seasonId}</h2>
            <div className="card mt-4 overflow-x-auto">
              <table className="data-table">
                <caption className="sr-only">Final Season {m.seasonId} league standing of both teams</caption>
                <thead><tr><th scope="col">Team</th><th scope="col" className="text-right">Pos</th><th scope="col" className="text-right">P</th><th scope="col" className="text-right">W</th><th scope="col" className="text-right">L</th><th scope="col" className="text-right">T</th><th scope="col" className="text-right">Pts</th></tr></thead>
                <tbody>
                  {standings.map((st) => { const t = st.teamId === m.homeTeamId ? m.homeTeam : m.awayTeam; return (
                    <tr key={st.id}><td><Link href={`/teams/${t.slug}/`} className="flex items-center gap-2 font-semibold hover:text-brand-700"><TeamMark team={t} size={24} />{t.name}</Link></td><td className="text-right tabular">{st.position}</td><td className="text-right tabular">{st.played}</td><td className="text-right tabular">{st.won}</td><td className="text-right tabular">{st.lost}</td><td className="text-right tabular">{st.tied}</td><td className="text-right font-bold tabular">{st.points}</td></tr>
                  ); })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-slate-600">Final league table, before the playoffs. See the full <Link className="link" href="/points-table/">PKL points table</Link>.</p>
          </section>
        )}
        {meetings.length > 0 && (
          <section className="mt-8" aria-labelledby="meetings">
            <h2 id="meetings" className="section-title">Other {m.homeTeam.shortName} v {m.awayTeam.shortName} matches in Season {m.seasonId}</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">{meetings.map((x) => <MatchCard key={x.id} m={x} />)}</div>
          </section>
        )}
        <SourceNote sources={[{ name: m.source.name, url: m.source.url }]} />

        <nav aria-label="Other matches" className="mt-10 grid gap-3 md:grid-cols-2">
          {prev && <div><p className="mb-2 text-xs font-semibold uppercase text-slate-500">Previous match</p><MatchCard m={prev} /></div>}
          {next && <div className="md:col-start-2"><p className="mb-2 text-xs font-semibold uppercase text-slate-500">Next match</p><MatchCard m={next} /></div>}
        </nav>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/matches/${m.id}/`, title, description: desc }), ev)} />
    </>
  );
}
