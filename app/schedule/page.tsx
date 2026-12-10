import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { getMatches, getSeasonFacts, getTeams } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { MatchList } from "@/components/MatchList";
import { PlaceholderSchedule } from "@/components/PlaceholderSchedule";
import { SourceNote } from "@/components/SourceNote";
import { InfoBadge, LabelLegend } from "@/components/InfoBadge";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqLd, graph, pageMeta, webPageLd } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "PKL Schedule 2027: Season 13 Status and Season 12 Fixtures",
  description: "Pro Kabaddi Season 13 schedule status (reported June–July 2027 window, fixtures not announced) and the complete Season 12 fixture list with dates, times in IST, venues and results.",
  path: "/schedule/",
});

export default async function SchedulePage() {
  const [matches, s13, teams, facts] = await Promise.all([getMatches(12), getMatches(13), getTeams(), getSeasonFacts()]);
  const teamOpts = teams.map((t) => ({ id: t.id, slug: t.slug, name: t.name }));
  const venues = [...new Set(matches.map((m) => m.venue?.name).filter(Boolean))];
  const faq = [
    { q: "When does PKL Season 13 start?", a: "No official start date has been announced. Media reports point to a June–July 2027 window, which is reported, not confirmed." },
    { q: "Has the PKL Season 13 schedule been released?", a: "No. Fixtures, venues and match timings for Season 13 have not been published by the league. We will add them here as soon as they are official." },
    { q: "Where were PKL Season 12 matches played?", a: `Season 12 was played in four cities: ${venues.join("; ")}.` },
    { q: "What time do PKL matches start?", a: "In Season 12, most match days had two games, at 8:00 pm and 9:00 pm IST. Eight days had three games, at 7:30 pm, 8:30 pm and 9:30 pm IST. Season 13 timings have not been announced." },
  ];
  return (
    <>
      <PageHeader title="PKL Schedule 2027: Season 13 Status and Season 12 Fixtures" eyebrow="Fixtures & timings"
        crumbs={[{ name: "Home", path: "/" }, { name: "Schedule", path: "/schedule/" }]}
        intro="The Season 13 fixture list has not been announced. Below is what is known so far, followed by the full Season 12 schedule with results." />
      <div className="container-x py-10">
        <section aria-labelledby="s13" className="card border-l-4 border-l-brand-500 p-6">
          <div className="flex items-start gap-3">
            <CalendarClock className="mt-1 h-6 w-6 shrink-0 text-brand-600" aria-hidden />
            <div className="min-w-0 flex-1">
              <h2 id="s13" className="text-xl font-extrabold">Season 13 Schedule: Awaiting Official Announcement</h2>
              <p className="mt-1 text-slate-600">No fixtures, venues or start date have been confirmed. We do not publish projected fixtures.</p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {facts.slice(0, 8).map((f) => (
                  <div key={f.key} className="rounded-xl bg-slate-50 p-3">
                    <dt className="flex items-center justify-between gap-2 text-[13px] text-slate-600">{f.label}<InfoBadge label={f.infoLabel} /></dt>
                    <dd className="mt-1 font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-4"><LabelLegend /><Link className="link text-sm" href="/seasons/season-13/">Full Season 13 tracker</Link></div>
            </div>
          </div>
        </section>

        {s13.length === 0 && <div className="mt-10"><PlaceholderSchedule /></div>}

        {s13.length > 0 && (
          <section aria-labelledby="s13-fixtures" className="mt-12">
            <h2 id="s13-fixtures" className="section-title">PKL Season 13 fixtures</h2>
            <p className="mt-2 text-slate-600">{s13.length} matches published by the league so far. All times are IST.</p>
            <div className="mt-5"><MatchList matches={s13} teams={teamOpts} /></div>
            <SourceNote sources={[{ name: "PKL official schedule, fixtures and results", url: "https://www.prokabaddi.com/schedule-fixtures-results" }]} />
          </section>
        )}

        <h2 className="section-title mt-12">PKL Season 12 schedule and results (2025)</h2>
        <p className="mt-2 text-slate-600">{matches.length} matches from 29 August to 31 October 2025. All times are IST. Select a match for its scorecard.</p>
        <div className="mt-5"><MatchList matches={matches} teams={teamOpts} /></div>
        <SourceNote sources={[{ name: "PKL official schedule, fixtures and results", url: "https://www.prokabaddi.com/schedule-fixtures-results" }]} />

        <section className="mt-12" aria-labelledby="faq"><h2 id="faq" className="section-title">Schedule FAQ</h2><div className="mt-4"><Faq items={faq} /></div></section>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/schedule/", title: "PKL Schedule", description: "Season 13 status and Season 12 fixtures." }), faqLd(faq))} />
    </>
  );
}
