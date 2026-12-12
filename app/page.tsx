import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity, ArrowRight, CalendarDays, CalendarClock, Gavel, Hash, History, ListOrdered, Newspaper,
  Shield, Target, Trophy, Tv, Users, Swords, Sparkles,
} from "lucide-react";
import {
  getAnnouncements, getArticles, getLeaders, getPage, getSeasonFacts, getSeasons, getStandings, getTeams,
} from "@/lib/queries";
import { sections, asFaq } from "@/lib/content";
import { Prose } from "@/components/Prose";
import { Logo } from "@/components/Logo";
import { InfoBadge, LabelLegend } from "@/components/InfoBadge";
import { StatCard } from "@/components/Stat";
import { StatPanel } from "@/components/StatPanel";
import { StandingsTable } from "@/components/StandingsTable";
import { TeamMark } from "@/components/TeamMark";
import { TeamName } from "@/components/TeamName";
import { PlaceholderSchedule } from "@/components/PlaceholderSchedule";
import { BannerImage } from "@/components/BannerImage";
import { bannerFor } from "@/lib/banners";

const homeBanner = bannerFor("/");
import { Leaderboard } from "@/components/Leaderboard";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SourceNote } from "@/components/SourceNote";
import { ArticleCard } from "@/components/ArticleCard";
import { faqLd, graph, orgLd, pageMeta, webPageLd, websiteLd } from "@/lib/seo";
import { fmtDate } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata() {
  const page = await getPage("home");
  return pageMeta({ title: page?.seoTitle ?? "PKL Schedule 2027", description: page?.metaDescription ?? "", path: "/" });
}

function SectionHead({ id, eyebrow, title, icon: Icon, action }: { id: string; eyebrow: string; title: string; icon: React.ComponentType<{ className?: string }>; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow flex items-center gap-1.5"><Icon className="h-4 w-4" />{eyebrow}</p>
        <h2 id={id} className="section-title mt-1 scroll-mt-24">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export default async function Home() {
  const [page, facts, updates, teams, standings, seasons, raiders, defenders, super10, high5, superRaids, superTackles, totalPts, sRaids, sTackles, news] =
    await Promise.all([
      getPage("home"), getSeasonFacts(), getAnnouncements(6), getTeams(), getStandings(12), getSeasons(),
      getLeaders(12, "player-raid-points", 5), getLeaders(12, "player-tackle-points", 5), getLeaders(12, "super-10s", 5),
      getLeaders(12, "high-5s", 5), getLeaders(12, "player-super-raids", 5), getLeaders(12, "player-super-tackles", 5),
      getLeaders(12, "player-total-points", 5), getLeaders(12, "player-successful-raids", 5), getLeaders(12, "player-successful-tackles", 5),
      getArticles({ take: 6 }),
    ]);
  if (!page) notFound();
  const s = sections(page.body);
  const teamIntros = (s.teamintros ?? "").split(/^### /m).slice(1).flatMap((blk) => {
    const [head, ...rest] = blk.split("\n");
    const team = teams.find((t) => t.name === head.trim());
    return team ? [{ team, md: rest.join("\n").trim() }] : [];
  });
  const faq = asFaq(page.faq);
  const fact = (k: string) => facts.find((f) => f.key === k);
  const completed = seasons.filter((x) => x.status === "COMPLETED");
  const s12 = completed.find((x) => x.id === 12)!;
  const titleCount = teams.map((t) => ({ team: t, seasons: completed.filter((x) => x.championId === t.id).map((x) => x.id), finals: completed.filter((x) => x.runnerUpId === t.id).length }))
    .sort((a, b) => b.seasons.length - a.seasons.length || b.finals - a.finals || a.team.name.localeCompare(b.team.name));
  const posByTeam = new Map(standings.map((r) => [r.teamId, r.position]));

  const window = fact("window");
  const toc = [
    ["season-13", "Season 13 update"], ["schedule", "Upcoming schedule"], ["teams", "All 12 teams"], ["standings", "Season 12 standings"],
    ["champions", "Season 12 champions"], ["top-players", "Top players"], ["history", "Championship history"], ["points-system", "Points system"],
    ["how-pkl-works", "How PKL works"], ["team-guide", "Team guide"], ["season-history", "Seasons 1–12"], ["auction", "Auction"],
    ["where-to-watch", "Where to watch"], ["news", "Latest news"], ["faq", "FAQ"], ["about", "About"],
  ];

  return (
    <>
      {/* 1. HERO */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white text-slate-950" aria-labelledby="page-title">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(244,119,33,0.12),transparent_55%),radial-gradient(ellipse_at_0%_100%,rgba(241,245,249,1),transparent_60%)]" />
        <div className="container-x relative grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              <Activity className="h-3.5 w-3.5" /> Season 13 Schedule: Awaiting Official Announcement
            </p>
            <h1 id="page-title" className="mt-5 text-3xl font-extrabold leading-[1.1] text-slate-950 sm:text-4xl lg:text-5xl">{page.title}</h1>
            <div className="mt-5 max-w-2xl text-base leading-7 text-slate-800 sm:text-lg"><Prose md={s.hero} className="prose-p:text-slate-800" /></div>
            <StatPanel text cols={2} className="mt-6 max-w-xl" label="Season 13 at a glance" items={[
              { label: "Reported window", icon: <CalendarClock aria-hidden />, value: <span className="flex flex-wrap items-center gap-2">{window?.value ?? "June–July 2027"} <InfoBadge label="REPORTED" /></span> },
              { label: "Defending champions", icon: <Trophy aria-hidden />, value: s12.champion ? <TeamName name={s12.champion.name} slug={s12.champion.slug} size={22} /> : "—" },
            ]} />
            <div className="mt-7 grid max-w-xl grid-cols-2 gap-3 [&>a]:justify-center">
              <Link href="/schedule/" className="btn-primary"><CalendarDays className="h-4 w-4" />View Schedule</Link>
              <Link href="/teams/" className="btn-ghost"><Users className="h-4 w-4" />View Teams</Link>
              <Link href="/points-table/" className="btn-ghost"><ListOrdered className="h-4 w-4" />View Points Table</Link>
              <Link href="/news/" className="btn-ghost"><Newspaper className="h-4 w-4" />Latest News</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xl">
            {homeBanner ? <BannerImage banner={homeBanner} priority /> : <div className="flex justify-center drop-shadow-2xl"><Logo height={170} priority={false} /></div>}
            <p className="mt-6 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">The 12 Pro Kabaddi League teams</p>
            <ul className="mt-3 grid grid-cols-6 gap-2 sm:gap-3">
              {teams.map((t) => (
                <li key={t.id}>
                  <Link href={`/teams/${t.slug}/`} title={t.name} className="block rounded-xl transition hover:-translate-y-0.5 focus-visible:-translate-y-0.5">
                    <TeamMark team={t} size={64} decorative={false} fluid />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. QUICK INFO */}
      <section className="container-x -mt-6 relative z-10" aria-label="Quick tournament information">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard icon={CalendarDays} label="Current season" value="Season 13 (upcoming)" note="Season 12 completed Oct 31, 2025" badge={<InfoBadge label="CONFIRMED" />} />
          <StatCard icon={Users} label="Number of teams" value="12 franchises" note="No change announced for Season 13" badge={<InfoBadge label="EXPECTED" />} />
          <StatCard icon={Trophy} label="Defending champions" value={s12.champion && <TeamName name={s12.champion.name} slug={s12.champion.slug} size={26} />} note="Won Season 12 final 31–28" />
          <StatCard icon={History} label="Previous season" value="Season 12 (2025)" note="117 matches in 4 host cities" />
          <StatCard icon={CalendarClock} label="Expected Season 13 window" value={window?.value ?? "June–July 2027"} note="Media report, not official" badge={<InfoBadge label="REPORTED" />} />
          <StatCard icon={Gavel} label="Auction status" value={fact("auction")?.value ?? "Not announced"} note="Reported Oct 2026 window passed" />
          <StatCard icon={CalendarDays} label="Schedule status" value={fact("schedule")?.value ?? "Awaiting official announcement"} />
          <StatCard icon={Swords} label="Last completed final" value={`${s12.champion?.shortName} ${s12.finalScore} ${s12.runnerUp?.shortName}`} note={`${fmtDate(s12.finalDate)} · ${s12.finalVenue}`} />
        </div>
      </section>

      <div className="container-x mt-10">
        <nav aria-label="On this page" className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">On this page</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {toc.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-navy-800 hover:text-brand-700">{label}</a></li>)}
          </ul>
        </nav>
      </div>

      {/* 3. SEASON 13 UPDATES */}
      <section className="container-x section" aria-labelledby="season-13">
        <div className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-brand-50">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="eyebrow flex items-center gap-1.5"><Sparkles className="h-4 w-4" />Season 13 update</p>
              <h2 id="season-13" className="section-title mt-1 scroll-mt-24">PKL Season 13 Expected in June–July 2027</h2>
              <div className="mt-4"><Prose md={s.season13} /></div>
              <div className="mt-5"><LabelLegend /></div>
            </div>
            <div>
              <h3 className="text-lg font-extrabold">Latest PKL 13 updates</h3>
              <ol className="mt-3 space-y-3">
                {updates.map((u) => (
                  <li key={u.id} className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-600">
                      <time dateTime={u.date.toISOString()}>{fmtDate(u.date)}</time> · <span>{u.category}</span> <InfoBadge label={u.label} />
                    </div>
                    <h4 className="mt-1.5 text-sm font-bold leading-snug">{u.title}</h4>
                  </li>
                ))}
              </ol>
              <Link href="/seasons/season-13/" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">Full Season 13 update tracker <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SCHEDULE */}
      <section className="container-x section pt-0" aria-labelledby="schedule">
        <SectionHead id="schedule" eyebrow="Schedule" title="Upcoming PKL Schedule" icon={CalendarDays} />
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="card flex flex-col justify-center border-dashed p-6 text-center">
            <CalendarClock className="mx-auto h-10 w-10 text-slate-500" />
            <p className="mt-3 text-lg font-extrabold">Official PKL Season 13 fixtures have not yet been announced.</p>
            <p className="mt-2 text-sm text-slate-600">Status: <strong>Awaiting official announcement</strong> · last checked {fmtDate(new Date("2026-12-10"))}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/results/" className="btn-primary">Browse Season 12 fixtures &amp; results</Link>
              <Link href="/schedule/" className="btn-outline">Schedule page</Link>
            </div>
          </div>
          <Prose md={s.schedule} />
        </div>
        <div className="mt-8"><PlaceholderSchedule rows={6} /></div>
      </section>

      {/* 5. TEAMS */}
      <section className="bg-white section" aria-labelledby="teams">
        <div className="container-x">
          <SectionHead id="teams" eyebrow="Franchises" title="All 12 Pro Kabaddi Teams" icon={Users} action={<Link href="/teams/" className="btn-outline">All team pages <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="max-w-3xl"><Prose md={s.teams} /></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {teams.map((t) => (
              <article key={t.id} className="card card-hover flex flex-col p-5">
                <div className="flex items-center gap-3">
                  <TeamMark team={t} size={48} />
                  <div>
                    <h3 className="text-base font-extrabold leading-tight">{t.name}</h3>
                    <p className="text-[13px] text-slate-600">{t.city}{t.state && t.state !== t.city ? `, ${t.state}` : ""}</p>
                  </div>
                </div>
                <dl className="mt-4 flex items-stretch overflow-hidden rounded-xl border border-slate-200 text-xs">
                  <div className={`flex flex-1 items-center gap-2 px-3 py-2 ${t.titles ? "bg-[linear-gradient(135deg,#fef3c7,#fff)]" : "bg-slate-50"}`}>
                    <Trophy aria-hidden className={`h-4 w-4 shrink-0 ${t.titles ? "text-amber-600" : "text-slate-400"}`} />
                    <div><dt className="font-semibold uppercase tracking-wide text-[10px] text-slate-600">PKL titles</dt><dd className="font-display text-lg font-extrabold leading-none tabular">{t.titles}</dd></div>
                  </div>
                  <div className="flex flex-1 items-center gap-2 border-l border-slate-200 px-3 py-2">
                    <ListOrdered aria-hidden className="h-4 w-4 shrink-0 text-brand-600" />
                    <div><dt className="font-semibold uppercase tracking-wide text-[10px] text-slate-600">S12 league</dt><dd className="font-display text-lg font-extrabold leading-none tabular">{posByTeam.get(t.id) ? `#${posByTeam.get(t.id)}` : "—"}</dd></div>
                  </div>
                </dl>
                <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{t.summary}</p>
                <Link href={`/teams/${t.slug}/`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline" aria-label={`View Team Details: ${t.name}`}>View Team Details <ArrowRight className="h-4 w-4" /></Link>
              </article>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-slate-600">Team logos belong to their franchises and are shown only to identify each team. PKL Schedule is not affiliated with any team or the league.</p>
        </div>
      </section>

      {/* 6. STANDINGS */}
      <section className="container-x section" aria-labelledby="standings">
        <SectionHead id="standings" eyebrow="Points table" title="Season 12 Final Standings" icon={ListOrdered}
          action={<Link href="/points-table/" className="btn-outline">Full points table <ArrowRight className="h-4 w-4" /></Link>} />
        <p className="mb-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">These are the final Season 12 (2025) league standings, not Season 13 standings. Season 13 has not started.</p>
        <StandingsTable rows={standings} compact caption="Pro Kabaddi League Season 12 final league standings" />
        <SourceNote sources={[{ name: "Pro Kabaddi League official standings", url: "https://www.prokabaddi.com/standings" }]} />
        <div className="mt-8 gap-10 lg:columns-2 [&_p]:break-inside-avoid"><Prose md={s.standings} /></div>
      </section>

      {/* 7. CHAMPIONS */}
      <section className="section border-y border-slate-200 bg-white" aria-labelledby="champions">
        <div className="container-x grid items-start gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-8 text-slate-950">
            <Trophy aria-hidden className="absolute -right-6 -top-6 h-40 w-40 text-brand-500/15" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">PKL Season 12 Champions</p>
            {s12.champion && <div className="mt-4 flex items-center gap-4"><TeamMark team={s12.champion} size={72} decorative={false} /><p className="font-display text-3xl font-extrabold">{s12.champion.name}</p></div>}
            <p className="mt-6 font-display text-6xl font-extrabold tabular text-brand-600">{s12.finalScore}</p>
            <p className="mt-2 text-sm text-slate-700">vs {s12.runnerUp && <TeamName name={s12.runnerUp.name} slug={s12.runnerUp.slug} size={20} className="font-semibold text-slate-950" />} (runner-up)</p>
            <dl className="mt-6 space-y-1 text-sm text-slate-800">
              <div><dt className="inline font-semibold">Date: </dt><dd className="inline">{fmtDate(s12.finalDate, { day: "numeric", month: "long", year: "numeric" })}</dd></div>
              <div><dt className="inline font-semibold">Venue: </dt><dd className="inline">{s12.finalVenue}</dd></div>
              <div><dt className="inline font-semibold">Title count: </dt><dd className="inline">2nd (also Season 8)</dd></div>
            </dl>
          </div>
          <div>
            <p className="eyebrow">Champions</p>
            <h2 id="champions" className="section-title mt-1">PKL Season 12 Champions: Dabang Delhi K.C.</h2>
            <div className="mt-4"><Prose md={s.champion} className="prose-p:text-slate-800" /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/news/dabang-delhi-win-pkl-season-12-final-report/" className="btn-primary">Read the full Season 12 final report</Link>
              <Link href="/seasons/season-12/" className="btn-ghost">Season 12 archive</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. TOP PLAYERS */}
      <section className="container-x section" aria-labelledby="top-players">
        <SectionHead id="top-players" eyebrow="Statistics" title="Top Players of Season 12" icon={Target} action={<Link href="/stats/" className="btn-outline">Statistics hub <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid gap-4 md:grid-cols-2">
          {raiders[0] && <StatCard icon={Target} label="Top raider" value={<Link className="hover:text-brand-700" href={`/players/${raiders[0].player?.slug}/`}>{raiders[0].player?.name} – {raiders[0].value} raid points</Link>} note={raiders[0].team && <TeamName name={raiders[0].team.name} slug={raiders[0].team.slug} size={18} />} />}
          {defenders[0] && <StatCard icon={Shield} label="Top defender" value={<Link className="hover:text-brand-700" href={`/players/${defenders[0].player?.slug}/`}>{defenders[0].player?.name} – {defenders[0].value} tackle points</Link>} note={defenders[0].team && <TeamName name={defenders[0].team.name} slug={defenders[0].team.slug} size={18} />} />}
        </div>
        <div className="mt-6 gap-10 lg:columns-2 [&_p]:break-inside-avoid"><Prose md={s.topplayers} /></div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Leaderboard title="Top five raiders" rows={raiders} unit="raid pts" href="/records/most-raid-points/" />
          <Leaderboard title="Top five defenders" rows={defenders} unit="tackle pts" href="/records/most-tackle-points/" />
          <Leaderboard title="Most Super 10s" rows={super10} unit="Super 10s" href="/records/most-super-10s/" />
          <Leaderboard title="Most High 5s" rows={high5} unit="High 5s" href="/records/most-high-5s/" />
          <Leaderboard title="Most Super Raids" rows={superRaids} unit="Super Raids" href="/records/most-super-raids/" />
          <Leaderboard title="Most Super Tackles" rows={superTackles} unit="Super Tackles" href="/records/most-super-tackles/" />
          <Leaderboard title="Most total points" rows={totalPts} unit="points" href="/stats/" />
          <Leaderboard title="Most successful raids" rows={sRaids} unit="raids" href="/stats/" />
          <Leaderboard title="Most successful tackles" rows={sTackles} unit="tackles" href="/stats/" />
        </div>
        <SourceNote sources={[{ name: "Pro Kabaddi League official stats, Season 12", url: "https://www.prokabaddi.com/stats" }]} />
      </section>

      {/* 9. HISTORY */}
      <section className="bg-white section" aria-labelledby="history">
        <div className="container-x">
          <SectionHead id="history" eyebrow="Roll of honour" title="PKL Championship History" icon={Trophy} action={<Link href="/seasons/" className="btn-outline">Season archive <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div className="card overflow-hidden">
              <div className="table-scroll">
                <table className="data-table min-w-[620px]">
                  <caption className="sr-only">Pro Kabaddi League champions and runners-up, Seasons 1 to 12</caption>
                  <thead><tr><th scope="col">Season</th><th scope="col">Year</th><th scope="col">Champion</th><th scope="col" className="text-center">Final</th><th scope="col">Runner-up</th></tr></thead>
                  <tbody>
                    {completed.map((x) => (
                      <tr key={x.id}>
                        <td><Link href={`/seasons/${x.slug}/`} className="font-semibold hover:text-brand-700">Season {x.id}</Link></td>
                        <td>{x.year}</td>
                        <td>{x.champion && <TeamName name={x.champion.name} slug={x.champion.slug} className="font-semibold" />}</td>
                        <td className="text-center font-bold">{x.finalScore}</td>
                        <td>{x.runnerUp && <TeamName name={x.runnerUp.name} slug={x.runnerUp.slug} />}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-extrabold">Championship leaderboard</h3>
              <ol className="mt-3 space-y-2">
                {titleCount.map(({ team, seasons: won, finals }) => (
                  <li key={team.id} className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-2">
                    <TeamMark team={team} size={28} />
                    <Link href={`/teams/${team.slug}/`} className="flex-1 text-sm font-semibold hover:text-brand-700">{team.name}</Link>
                    <span className="text-[13px] text-slate-600">{won.length ? `S${won.join(", S")}` : finals ? `${finals} final${finals > 1 ? "s" : ""}` : "—"}</span>
                    <span className="w-6 text-right font-display text-lg font-extrabold">{won.length}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <SourceNote sources={[{ name: "Pro Kabaddi League official team profiles (titles won)", url: "https://www.prokabaddi.com/teams" }, { name: "Wikipedia – Pro Kabaddi League (finals table)", url: "https://en.wikipedia.org/wiki/Pro_Kabaddi_League" }]} />
          <div className="mt-8 gap-10 lg:columns-2 [&_p]:break-inside-avoid"><Prose md={s.history} /></div>
        </div>
      </section>

      {/* 10 + 11. POINTS & HOW IT WORKS */}
      <section className="container-x section grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div aria-labelledby="points-system" className="lg:sticky lg:top-24 lg:self-start">
          <SectionHead id="points-system" eyebrow="Format" title="PKL Points System" icon={Hash} />
          <Prose md={s.points} />
        </div>
        <div aria-labelledby="how-pkl-works">
          <SectionHead id="how-pkl-works" eyebrow="For new fans" title="How Pro Kabaddi Works" icon={Activity} />
          <Prose md={s.howitworks} />
        </div>
      </section>

      {/* 12. TEAM INTRODUCTIONS */}
      <section className="bg-white section" aria-labelledby="team-guide">
        <div className="container-x">
          <SectionHead id="team-guide" eyebrow="Team guide" title="All 12 Team Introductions" icon={Users} />
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {teamIntros.map(({ team, md }) => (
              <article key={team.id} className="flex gap-4">
                <TeamMark team={team} size={56} decorative={false} />
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-extrabold"><Link href={`/teams/${team.slug}/`} className="hover:text-brand-700">{team.name}</Link></h3>
                  <Prose md={md} className="mt-1" />
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600">Every franchise has a dedicated page with its history, official Season 12 squad, results and head-to-head record. Start with the <Link className="link" href="/teams/">teams hub</Link>.</p>
        </div>
      </section>

      {/* 13. SEASON HISTORY */}
      <section className="container-x section" aria-labelledby="season-history">
        <SectionHead id="season-history" eyebrow="History" title="PKL Season 1–12 History" icon={History} />
        <div className="gap-10 md:columns-2 xl:columns-3 [&_h3]:break-after-avoid [&_h3:first-child]:mt-0 [&_p]:break-inside-avoid"><Prose md={s.seasons} /></div>
      </section>

      {/* 14 + 15. AUCTION & WATCH */}
      <section className="bg-white section">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div aria-labelledby="auction">
            <SectionHead id="auction" eyebrow="Squad building" title="PKL Auction Information" icon={Gavel} />
            <Prose md={s.auction} />
            <Link href="/auction/" className="btn-outline mt-5">Auction guide <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div aria-labelledby="where-to-watch">
            <SectionHead id="where-to-watch" eyebrow="Broadcast" title="Where to Watch PKL" icon={Tv} />
            <Prose md={s.watch} />
            <StatPanel text cols={2} className="mt-5" label="Broadcasters" items={[
              { label: "Season 12 (historical)", icon: <History aria-hidden />, value: "Star Sports · JioHotstar" },
              { label: "Season 13", icon: <Tv aria-hidden />, value: "Not confirmed" },
            ]} />
          </div>
        </div>
      </section>

      {/* 16. NEWS */}
      <section className="container-x section" aria-labelledby="news">
        <SectionHead id="news" eyebrow="Newsroom" title="Latest Pro Kabaddi News" icon={Newspaper} action={<Link href="/news/" className="btn-outline">All news <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {news.map((a) => <ArticleCard key={a.id} a={a} />)}
        </div>
      </section>

      {/* 17. FAQ */}
      <section className="bg-white section" aria-labelledby="faq">
        <div className="container-x max-w-4xl">
          <SectionHead id="faq" eyebrow="FAQ" title="Frequently Asked Questions" icon={Hash} />
          <Faq items={faq} />
        </div>
      </section>

      {/* 18. ABOUT */}
      <section className="container-x section" aria-labelledby="about">
        <div className="card grid gap-6 p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">About</p>
            <h2 id="about" className="section-title mt-1">About PKL Schedule</h2>
            <p className="mt-3 text-sm text-slate-600">Written by <Link className="link" href="/author/vikas-sharma/">Vikas Sharma</Link></p>
          </div>
          <Prose md={s.about} />
        </div>
      </section>

      <JsonLd data={graph(orgLd(), websiteLd(), webPageLd({ path: "/", title: page.seoTitle, description: page.metaDescription, dateModified: page.updatedAt.toISOString() }), faqLd(faq))} />
    </>
  );
}

