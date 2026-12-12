import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllTimeLeaders, getLeaders } from "@/lib/queries";
import { Faq } from "@/components/Faq";
import { STAT_GUIDES } from "@/lib/stat-guides";
import { PageHeader } from "@/components/PageHeader";
import { TeamMark } from "@/components/TeamMark";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";
import { RECORDS, STAT, STAT_PAGES, fmtVal, rankTies } from "@/lib/stats";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => STAT_PAGES.map((category) => ({ category }));

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const s = STAT[category];
  if (!s) return {};
  return pageMeta({ title: `PKL Season 12 ${s.label.replace(/\b[a-z]/g, (c) => c.toUpperCase())}: Top 20`, description: `${s.label} in Pro Kabaddi League Season 12: official top 20 with teams and matches played. ${s.desc}`, path: `/stats/${category}/` });
}

export default async function StatCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const s = STAT[category];
  if (!s || !(STAT_PAGES as readonly string[]).includes(category)) notFound();
  const rows = rankTies(await getLeaders(12, category, 20));
  const lead = rows[0];
  // Plain-language summary computed from the leaderboard itself.
  const second = rows.find((r) => r.value < (lead?.value ?? 0));
  const teamCount = new Map<string, { name: string; slug: string; n: number }>();
  for (const r of rows) if (r.team) { const t = teamCount.get(r.team.slug) ?? { name: r.team.name, slug: r.team.slug, n: 0 }; t.n++; teamCount.set(r.team.slug, t); }
  const topTeam = [...teamCount.values()].sort((a, b) => b.n - a.n)[0];
  const record = Object.entries(RECORDS).find(([, v]) => v.cat === category);
  const guide = STAT_GUIDES[category];
  const isRate = !!guide?.rate;
  const allTime = (await getAllTimeLeaders(category, 50));
  const atLead = allTime[0];
  const s12InAllTime = rows.filter((r) => r.player && allTime.some((a) => a.playerId === r.player!.id)).length;
  const top10 = rows.slice(0, 10);
  const avg10 = top10.length ? top10.reduce((a, r) => a + r.value, 0) / top10.length : 0;
  const teams = [...teamCount.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  const small = rows.filter((r) => (r.matches ?? 99) < 10);
  const perMatch = (r: { value: number; matches: number | null }) => (r.matches ? (r.value / r.matches).toFixed(2) : "—");
  const title = s.label.toLowerCase();
  const faq = lead ? [
    { q: `Who topped the ${title} list in PKL Season 12?`, a: `${lead.player?.name}${lead.team ? ` of ${lead.team.name}` : ""} led with ${fmtVal(lead.value)} ${s.unit}${lead.matches ? ` from ${lead.matches} matches` : ""}, according to the official Season 12 statistics.` },
    ...(guide ? [{ q: `What does "${s.label.replace(/^(Most|Best|Top) /, "")}" mean in kabaddi?`, a: guide.what }] : []),
    ...(atLead ? [{ q: `Who leads this category in PKL history?`, a: `${atLead.playerName} leads the all-time list with ${fmtVal(atLead.value)}${atLead.matches ? ` from ${atLead.matches} matches` : ""}, counting all matches to the end of Season 12.` }] : []),
    { q: "Will this page show Season 13 statistics?", a: "Yes. Season 13 has not started. When it does, this leaderboard will switch to Season 13 figures from the official statistics." },
  ] : [];
  return (
    <>
      <PageHeader title={`PKL Season 12 ${s.label}`} eyebrow="Season 12 leaderboard"
        crumbs={[{ name: "Home", path: "/" }, { name: "Stats", path: "/stats/" }, { name: s.label, path: `/stats/${category}/` }]}
        intro={`${s.desc} ${lead ? `${lead.player?.name} led Season 12 with ${fmtVal(lead.value)} ${s.unit}.` : ""}`} />
      <div className="container-x py-10">
        {lead && (
          <dl className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="card p-4"><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Leader</dt><dd className="mt-1 font-display text-2xl font-extrabold tabular-nums">{fmtVal(lead.value)}</dd><dd className="text-sm text-slate-600">{lead.player?.name}</dd></div>
            <div className="card p-4"><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Gap to next</dt><dd className="mt-1 font-display text-2xl font-extrabold tabular-nums">{second ? fmtVal(Number((lead.value - second.value).toFixed(2))) : "0"}</dd><dd className="text-sm text-slate-600">{second ? `over ${rows.filter((r) => r.value === second.value).map((r) => r.player?.name).join(" & ")}` : "shared lead"}</dd></div>
            <div className="card p-4"><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Top-10 average</dt><dd className="mt-1 font-display text-2xl font-extrabold tabular-nums">{avg10.toFixed(isRate || avg10 % 1 ? 2 : 0)}</dd><dd className="text-sm text-slate-600">{s.unit}</dd></div>
            <div className="card p-4"><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Teams in top 20</dt><dd className="mt-1 font-display text-2xl font-extrabold tabular-nums">{teams.length}</dd><dd className="text-sm text-slate-600">of 12</dd></div>
          </dl>
        )}
        <div className="card overflow-hidden">
          <div className="table-scroll">
            <table className="data-table min-w-[520px]">
              <caption className="sr-only">{s.label}, PKL Season 12, top 20</caption>
              <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Team</th><th scope="col" className="text-right">Matches</th><th scope="col" className="text-right">{s.unit}</th>{!isRate && <th scope="col" className="text-right">Per match</th>}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="font-bold text-slate-500">{r.pos}</td>
                    <td>{r.player ? <Link href={`/players/${r.player.slug}/`} className="font-semibold hover:text-brand-700">{r.player.name}</Link> : "—"}</td>
                    <td>{r.team && <Link href={`/teams/${r.team.slug}/`} className="flex items-center gap-2 hover:text-brand-700"><TeamMark team={r.team} size={22} />{r.team.name}</Link>}</td>
                    <td className="text-right">{r.matches ?? "—"}</td>
                    <td className="text-right font-display font-extrabold tabular">{fmtVal(r.value)}</td>
                    {!isRate && <td className="text-right tabular-nums text-slate-600">{perMatch(r)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {lead && (
          <section className="mt-8 max-w-3xl" aria-labelledby="summary">
            <h2 id="summary" className="section-title">What the Season 12 numbers show</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-800">
              <li>{lead.player?.name}{lead.team ? ` (${lead.team.name})` : ""} finished first with {fmtVal(lead.value)} {s.unit}{lead.matches ? ` from ${lead.matches} matches` : ""}.</li>
              {second && <li>The next best total was {fmtVal(second.value)}, by {rows.filter((r) => r.value === second.value).map((r) => r.player?.name).join(" and ")}: a gap of {fmtVal(Number((lead.value - second.value).toFixed(2)))}.</li>}
              {topTeam && topTeam.n > 1 && <li><Link className="link" href={`/teams/${topTeam.slug}/`}>{topTeam.name}</Link> had the most players in this top 20 ({topTeam.n}).</li>}
              <li>{s.desc} The terms are explained in our <Link className="link" href="/kabaddi-scoring-system/">kabaddi scoring guide</Link> and <Link className="link" href="/kabaddi-terms/">kabaddi glossary</Link>.</li>
              {record && <li>For the league&apos;s all-time leaders across Seasons 1–12, see <Link className="link" href={`/records/${record[0]}/`}>{record[1].title.toLowerCase().replace("pkl", "PKL")}</Link>.</li>}
            </ul>
          </section>
        )}
        {isRate && small.length > 0 && (
          <p className="mt-6 max-w-3xl rounded-lg border-l-4 border-amber-400 bg-amber-50 p-4 text-sm text-slate-800">
            <strong>Small-sample note:</strong> {small.length} {small.length === 1 ? "player" : "players"} in this top 20 played fewer than 10 matches
            ({small.slice(0, 4).map((r) => `${r.player?.name} – ${r.matches}`).join(", ")}{small.length > 4 ? ", …" : ""}). Rates and averages from a few matches can be much higher than a full season would produce.
          </p>
        )}
        {guide && (
          <section className="prose prose-slate mt-10 max-w-3xl" aria-labelledby="guide">
            <h2 id="guide">Understanding {title}</h2>
            <h3>What it measures</h3><p>{guide.what}</p>
            <h3>How it is counted</h3><p>{guide.how}</p>
            <h3>Why it matters</h3><p>{guide.why}</p>
            <h3>How to read this leaderboard</h3><p>{guide.read}</p>
          </section>
        )}
        {teams.length > 0 && (
          <section className="mt-10 max-w-3xl" aria-labelledby="by-team">
            <h2 id="by-team" className="section-title">Top 20 by team</h2>
            <p className="mt-2 text-slate-600">How many players each team placed in this Season 12 top 20.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {teams.map((t) => (
                <li key={t.slug} className="card flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <Link href={`/teams/${t.slug}/`} className="link font-semibold">{t.name}</Link>
                  <span className="tabular-nums font-bold">{t.n} {t.n === 1 ? "player" : "players"}</span>
                </li>
              ))}
            </ul>
            {teams.length < 12 && <p className="mt-3 text-sm text-slate-600">{12 - teams.length} {12 - teams.length === 1 ? "team has" : "teams have"} no player in this top 20.</p>}
          </section>
        )}
        {atLead && lead && (
          <section className="prose prose-slate mt-10 max-w-3xl" aria-labelledby="all-time">
            <h2 id="all-time">Season 12 against PKL history</h2>
            <p>
              The all-time leader in this category is {atLead.player ? <Link href={`/players/${atLead.player.slug}/`}>{atLead.playerName}</Link> : atLead.playerName} with {fmtVal(atLead.value)}{atLead.matches ? ` from ${atLead.matches} matches` : ""}, counting all matches to the end of Season 12.
              {" "}{lead.player?.name}&apos;s Season 12 total of {fmtVal(lead.value)} is {((lead.value / atLead.value) * 100).toFixed(1)}% of that career figure.
              {" "}{s12InAllTime} of the {rows.length} players on this Season 12 list also appear in the all-time top {allTime.length}.
            </p>
            {record && <p>See the full list on <Link href={`/records/${record[0]}/`}>{record[1].title.replace("in PKL History", "in PKL history")}</Link>.</p>}
          </section>
        )}
        {faq.length > 0 && (
          <section className="mt-10 max-w-3xl" aria-labelledby="faq"><h2 id="faq" className="section-title">FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
        )}
        <SourceNote sources={[{ name: "PKL official statistics", url: "https://www.prokabaddi.com/stats" }]} />
        <nav aria-label="Other leaderboards" className="mt-10">
          <h2 className="text-lg font-extrabold">Other Season 12 leaderboards</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {STAT_PAGES.filter((c) => c !== category).map((c) => <Link key={c} href={`/stats/${c}/`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 hover:border-brand-500">{STAT[c].label}</Link>)}
            <Link href="/records/" className="rounded-full bg-navy-900 px-3 py-1.5 text-white">All-time records</Link>
          </div>
        </nav>
      </div>
      <JsonLd data={graph(webPageLd({ path: `/stats/${category}/`, title: `PKL Season 12 ${s.label}`, description: s.desc }), ...(faq.length ? [faqLd(faq)] : []))} />
    </>
  );
}
