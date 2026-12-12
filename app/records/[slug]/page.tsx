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
import { STAT_GUIDES } from "@/lib/stat-guides";

const MILESTONES: Record<string, number[]> = {
  "player-raid-points": [1000, 500], "player-tackle-points": [300, 200], "super-10s": [50, 25],
  "high-5s": [20, 10], "player-super-raids": [25, 10], "player-super-tackles": [25, 15],
};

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
  const guide = STAT_GUIDES[r.cat];
  const marks = (MILESTONES[r.cat] ?? []).map((m) => ({ m, n: rows.filter((x) => x.value >= m).length }));
  const rate = rows.filter((x) => (x.matches ?? 0) >= 50).map((x) => ({ x, pm: x.value / (x.matches ?? 1) })).sort((p, q) => q.pm - p.pm).slice(0, 5);
  const s12lead = s12[0];
  const s12share = s12lead ? (s12lead.value / a.value) * 100 : 0;
  const s12InList = s12.filter((x) => x.player && rows.some((y) => y.playerId === x.player!.id)).length;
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
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {marks.length > 0 && (
            <section aria-labelledby="milestones">
              <h2 id="milestones" className="section-title">Milestone club</h2>
              <ul className="mt-4 space-y-2">
                {marks.map(({ m, n }) => (
                  <li key={m} className="card flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span>Players with {fmtVal(m)}+ {s.unit}</span><span className="font-display text-xl font-extrabold tabular-nums">{n}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[13px] text-slate-600">Counted from the official all-time top 50 to the end of Season 12.</p>
            </section>
          )}
          {rate.length > 0 && (
            <section aria-labelledby="rate">
              <h2 id="rate" className="section-title">Best rate per match</h2>
              <ol className="card mt-4 divide-y divide-slate-100">
                {rate.map(({ x, pm }, i) => (
                  <li key={x.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                    <span>{i + 1}. {x.player ? <Link className="font-semibold hover:text-brand-700" href={`/players/${x.player.slug}/`}>{x.playerName}</Link> : x.playerName} <span className="text-slate-500">· {x.matches} matches</span></span>
                    <span className="font-bold tabular-nums">{pm.toFixed(2)}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-[13px] text-slate-600">Players in the top 50 with at least 50 matches, ranked by {s.unit} per match.</p>
            </section>
          )}
        </div>
        {guide && (
          <section className="prose prose-slate mt-10 max-w-3xl" aria-labelledby="explained">
            <h2 id="explained">{r.short} explained</h2>
            <h3>What counts</h3><p>{guide.what}</p>
            <h3>How it is recorded</h3><p>{guide.how}</p>
            <h3>Why the record matters</h3><p>{guide.why}</p>
            <h3>Totals against rates</h3>
            <p>
              A career total rewards long careers as well as quality. {a.playerName} has played {a.matches} matches; the per-match list above shows who scored fastest among players with at least 50 matches.
              Read both lists together before calling one player the best.
            </p>
            {s12lead && (
              <>
                <h3>How Season 12 compares</h3>
                <p>
                  {s12lead.player?.name} led Season 12 with {fmtVal(s12lead.value)}, equal to {s12share.toFixed(1)}% of {a.playerName}&apos;s career record.
                  {" "}{s12InList} of the top {s12.length} Season 12 performers already appear in the all-time top 50.
                </p>
              </>
            )}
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
  const winners = tally.filter((x) => x.w.length);
  const multi = winners.filter((x) => x.w.length > 1);
  const margins = done.map((s) => { const m = /(\d+)\D+(\d+)/.exec(s.finalScore ?? ""); return m ? { s, d: Math.abs(+m[1] - +m[2]) } : null; }).filter(Boolean) as { s: (typeof done)[number]; d: number }[];
  const closest = [...margins].sort((p, q) => p.d - q.d)[0], widest = [...margins].sort((p, q) => q.d - p.d)[0];
  const maxF = Math.max(...tally.map((x) => x.f.length));
  const heartbreak = tally.filter((x) => x.f.length === maxF);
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
        <div className="prose prose-slate mt-10 max-w-3xl">
          <h2>What the title list tells us</h2>
          <p>
            {done.length} seasons have produced {winners.length} different champions. {multi.length > 0 && <>{multi.map((x) => `${x.t.name} (${x.w.length})`).join(", ")} {multi.length === 1 ? "is the only team" : "are the only teams"} to win the title more than once.</>}
            {" "}{none.length} of the {teams.length} current franchises are still waiting for a first title.
          </p>
          {closest && widest && (
            <p>
              The closest final was Season {closest.s.id} ({closest.s.year}), when {closest.s.champion?.name} beat {closest.s.runnerUp?.name} {closest.s.finalScore}, a margin of {closest.d} {closest.d === 1 ? "point" : "points"}.
              The most one-sided was Season {widest.s.id} ({widest.s.year}): {widest.s.champion?.name} won {widest.s.finalScore}, a {widest.d}-point margin.
            </p>
          )}
          {maxF > 1 && <p>Most finals lost: {heartbreak.map((x) => `${x.t.name} (Seasons ${x.f.join(" and ")})`).join(", ")}{heartbreak.length > 1 ? `, with ${maxF} each` : ""}.</p>}
          <p>Each season page has the full story of that campaign. See the <Link href="/seasons/">season-by-season guide</Link>, or compare teams on the <Link href="/records/best-team-performance/">best team performances</Link> page.</p>
        </div>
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
        <div className="prose prose-slate mb-10 max-w-3xl">
          <h2>How we rank team seasons</h2>
          <p>
            We use two measures from the official team records. <strong>Win rate</strong> is wins divided by all matches played that season, including playoffs. <strong>Score difference</strong> (SD) is
            points scored minus points conceded. Win rate shows how often a team won; SD shows by how much.
          </p>
          <p>
            By win rate, the best season belongs to {t.team.name} in Season {t.seasonId}, with {t.wins} wins from {t.matches} matches. {outcome(t.teamId, t.seasonId) ? `That season ended with the team as ${outcome(t.teamId, t.seasonId).toLowerCase()}.` : "That season did not end in a final appearance."}
            {" "}By score difference, {bySd[0].team.name} in Season {bySd[0].seasonId} lead with {signed(bySd[0].scoreDiff)}.
            {" "}Across all seasons, {at[0].team.name} have the best franchise win rate at {(at[0].pct * 100).toFixed(1)}%.
          </p>
        </div>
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
