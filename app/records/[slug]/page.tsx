import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTeamSeasons, getAllTimeLeaders, getLeaders, getSeasons, getTeamAllTime, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { AllTimeTable } from "@/components/AllTimeTable";
import { TeamLink } from "@/components/TeamMark";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { RECORDS, STAT, fmtVal } from "@/lib/stats";
import { signed } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;
const EXTRA = {
  "most-titles": { title: "Most PKL Titles: Every Pro Kabaddi Champion", desc: "Which teams have won the most Pro Kabaddi League titles, with every champion, runner-up and final score from Season 1 to Season 12." },
  "best-team-performance": { title: "Best Team Performances in PKL History", desc: "The best Pro Kabaddi team seasons by win rate and score difference, plus every franchise's all-time record from Season 1 to Season 12." },
};
type Slug = keyof typeof RECORDS | keyof typeof EXTRA;
export const generateStaticParams = () => [...Object.keys(RECORDS), ...Object.keys(EXTRA)].map((slug) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug as Slug;
  if (slug in RECORDS) {
    const r = RECORDS[slug as keyof typeof RECORDS];
    return pageMeta({ title: `${r.title} (All-Time Top 50)`, description: `${r.short} in Pro Kabaddi League history: official all-time top 50, Seasons 1–12, with matches played and per-match averages. ${STAT[r.cat].desc}`, path: `/records/${slug}/` });
  }
  const e = EXTRA[slug as keyof typeof EXTRA];
  return e ? pageMeta({ title: e.title, description: e.desc, path: `/records/${slug}/` }) : {};
}

const crumbs = (name: string, slug: string) => [{ name: "Home", path: "/" }, { name: "Records", path: "/records/" }, { name, path: `/records/${slug}/` }];

export default async function RecordPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug as Slug;
  if (slug in RECORDS) return <PlayerRecord slug={slug as keyof typeof RECORDS} />;
  if (slug === "most-titles") return <Titles />;
  if (slug === "best-team-performance") return <BestTeams />;
  notFound();
}

async function PlayerRecord({ slug }: { slug: keyof typeof RECORDS }) {
  const r = RECORDS[slug], s = STAT[r.cat];
  const [rows, s12] = await Promise.all([getAllTimeLeaders(r.cat, 50), getLeaders(12, r.cat, 5)]);
  const [a, b] = rows;
  const joint = rows.filter((x) => x.value === a.value);
  const holder = joint.length > 1 ? `${joint.map((x) => x.playerName).join(" and ")} share the record` : `${a.playerName} holds the record`;
  const qualified = rows.filter((x) => (x.matches ?? 0) >= 50).sort((x, y) => y.value / (y.matches ?? 1) - x.value / (x.matches ?? 1))[0];
  const faq = [
    { q: `Who has the ${r.short.toLowerCase()} in PKL history?`, a: joint.length > 1 ? `${holder} with ${fmtVal(a.value)} each (official all-time statistics to the end of Season 12).` : `${a.playerName}, with ${fmtVal(a.value)} in ${a.matches} matches (official all-time statistics to the end of Season 12).` },
    ...(joint.length > 1 ? [] : [{ q: `Who is second on the list?`, a: `${b.playerName}, with ${fmtVal(b.value)} in ${b.matches} matches, ${fmtVal(a.value - b.value)} behind ${a.playerName}.` }]),
    { q: `Who led this category in Season 12?`, a: s12[0] ? `${s12[0].player?.name} (${s12[0].team?.name}) led Season 12 with ${fmtVal(s12[0].value)}.` : "Not available." },
  ];
  return (
    <>
      <PageHeader title={r.title} eyebrow="All-time record · Seasons 1–12" crumbs={crumbs(r.short, slug)}
        intro={`${s.desc} ${holder} with ${fmtVal(a.value)}.`} />
      <div className="container-x py-10">
        <div className="prose prose-slate max-w-none">
          <p>
            {joint.length > 1
              ? <>{holder} with <strong>{fmtVal(a.value)}</strong> each.</>
              : <>{a.playerName} tops the all-time list with <strong>{fmtVal(a.value)}</strong> in {a.matches} matches, an average of {(a.value / (a.matches ?? 1)).toFixed(2)} per match. {b.playerName} is second with {fmtVal(b.value)}.</>}
            {qualified && qualified.id !== a.id ? ` Among players with at least 50 matches in the top 50, ${qualified.playerName} has the best rate at ${(qualified.value / (qualified.matches ?? 1)).toFixed(2)} per match.` : ""}
          </p>
        </div>
        <div className="mt-6"><AllTimeTable rows={rows} unit={s.unit} caption={`${r.title}, top 50`} /></div>
        <SourceNote sources={[{ name: "PKL official statistics (All Seasons)", url: rows[0].sourceUrl }]} />
        {s12.length > 0 && (
          <section className="mt-10">
            <h2 className="section-title">Season 12 leaders</h2>
            <ol className="card mt-4 divide-y divide-slate-100">
              {s12.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"><span>{x.rank}. {x.player ? <Link className="font-semibold hover:text-brand-700" href={`/players/${x.player.slug}/`}>{x.player.name}</Link> : null} <span className="text-slate-500">· {x.team?.name}</span></span><span className="font-bold tabular">{fmtVal(x.value)}</span></li>)}
            </ol>
            <p className="mt-2 text-sm"><Link className="link" href={`/stats/${r.cat}/`}>Full Season 12 leaderboard</Link></p>
          </section>
        )}
        <RecordNav current={slug} />
        <section className="mt-10"><h2 className="section-title">FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/records/${slug}/`, title: r.title, description: s.desc }), faqLd(faq))} />
    </>
  );
}

async function Titles() {
  const [seasons, teams] = await Promise.all([getSeasons(), getTeams()]);
  const done = seasons.filter((s) => s.championId);
  const tally = teams.map((t) => ({ t, w: done.filter((s) => s.championId === t.id).map((s) => s.id), f: done.filter((s) => s.runnerUpId === t.id).map((s) => s.id) }))
    .sort((a, b) => b.w.length - a.w.length || b.f.length - a.f.length || a.t.name.localeCompare(b.t.name));
  const none = tally.filter((x) => !x.w.length);
  const faq = [
    { q: "Which team has won the most PKL titles?", a: `${tally[0].t.name} have won ${tally[0].w.length} titles (Seasons ${tally[0].w.join(", ")}).` },
    { q: "Which teams have never won the PKL?", a: `${none.map((x) => x.t.name).join(", ")}.` },
    { q: "Who won PKL Season 12?", a: `${done.at(-1)!.champion?.name} beat ${done.at(-1)!.runnerUp?.name} ${done.at(-1)!.finalScore} in the final.` },
  ];
  return (
    <>
      <PageHeader title={EXTRA["most-titles"].title} eyebrow="Records" crumbs={crumbs("Most titles", "most-titles")} intro={EXTRA["most-titles"].desc} />
      <div className="container-x py-10">
        <div className="card overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[520px]">
            <caption className="sr-only">PKL titles by team</caption>
            <thead><tr><th scope="col">Team</th><th scope="col" className="text-right">Titles</th><th scope="col">Title seasons</th><th scope="col" className="text-right">Lost finals</th></tr></thead>
            <tbody>{tally.map((x) => <tr key={x.t.id}><td><TeamLink team={x.t} /></td><td className="text-right font-extrabold">{x.w.length}</td><td>{x.w.map((n) => `S${n}`).join(", ") || "—"}</td><td className="text-right">{x.f.length}</td></tr>)}</tbody>
          </table>
        </div></div>
        <h2 className="section-title mt-12">Every PKL final</h2>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[640px]">
            <caption className="sr-only">Every PKL final</caption>
            <thead><tr><th scope="col">Season</th><th scope="col">Champion</th><th scope="col">Score</th><th scope="col">Runner-up</th><th scope="col">Venue</th></tr></thead>
            <tbody>{done.map((s) => <tr key={s.id}><td><Link href={`/seasons/${s.slug}/`} className="font-semibold hover:text-brand-700">S{s.id} ({s.year})</Link></td><td className="font-semibold">{s.champion?.name}</td><td className="tabular">{s.finalScore}</td><td>{s.runnerUp?.name}</td><td className="text-slate-600">{s.finalVenue}</td></tr>)}</tbody>
          </table>
        </div></div>
        <SourceNote sources={[{ name: "PKL official team profiles (seasons won)", url: "https://www.prokabaddi.com/teams" }, { name: "Wikipedia: Pro Kabaddi League", url: "https://en.wikipedia.org/wiki/Pro_Kabaddi_League" }]} />
        <RecordNav current="most-titles" />
        <section className="mt-10"><h2 className="section-title">FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/records/most-titles/", title: EXTRA["most-titles"].title, description: EXTRA["most-titles"].desc }), faqLd(faq))} />
    </>
  );
}

async function BestTeams() {
  const [ts, allTime, teams, seasons] = await Promise.all([getAllTeamSeasons(), getTeamAllTime(), getTeams(), getSeasons()]);
  const rows = ts.filter((x) => x.seasonId > 0 && x.matches > 0).map((x) => ({ ...x, pct: x.wins / x.matches }));
  const byPct = [...rows].sort((a, b) => b.pct - a.pct || b.scoreDiff - a.scoreDiff).slice(0, 15);
  const bySd = [...rows].sort((a, b) => b.scoreDiff - a.scoreDiff).slice(0, 10);
  const at = allTime.map((a) => ({ ...a, team: teams.find((t) => t.slug === a.teamSlug)!, pct: a.wins / a.matches })).sort((a, b) => b.pct - a.pct);
  const outcome = (teamId: number, sid: number) => { const s = seasons.find((x) => x.id === sid); return s?.championId === teamId ? "Champions" : s?.runnerUpId === teamId ? "Runners-up" : ""; };
  const t = byPct[0];
  const faq = [
    { q: "What is the best single season by a PKL team?", a: `By win rate, ${t.team.name} in Season ${t.seasonId}: ${t.wins} wins from ${t.matches} matches (${(t.pct * 100).toFixed(1)}%).` },
    { q: "Which team has the best all-time win rate?", a: `${at[0].team.name}: ${at[0].wins} wins in ${at[0].matches} matches (${(at[0].pct * 100).toFixed(1)}%).` },
    { q: "Does a top league finish guarantee the title?", a: `No. ${byPct.filter((x) => !outcome(x.teamId, x.seasonId)).length} of the 15 best seasons by win rate listed here did not end in a final appearance.` },
  ];
  return (
    <>
      <PageHeader title={EXTRA["best-team-performance"].title} eyebrow="Records" crumbs={crumbs("Best team performance", "best-team-performance")} intro={EXTRA["best-team-performance"].desc} />
      <div className="container-x py-10">
        <h2 className="section-title">Best seasons by win rate</h2>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[620px]">
            <caption className="sr-only">Best team seasons by win rate</caption>
            <thead><tr><th scope="col">#</th><th scope="col">Team</th><th scope="col">Season</th><th scope="col" className="text-right">W–L–T</th><th scope="col" className="text-right">Win %</th><th scope="col" className="text-right">SD</th><th scope="col">Outcome</th></tr></thead>
            <tbody>{byPct.map((x, i) => <tr key={x.id}><td className="text-slate-500">{i + 1}</td><td><TeamLink team={x.team} /></td><td>S{x.seasonId}</td><td className="text-right tabular">{x.wins}–{x.losses}–{x.draws}</td><td className="text-right font-bold">{(x.pct * 100).toFixed(1)}</td><td className="text-right">{signed(x.scoreDiff)}</td><td>{outcome(x.teamId, x.seasonId)}</td></tr>)}</tbody>
          </table>
        </div></div>
        <p className="mt-2 text-[13px] text-slate-600">Win rate counts every match the team played that season, including playoffs. Ties count as matches not won.</p>
        <h2 className="section-title mt-12">Biggest season score difference</h2>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[480px]">
            <caption className="sr-only">Best season score differences</caption>
            <thead><tr><th scope="col">Team</th><th scope="col">Season</th><th scope="col" className="text-right">SD</th><th scope="col" className="text-right">Wins</th></tr></thead>
            <tbody>{bySd.map((x) => <tr key={x.id}><td><TeamLink team={x.team} /></td><td>S{x.seasonId}</td><td className="text-right font-bold">{signed(x.scoreDiff)}</td><td className="text-right">{x.wins}/{x.matches}</td></tr>)}</tbody>
          </table>
        </div></div>
        <h2 className="section-title mt-12">All-time franchise records</h2>
        <div className="card mt-4 overflow-hidden"><div className="table-scroll">
          <table className="data-table min-w-[560px]">
            <caption className="sr-only">All-time franchise records</caption>
            <thead><tr><th scope="col">Team</th><th scope="col" className="text-right">Played</th><th scope="col" className="text-right">Won</th><th scope="col" className="text-right">Lost</th><th scope="col" className="text-right">Tied</th><th scope="col" className="text-right">Win %</th><th scope="col" className="text-right">SD</th></tr></thead>
            <tbody>{at.map((x) => <tr key={x.teamSlug}><td><TeamLink team={x.team} /></td><td className="text-right">{x.matches}</td><td className="text-right">{x.wins}</td><td className="text-right">{x.losses}</td><td className="text-right">{x.draws}</td><td className="text-right font-bold">{(x.pct * 100).toFixed(1)}</td><td className="text-right">{signed(x.scoreDiff)}</td></tr>)}</tbody>
          </table>
        </div></div>
        <SourceNote sources={[{ name: "PKL official team profiles (season-by-season records)", url: "https://www.prokabaddi.com/teams" }]} />
        <RecordNav current="best-team-performance" />
        <section className="mt-10"><h2 className="section-title">FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/records/best-team-performance/", title: EXTRA["best-team-performance"].title, description: EXTRA["best-team-performance"].desc }), faqLd(faq))} />
    </>
  );
}

function RecordNav({ current }: { current: string }) {
  const all: [string, string][] = [...Object.entries(RECORDS).map(([k, v]) => [k, v.short] as [string, string]), ["most-titles", "Most titles"], ["best-team-performance", "Best team performance"]];
  return (
    <nav aria-label="Other records" className="mt-10">
      <h2 className="text-lg font-extrabold">More PKL records</h2>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {all.filter(([k]) => k !== current).map(([k, l]) => <Link key={k} href={`/records/${k}/`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 hover:border-brand-500">{l}</Link>)}
      </div>
    </nav>
  );
}
