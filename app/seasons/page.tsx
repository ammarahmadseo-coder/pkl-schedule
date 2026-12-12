import { Shield, Swords } from "lucide-react";
import Link from "next/link";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { getSeasons } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { InfoBadge } from "@/components/InfoBadge";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Seasons: Every Champion and Final, 2014 to 2025",
  description: "Archive of all Pro Kabaddi League seasons: champions, runners-up, final scores, venues, top raiders and defenders from Season 1 (2014) to Season 12 (2025), plus Season 13 status.",
  path: "/seasons/",
});

export default async function SeasonsPage() {
  const seasons = (await getSeasons()).sort((a, b) => b.id - a.id);
  const s13 = seasons.find((s) => s.id === 13)!;
  const done = seasons.filter((s) => s.championId).sort((a, b) => a.id - b.id);
  const champs = new Map<string, number[]>();
  for (const s of done) champs.set(s.champion!.name, [...(champs.get(s.champion!.name) ?? []), s.id]);
  const multi = [...champs.entries()].filter(([, v]) => v.length > 1);
  const raiders = new Map<string, number[]>();
  for (const s of done) if (s.topRaider) raiders.set(s.topRaider, [...(raiders.get(s.topRaider) ?? []), s.id]);
  const repeatRaiders = [...raiders.entries()].filter(([, v]) => v.length > 1);
  const defenders = new Map<string, number[]>();
  for (const s of done) if (s.topDefender) defenders.set(s.topDefender, [...(defenders.get(s.topDefender) ?? []), s.id]);
  const repeatDef = [...defenders.entries()].filter(([, v]) => v.length > 1);
  const eight = done.filter((s) => s.teamsCount === 8).length;
  const faq = [
    { q: "How many PKL seasons have been played?", a: `${done.length}. Season 1 was played in 2014 and Season 12 in 2025. Season 13 has not started.` },
    { q: "Which teams have won the PKL more than once?", a: multi.length ? multi.map(([n, v]) => `${n} (Seasons ${v.join(", ")})`).join("; ") + "." : "None." },
    { q: "Why were there two seasons in 2016?", a: "The league played Season 3 from January to March 2016 and Season 4 from June to July 2016." },
    { q: "When did the PKL grow to 12 teams?", a: "In Season 5 (2017). The first four seasons had eight teams." },
  ];
  return (
    <>
      <PageHeader title="PKL Seasons: Champions and Finals, Season 1 to Season 12" eyebrow="Season archive"
        crumbs={[{ name: "Home", path: "/" }, { name: "Seasons", path: "/seasons/" }]}
        intro="Twelve seasons of the Pro Kabaddi League, from the 2014 launch to Dabang Delhi K.C.'s second title in 2025." />
      <div className="container-x py-10">
        <Link href="/seasons/season-13/" className="card card-hover mb-8 flex flex-wrap items-center gap-3 border-l-4 border-l-brand-500 p-5">
          <span className="text-lg font-extrabold">Season 13 ({s13.year})</span><InfoBadge label="REPORTED" />
          <span className="text-slate-600">Expected June–July 2027. Dates, auction and fixtures not announced.</span>
          <span className="ml-auto font-semibold text-brand-700">Open tracker →</span>
        </Link>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {seasons.filter((s) => s.id !== 13).map((s) => (
            <Link key={s.id} href={`/seasons/${s.slug}/`} className="card card-hover p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Season {s.id} · {s.year}</p>
              <p className="mt-2 text-xl font-extrabold">{s.champion && <TeamName name={s.champion.name} slug={s.champion.slug} link={false} size={28} />}</p>
              <p className="text-sm text-slate-600">beat {s.runnerUp && <TeamName name={s.runnerUp.name} slug={s.runnerUp.slug} link={false} size={18} />} <span className="font-semibold tabular">{s.finalScore}</span></p>
              <dl className="mt-4 divide-y divide-dashed divide-slate-200 rounded-xl bg-slate-50/80 px-3 text-sm ring-1 ring-inset ring-slate-200">
                <div className="flex items-center gap-2 py-2"><Swords aria-hidden className="h-4 w-4 shrink-0 text-brand-600" /><dt className="text-[13px] text-slate-600">Top raider</dt><dd className="ml-auto text-right font-semibold">{s.topRaider}</dd></div>
                <div className="flex items-center gap-2 py-2"><Shield aria-hidden className="h-4 w-4 shrink-0 text-navy-600" /><dt className="text-[13px] text-slate-600">Top defender</dt><dd className="ml-auto text-right font-semibold">{s.topDefender}</dd></div>
              </dl>
            </Link>
          ))}
        </div>
        <section className="prose prose-slate mt-12 max-w-3xl" aria-labelledby="overview">
          <h2 id="overview">Twelve seasons at a glance</h2>
          <p>
            The league has crowned {champs.size} different champions in {done.length} seasons. {multi.map(([n, v]) => `${n} won in Seasons ${v.join(" and ")}`).join("; ")}.
            The first {eight} seasons had eight teams; from Season 5 the league expanded to twelve.
          </p>
          <h3>How the format changed</h3>
          <ul>
            <li><strong>Seasons 1–4 (2014–2016):</strong> eight teams, a double round-robin league, semi-finals, a third-place match and a final.</li>
            <li><strong>Seasons 5–6 (2017–2019):</strong> twelve teams in two zones, followed by a playoff stage.</li>
            <li><strong>Seasons 7–11 (2019–2024):</strong> a single twelve-team league and a six-team playoff. Season 8 was played in one bio-secure venue in Bengaluru without spectators.</li>
            <li><strong>Season 12 (2025):</strong> 18 league matches per team, tie-breakers instead of tied results, and an eight-team playoff with play-ins.</li>
          </ul>
          {(repeatRaiders.length > 0 || repeatDef.length > 0) && (
            <>
              <h3>Players who led a season more than once</h3>
              <ul>
                {repeatRaiders.map(([n, v]) => <li key={n}><strong>{n}</strong> was the top raider in Seasons {v.join(", ")}.</li>)}
                {repeatDef.map(([n, v]) => <li key={n}><strong>{n}</strong> was the top defender in Seasons {v.join(", ")}.</li>)}
              </ul>
            </>
          )}
          <p>Each season page has the final, the format and every team&apos;s record. For titles by team, see <Link href="/records/most-titles/">most PKL titles</Link>.</p>
        </section>
        <section className="mt-10 max-w-3xl" aria-labelledby="faq"><h2 id="faq" className="section-title">Seasons FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
        <SourceNote sources={[{ name: "PKL official team profiles", url: "https://www.prokabaddi.com/teams" }, { name: "Wikipedia: Pro Kabaddi League", url: "https://en.wikipedia.org/wiki/Pro_Kabaddi_League" }]} />
      </div>
      <JsonLd data={graph(webPageLd({ path: "/seasons/", title: "PKL seasons archive", description: "All PKL seasons." }), faqLd(faq))} />
    </>
  );
}
