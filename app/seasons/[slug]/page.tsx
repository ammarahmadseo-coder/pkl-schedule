import { Hash, Medal, MapPin, Shield, Swords, Target, Trophy, Users } from "lucide-react";
import { StatPanel } from "@/components/StatPanel";
import Link from "next/link";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { notFound } from "next/navigation";
import { getAllTeamSeasons, getAnnouncements, getLeaders, getMatches, getSeason, getSeasonFacts, getSeasons, getStandings } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { InfoBadge, LabelLegend } from "@/components/InfoBadge";
import { StandingsTable } from "@/components/StandingsTable";
import { MatchCard } from "@/components/MatchCard";
import { Leaderboard } from "@/components/Leaderboard";
import { TeamLink } from "@/components/TeamMark";
import { SourceNote } from "@/components/SourceNote";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { fmtDate, signed } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getSeasons()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getSeason((await params).slug);
  if (!s) return {};
  if (s.id === 13) return pageMeta({ title: "PKL Season 13 Tracker: Start Date, Auction and Updates", description: "Pro Kabaddi Season 13 tracker: what is confirmed, what is reported and what is still unannounced. Reported June–July 2027 window, auction status, schedule, venues and squads.", path: "/seasons/season-13/" });
  return pageMeta({
    title: `PKL Season ${s.id} (${s.year}): Champion, Final and Table`,
    description: `Pro Kabaddi League Season ${s.id} (${s.year}): ${s.champion?.name} beat ${s.runnerUp?.name} ${s.finalScore} in the final. Format, team records, top raider ${s.topRaider} and top defender ${s.topDefender}.`,
    path: `/seasons/${s.slug}/`,
  });
}

export default async function SeasonPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getSeason((await params).slug);
  if (!s) notFound();
  return s.id === 13 ? <Season13 /> : <PastSeason id={s.id} />;
}

async function PastSeason({ id }: { id: number }) {
  const [seasons, ts] = await Promise.all([getSeasons(), getAllTeamSeasons()]);
  const s = seasons.find((x) => x.id === id)!;
  const prev = seasons.find((x) => x.id === id - 1), next = seasons.find((x) => x.id === id + 1);
  const rows = ts.filter((x) => x.seasonId === id).sort((a, b) => b.wins - a.wins || b.scoreDiff - a.scoreDiff);
  const full = id === 12;
  const [standings, matches, raiders, defenders] = full
    ? await Promise.all([getStandings(12), getMatches(12), getLeaders(12, "player-raid-points", 5), getLeaders(12, "player-tackle-points", 5)])
    : [[], [], [], []];
  const playoffs = matches.filter((m) => m.stage !== "League");
  const title = `PKL Season ${s.id} (${s.year}): Champion, Final and Top Players`;
  // Season story, computed from stored team records and final scores.
  const champRow = rows.find((r) => r.teamId === s.championId), ruRow = rows.find((r) => r.teamId === s.runnerUpId);
  const bestRec = rows[0], worst = rows.at(-1);
  const bestSd = [...rows].sort((a, b) => b.scoreDiff - a.scoreDiff)[0];
  const topR = [...rows].sort((a, b) => (b.topRaiderPoints ?? 0) - (a.topRaiderPoints ?? 0))[0];
  const topD = [...rows].sort((a, b) => (b.topDefenderPoints ?? 0) - (a.topDefenderPoints ?? 0))[0];
  const margin = (x: { finalScore: string | null }) => { const m = /(\d+)\D+(\d+)/.exec(x.finalScore ?? ""); return m ? Math.abs(+m[1] - +m[2]) : null; };
  const finals = seasons.filter((x) => x.championId && margin(x) != null);
  const myMargin = margin(s);
  const closerThan = myMargin == null ? 0 : finals.filter((x) => margin(x)! < myMargin).length;
  const titleNo = seasons.filter((x) => x.id <= s.id && x.championId === s.championId).length;
  const ord = (n: number) => ["first", "second", "third", "fourth", "fifth"][n - 1] ?? `${n}th`;
  const winningRecords = rows.filter((r) => r.wins > r.losses).length;
  const faq = [
    { q: `Who won PKL Season ${s.id}?`, a: `${s.champion?.name} won Season ${s.id}, beating ${s.runnerUp?.name} ${s.finalScore} in the final${s.finalVenue ? ` at ${s.finalVenue}` : ""}${s.finalDate ? ` on ${fmtDate(s.finalDate, { day: "numeric", month: "long", year: "numeric" })}` : ""}.` },
    { q: `Who was the top raider in PKL Season ${s.id}?`, a: `${s.topRaider} finished as the season's leading raider.` },
    { q: `Who was the best defender in PKL Season ${s.id}?`, a: `${s.topDefender} finished with the most tackle points.` },
    { q: `How many teams played in Season ${s.id}?`, a: `${s.teamsCount} teams. ${s.format}` },
  ];
  return (
    <>
      <PageHeader title={title} eyebrow={`Season ${s.id} · ${s.year}`}
        crumbs={[{ name: "Home", path: "/" }, { name: "Seasons", path: "/seasons/" }, { name: `Season ${s.id}`, path: `/seasons/${s.slug}/` }]} intro={s.summary} />
      <div className="container-x py-10">
        <StatPanel text cols={4} label={`Season ${s.id} summary`} items={[
          { label: "Champion", icon: <Trophy aria-hidden />, highlight: true, value: s.champion ? <TeamName name={s.champion.name} slug={s.champion.slug} /> : "—" },
          { label: "Runner-up", icon: <Medal aria-hidden />, value: s.runnerUp ? <TeamName name={s.runnerUp.name} slug={s.runnerUp.slug} /> : "—" },
          { label: "Final score", icon: <Hash aria-hidden />, value: <span className="tabular">{s.finalScore ?? "—"}</span> },
          { label: "Final venue", icon: <MapPin aria-hidden />, value: s.finalVenue ?? "—" },
          { label: "Top raider", icon: <Swords aria-hidden />, value: s.topRaider ?? "—" },
          { label: "Top defender", icon: <Shield aria-hidden />, value: s.topDefender ?? "—" },
          { label: "Most total points", icon: <Target aria-hidden />, value: s.mostTotalPoints ?? "—" },
          { label: "Teams", icon: <Users aria-hidden />, value: String(s.teamsCount) },
        ]} />
        <div className="prose prose-slate mt-8 max-w-none"><h2>Format</h2><p>{s.format}</p></div>

        {full ? (
          <>
            <h2 className="section-title mt-10">Final league table</h2>
            <div className="mt-4"><StandingsTable rows={standings} caption="Season 12 final league table" /></div>
            <h2 className="section-title mt-10">Playoff results</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{playoffs.map((m) => <MatchCard key={m.id} m={m} />)}</div>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <Leaderboard title="Top raiders" unit="raid pts" rows={raiders} href="/stats/player-raid-points/" />
              <Leaderboard title="Top defenders" unit="tackle pts" rows={defenders} href="/stats/player-tackle-points/" />
            </div>
            <p className="mt-4 text-sm"><Link className="link" href="/results/">All Season 12 results</Link> · <Link className="link" href="/stats/">Season 12 stats hub</Link></p>
          </>
        ) : null}

        <h2 className="section-title mt-10">Team records in Season {s.id}</h2>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[720px]">
            <caption className="sr-only">Team records in Season {s.id}, all matches</caption>
            <thead><tr><th scope="col">Team</th><th scope="col" className="text-right">P</th><th scope="col" className="text-right">W</th><th scope="col" className="text-right">L</th><th scope="col" className="text-right">T</th><th scope="col" className="text-right">SD</th><th scope="col">Top raider</th><th scope="col">Top defender</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><TeamLink team={r.team} /></td><td className="text-right">{r.matches}</td><td className="text-right font-bold">{r.wins}</td><td className="text-right">{r.losses}</td><td className="text-right">{r.draws}</td>
                  <td className="text-right">{signed(r.scoreDiff)}</td><td>{r.topRaider} <span className="text-[13px] text-slate-600">({r.topRaiderPoints})</span></td><td>{r.topDefender} <span className="text-[13px] text-slate-600">({r.topDefenderPoints})</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></div>
        <p className="mt-2 text-[13px] text-slate-600">Includes playoff matches. Sorted by wins, then score difference; this is not the official league table order.</p>

        {rows.length > 0 && (
          <section className="prose prose-slate mt-10 max-w-3xl" aria-labelledby="story">
            <h2 id="story">Season {s.id} in numbers</h2>
            <p>
              {s.champion?.name} won {s.champion?.name?.endsWith("s") ? "their" : "its"} {ord(titleNo)} PKL title in Season {s.id}.
              {champRow && <> Across the season they won {champRow.wins} of {champRow.matches} matches{champRow.draws ? `, drew ${champRow.draws}` : ""} and finished with a score difference of {signed(champRow.scoreDiff)}.</>}
              {ruRow && <> Runners-up {s.runnerUp?.name} won {ruRow.wins} of {ruRow.matches}.</>}
            </p>
            <p>
              {bestRec && bestRec.teamId !== s.championId
                ? <>The most wins belonged to {bestRec.team.name} ({bestRec.wins} from {bestRec.matches}), a reminder that the team with the most wins does not always lift the trophy.</>
                : <>The champions also had the most wins of any team that season.</>}
              {" "}{bestSd.team.name} had the best score difference ({signed(bestSd.scoreDiff)}){worst ? `, while ${worst.team.name} won the fewest matches (${worst.wins} from ${worst.matches})` : ""}.
              {" "}{winningRecords} of the {rows.length} teams finished with more wins than losses.
            </p>
            {myMargin != null && (
              <p>
                The final was decided by {myMargin} {myMargin === 1 ? "point" : "points"} ({s.finalScore}).
                {closerThan === 0 ? " No PKL final from Seasons 1–12 had a smaller margin." : closerThan === finals.length - 1 ? " It is the widest winning margin in any PKL final from Seasons 1–12." : ` ${closerThan} of the ${finals.length} PKL finals from Seasons 1–12 had a smaller margin.`}
              </p>
            )}
            <p>
              The highest raid points total by a team&apos;s top raider was {topR.topRaiderPoints} by {topR.topRaider} ({topR.team.name}).
              In defence, {topD.topDefender} led {topD.team.name} with {topD.topDefenderPoints} tackle points.
              These figures come from each team&apos;s official season record. For career totals, see the <Link href="/records/">all-time records</Link>.
            </p>
          </section>
        )}
        <SourceNote sources={[{ name: "PKL official team profiles", url: "https://www.prokabaddi.com/teams" }, { name: "Wikipedia: Pro Kabaddi League", url: "https://en.wikipedia.org/wiki/Pro_Kabaddi_League" }]} />

        <nav aria-label="Other seasons" className="mt-10 flex flex-wrap justify-between gap-3">
          {prev ? <Link className="btn-outline" href={`/seasons/${prev.slug}/`}>← Season {prev.id}</Link> : <span />}
          {next && <Link className="btn-outline" href={`/seasons/${next.slug}/`}>Season {next.id} →</Link>}
        </nav>
        <section className="mt-10"><h2 className="section-title">Season {s.id} FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/seasons/${s.slug}/`, title, description: s.summary }), faqLd(faq))} />
    </>
  );
}

async function Season13() {
  const [facts, ann] = await Promise.all([getSeasonFacts(), getAnnouncements()]);
  const updated = ann[0]?.date;
  const faq = [
    { q: "When will PKL Season 13 start?", a: "There is no official start date. The most recent reports point to a June–July 2027 window. Treat that as reported, not confirmed." },
    { q: "Has the PKL Season 13 auction happened?", a: "No. The auction has not been held or officially scheduled. An earlier reported window passed without one." },
    { q: "Who is the defending champion?", a: "Dabang Delhi K.C., who beat Puneri Paltan 31–28 in the Season 12 final on 31 October 2025." },
    { q: "How many teams will play in Season 13?", a: "Twelve teams are expected, as in every season since Season 5. The league has not published a Season 13 team list." },
    { q: "Where can I watch PKL Season 13?", a: "Broadcast partners for Season 13 have not been announced. The previous media-rights deal covered Seasons 8–12." },
  ];
  return (
    <>
      <PageHeader title="PKL Season 13 Tracker: What Is Confirmed and What Is Not" eyebrow="Season 13 · 2027 (reported)"
        crumbs={[{ name: "Home", path: "/" }, { name: "Seasons", path: "/seasons/" }, { name: "Season 13", path: "/seasons/season-13/" }]}
        intro="PKL Season 13 is expected in June–July 2027, based on media reports. The league has not confirmed a start date, auction date or schedule." />
      <div className="container-x py-10">
        <div className="card flex flex-wrap items-center gap-4 p-4"><LabelLegend />{updated && <span className="ml-auto text-sm text-slate-600">Last update: {fmtDate(updated)}</span>}</div>

        <h2 className="section-title mt-10">Season 13 status at a glance</h2>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[560px]">
            <caption className="sr-only">PKL Season 13 status</caption>
            <thead><tr><th scope="col">Item</th><th scope="col">Status</th><th scope="col">Label</th><th scope="col">Note</th></tr></thead>
            <tbody>{facts.map((f) => (
              <tr key={f.key}><th scope="row" className="!normal-case !tracking-normal !text-sm !text-navy-900">{f.label}</th><td className="font-semibold">{f.value}</td><td><InfoBadge label={f.infoLabel} /></td><td className="text-sm text-slate-600">{f.note}</td></tr>
            ))}</tbody>
          </table>
        </div></div>

        <h2 className="section-title mt-12">Update timeline</h2>
        <ol className="mt-6 space-y-4 border-l-2 border-slate-200 pl-6">
          {ann.map((a) => (
            <li key={a.id} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-500" aria-hidden />
              <div className="card p-4">
                <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-600"><time dateTime={a.date.toISOString()}>{fmtDate(a.date)}</time><span>·</span><span>{a.category}</span><InfoBadge label={a.label} /></div>
                <h3 className="mt-1 font-bold">{a.title}</h3>
                <p className="mt-1 text-sm text-slate-700">{a.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="prose prose-slate mt-12 max-w-none">
          <h2>What we will add, and when</h2>
          <p>We add Season 13 details only after the league or a franchise confirms them. Reported dates stay labelled as reported. We will not publish projected fixtures, a countdown to an unconfirmed date, or squads before the auction.</p>
          <ul>
            <li><strong>Auction and retentions:</strong> on the <Link href="/auction/season-13/">Season 13 auction page</Link> once the league announces them.</li>
            <li><strong>Fixtures:</strong> on the <Link href="/schedule/">schedule page</Link> as soon as the official schedule is out.</li>
            <li><strong>Squads:</strong> on each <Link href="/teams/">team page</Link>, after the auction.</li>
          </ul>
        </div>
        <section className="mt-10"><h2 className="section-title">Season 13 FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/seasons/season-13/", title: "PKL Season 13 tracker", description: "Season 13 status: confirmed vs reported.", dateModified: updated?.toISOString() }), faqLd(faq))} />
    </>
  );
}
