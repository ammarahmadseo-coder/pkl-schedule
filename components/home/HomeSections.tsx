import Link from "next/link";
import type { ReactNode } from "react";
import {
  AlarmClock, ArrowRight, Award, Footprints, Layers, Lock, Medal, Repeat, RotateCcw, Scale, Shield, Sprout, Timer, Trophy,
  UserMinus, Users, Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Prose } from "@/components/Prose";
import { TeamMark } from "@/components/TeamMark";

type Team = { id: number; slug: string; name: string; shortName: string; primaryColor: string; secondaryColor: string };
type Season = { id: number; slug: string; year: string; finalScore: string | null; champion: Team | null; runnerUp: Team | null };

/** Split markdown into the text before the first "### " heading and one block per heading. */
export function splitH3(md: string) {
  const [intro, ...rest] = (md ?? "").split(/^### /m);
  return {
    intro: intro.trim(),
    blocks: rest.map((blk) => {
      const [head, ...body] = blk.split("\n");
      return { title: head.trim(), md: body.join("\n").trim() };
    }),
  };
}

/** Split a markdown list of "- **Lead.** text" items out of surrounding paragraphs. */
export function splitLeadList(md: string) {
  const lines = (md ?? "").split("\n");
  const items: { lead: string; text: string }[] = [];
  const before: string[] = [];
  const after: string[] = [];
  for (const l of lines) {
    const m = l.match(/^- \*\*(.+?)\*\*\s*(.*)$/);
    if (m) items.push({ lead: m[1].replace(/[.:]$/, ""), text: m[2] });
    else (items.length ? after : before).push(l);
  }
  return { before: before.join("\n").trim(), items, after: after.join("\n").trim() };
}

const margin = (score: string | null) => {
  const m = score?.match(/(\d+)\D+(\d+)/);
  return m ? Math.abs(Number(m[1]) - Number(m[2])) : null;
};

/* ---------- Championship history: a wall of finals ---------- */

export function ChampionWall({ seasons }: { seasons: Season[] }) {
  const latest = seasons[seasons.length - 1]?.id;
  return (
    <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="PKL finals, Season 1 to 12">
      {[...seasons].reverse().map((x) => {
        const c = x.champion;
        const current = x.id === latest;
        return (
          <li key={x.id} className={`final-card group ${current ? "final-card-current" : ""}`} style={c ? ({ "--team": c.primaryColor } as React.CSSProperties) : undefined}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link href={`/seasons/${x.slug}/`} className="final-chip whitespace-nowrap after:absolute after:inset-0 after:content-['']">Season {x.id} · {x.year}</Link>
              {current ? <span className="whitespace-nowrap rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-navy-950">Defending champions</span>
                : <Trophy aria-hidden className="h-4 w-4 text-amber-500" />}
            </div>
            {c && (
              <div className="mt-4 flex items-center gap-3">
                <TeamMark team={c} size={52} />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600">Champion</p>
                  <p className="font-display text-lg font-extrabold leading-tight text-slate-950">{c.name}</p>
                </div>
              </div>
            )}
            <div className="mt-4 flex items-center gap-2.5 border-t border-dashed border-slate-200 pt-3">
              <span className="final-score" aria-label={`Final score ${x.finalScore}`}>{x.finalScore}</span>
              {x.runnerUp && (
                <span className="min-w-0 text-sm leading-tight text-slate-600">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.12em]">Beat in the final</span>
                  <span className="mt-0.5 flex min-w-0 items-center gap-1.5 font-semibold text-slate-800"><TeamMark team={x.runnerUp} size={20} />{x.runnerUp.name}</span>
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function FinalFacts({ seasons }: { seasons: Season[] }) {
  const champs = new Set(seasons.map((s) => s.champion?.id).filter(Boolean)).size;
  const withM = seasons.map((s) => ({ s, m: margin(s.finalScore) })).filter((x): x is { s: Season; m: number } => x.m != null);
  const closest = [...withM].sort((a, b) => a.m - b.m)[0];
  const biggest = [...withM].sort((a, b) => b.m - a.m)[0];
  const close = withM.filter((x) => x.m <= 5).length;
  const items: [string, ReactNode, string][] = [
    ["Seasons played", seasons.length, `${champs} different champions`],
    ["Finals won by 5 or fewer", close, `out of ${withM.length}`],
    ["Closest final", closest?.s.finalScore ?? "—", closest ? `Season ${closest.s.id}, ${closest.m}-point margin` : ""],
    ["Biggest final win", biggest?.s.finalScore ?? "—", biggest ? `Season ${biggest.s.id}, ${biggest.m}-point margin` : ""],
  ];
  return (
    <dl className="facts-ribbon">
      {items.map(([k, v, n]) => (
        <div key={k} className="facts-ribbon-item">
          <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-100">{k}</dt>
          <dd className="mt-1 font-display text-3xl font-extrabold tabular text-white">{v}</dd>
          <dd className="text-xs text-slate-300">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Trophy cabinet ---------- */

export function TrophyCabinet({ rows }: { rows: { team: Team; seasons: number[]; finals: number }[] }) {
  const winners = rows.filter((r) => r.seasons.length);
  const chasing = rows.filter((r) => !r.seasons.length);
  const max = Math.max(...winners.map((r) => r.seasons.length), 1);
  return (
    <div className="cabinet">
      <div className="flex items-center gap-2">
        <Award aria-hidden className="h-5 w-5 text-amber-400" />
        <h3 className="font-display text-lg font-extrabold text-white">Trophy cabinet</h3>
      </div>
      <p className="mt-1 text-sm text-slate-300">Titles by franchise. Grey medals are lost finals.</p>
      <ol className="mt-5 space-y-3">
        {winners.map(({ team, seasons, finals }, i) => (
          <li key={team.id} className="cabinet-row">
            <span className="w-5 text-right font-display text-sm font-extrabold text-slate-400 tabular">{i + 1}</span>
            <TeamMark team={team} size={34} />
            <div className="min-w-0 flex-1">
              <Link href={`/teams/${team.slug}/`} className="block truncate text-sm font-bold text-white hover:text-brand-400">{team.name}</Link>
              <div className="mt-1 flex items-center gap-2">
                <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-300 to-brand-500" style={{ width: `${(seasons.length / max) * 100}%` }} />
                </span>
                <span className="text-[11px] text-slate-400">S{seasons.join(", S")}</span>
              </div>
            </div>
            <span className="flex items-center gap-0.5" aria-label={`${seasons.length} titles, ${finals} lost finals`}>
              {seasons.map((s) => <Trophy key={s} aria-hidden className="h-4 w-4 fill-amber-400 text-amber-400" />)}
              {Array.from({ length: finals }, (_, k) => <Medal key={`f${k}`} aria-hidden className="h-4 w-4 text-slate-500" />)}
            </span>
          </li>
        ))}
      </ol>
      {chasing.length > 0 && (
        <div className="mt-5 rounded-xl bg-white/5 p-3 ring-1 ring-inset ring-white/10">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-100">Still chasing a first title</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {chasing.map(({ team, finals }) => (
              <li key={team.id}>
                <Link href={`/teams/${team.slug}/`} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 py-1 pr-3 pl-1 text-xs font-semibold text-white hover:bg-white/20">
                  <TeamMark team={team} size={20} />{team.name}{finals ? <span className="text-slate-300">· {finals} final{finals > 1 ? "s" : ""}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- Points system: three result tiles on a dark band ---------- */

const POINT_TONE: Record<string, string> = { win: "point-tile-win", loss: "point-tile-loss", tie: "point-tile-tie" };

export function PointsBand({ md }: { md: string }) {
  const { before, items, after } = splitLeadList(md);
  return (
    <>
      {before && <p className="text-slate-300">{before}</p>}
      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Season 12 league points">
        {items.map((it) => {
          const n = it.text.match(/^(\d+) points?$/);
          return (
            <li key={it.lead} className={`point-tile ${POINT_TONE[it.lead.toLowerCase()] ?? ""}`}>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-80">{it.lead}</span>
              {n ? (
                <span className="mt-1 flex items-baseline gap-1.5"><span className="font-display text-5xl font-extrabold tabular">{n[1]}</span><span className="text-sm font-semibold opacity-80">points</span></span>
              ) : (
                <span className="mt-2 text-sm font-semibold leading-snug first-letter:uppercase">{it.text}</span>
              )}
            </li>
          );
        })}
      </ul>
      {after && <Prose md={after} className="prose-invert mt-6 prose-p:text-slate-300 prose-strong:text-white prose-a:text-brand-400" />}
    </>
  );
}

/* ---------- How Pro Kabaddi works: numbered rule cards ---------- */

const RULE_ICONS: LucideIcon[] = [Timer, Users, Footprints, Shield, AlarmClock, RotateCcw, Award, Scale];

export function RuleCards({ md }: { md: string }) {
  const { intro, blocks } = splitH3(md);
  return (
    <>
      {intro && <div className="max-w-3xl"><Prose md={intro} /></div>}
      <ol className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {blocks.map((b, i) => {
          const Icon = RULE_ICONS[i % RULE_ICONS.length];
          return (
            <li key={b.title} className="rule-card">
              <div className="flex items-center justify-between">
                <span className="rule-icon"><Icon aria-hidden className="h-5 w-5" /></span>
                <span className="font-display text-3xl font-extrabold text-slate-200 tabular" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-4 font-display text-base font-extrabold leading-snug text-slate-950">{b.title}</h3>
              <Prose md={b.md} className="rule-prose prose-sm mt-2" />
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ---------- Team guide ---------- */

export function TeamGuide({ intros, titles }: { intros: { team: Team; md: string }[]; titles: Map<number, number> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {intros.map(({ team, md }) => {
        const t = titles.get(team.id) ?? 0;
        return (
          <article key={team.id} className="team-guide-card" style={{ "--team": team.primaryColor } as React.CSSProperties}>
            <div className="flex items-center gap-3">
              <TeamMark team={team} size={52} decorative={false} />
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-extrabold leading-tight"><Link href={`/teams/${team.slug}/`} className="hover:text-brand-700">{team.name}</Link></h3>
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                  {t ? <>{Array.from({ length: t }, (_, k) => <Trophy key={k} aria-hidden className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />)}<span className="ml-1">{t} title{t > 1 ? "s" : ""}</span></> : "No title yet"}
                </p>
              </div>
            </div>
            <Prose md={md} className="team-guide-prose prose-sm mt-3 flex-1" />
            <Link href={`/teams/${team.slug}/`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline" aria-label={`${team.name} team page`}>
              Team page <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </article>
        );
      })}
    </div>
  );
}

/* ---------- Season 1–12 history: a timeline ---------- */

export function SeasonTimeline({ md, seasons }: { md: string; seasons: Season[] }) {
  const { blocks } = splitH3(md);
  return (
    <ol className="timeline">
      {blocks.map((b, i) => {
        const id = Number(b.title.match(/Season (\d+)/)?.[1]);
        const s = seasons.find((x) => x.id === id);
        const year = b.title.match(/\(([^)]+)\)/)?.[1] ?? s?.year;
        return (
          <li key={b.title} className={`timeline-item ${i % 2 ? "timeline-right" : "timeline-left"}`}>
            <span className="timeline-dot" aria-hidden>{id || i + 1}</span>
            <div className="timeline-card">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-extrabold text-slate-950">{s ? <Link href={`/seasons/${s.slug}/`} className="hover:text-brand-700">Season {id}</Link> : b.title}</h3>
                {year && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-500/20">{year}</span>}
                {s?.champion && (
                  <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Trophy aria-hidden className="h-3.5 w-3.5 text-amber-500" /><TeamMark team={s.champion} size={20} />{s.champion.shortName}
                  </span>
                )}
              </div>
              <Prose md={b.md} className="timeline-prose prose-sm mt-2" />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Auction: how squads are built ---------- */

const AUCTION_ICONS: LucideIcon[] = [Lock, UserMinus, Layers, Sprout, Repeat, Wallet];

export function AuctionSteps({ md }: { md: string }) {
  const { before, items, after } = splitLeadList(md);
  return (
    <>
      {before && <Prose md={before} />}
      <ol className="mt-6 grid gap-3 sm:grid-cols-2">
        {items.map((it, i) => {
          const Icon = AUCTION_ICONS[i % AUCTION_ICONS.length];
          return (
            <li key={it.lead} className="step-card">
              <span className="step-num" aria-hidden>{i + 1}</span>
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold text-slate-950"><Icon aria-hidden className="h-4 w-4 text-brand-600" />{it.lead}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-700">{it.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {after && <div className="mt-5 rounded-xl border-l-4 border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-950"><Prose md={after} className="prose-p:my-0 prose-p:text-amber-950" /></div>}
    </>
  );
}
