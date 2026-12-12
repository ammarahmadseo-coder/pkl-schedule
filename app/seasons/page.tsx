import { Shield, Swords } from "lucide-react";
import Link from "next/link";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { getSeasons } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { InfoBadge } from "@/components/InfoBadge";
import { SourceNote } from "@/components/SourceNote";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Seasons: Every Champion and Final, 2014 to 2025",
  description: "Archive of all Pro Kabaddi League seasons: champions, runners-up, final scores, venues, top raiders and defenders from Season 1 (2014) to Season 12 (2025), plus Season 13 status.",
  path: "/seasons/",
});

export default async function SeasonsPage() {
  const seasons = (await getSeasons()).sort((a, b) => b.id - a.id);
  const s13 = seasons.find((s) => s.id === 13)!;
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
        <SourceNote sources={[{ name: "PKL official team profiles", url: "https://www.prokabaddi.com/teams" }, { name: "Wikipedia: Pro Kabaddi League", url: "https://en.wikipedia.org/wiki/Pro_Kabaddi_League" }]} />
      </div>
      <JsonLd data={graph(webPageLd({ path: "/seasons/", title: "PKL seasons archive", description: "All PKL seasons." }))} />
    </>
  );
}
