import Link from "next/link";
import { TeamMark } from "./TeamMark";

type Row = {
  rank: number; value: number; matches: number | null;
  player: { slug: string; name: string } | null;
  team: { slug: string; name: string; shortName: string; primaryColor: string; secondaryColor: string } | null;
};

export function Leaderboard({ title, rows, unit, href, headingLevel = 3 }: { title: string; rows: Row[]; unit: string; href?: string; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as "h3" | "h4";
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <H className="text-base font-extrabold">{title}</H>
        {href && <Link href={href} className="text-xs font-semibold text-brand-700 hover:underline">Full list</Link>}
      </div>
      <ol>
        {rows.map((r) => (
          <li key={`${r.rank}-${r.player?.slug ?? r.team?.slug}`} className="flex items-center gap-3 border-b border-slate-50 px-4 py-2.5 last:border-0">
            <span className={`w-5 text-sm font-bold ${r.rank === 1 ? "text-brand-600" : "text-slate-400"}`}>{r.rank}</span>
            {r.team && <TeamMark team={r.team} size={26} />}
            <span className="min-w-0 flex-1">
              {r.player ? (
                <Link href={`/players/${r.player.slug}/`} className="block truncate text-sm font-semibold hover:text-brand-700">{r.player.name}</Link>
              ) : r.team ? (
                <Link href={`/teams/${r.team.slug}/`} className="block truncate text-sm font-semibold hover:text-brand-700">{r.team.name}</Link>
              ) : null}
              {r.player && r.team && <span className="block truncate text-xs text-slate-500">{r.team.name}{r.matches ? ` · ${r.matches} matches` : ""}</span>}
            </span>
            <span className="text-right">
              <span className="block font-display text-base font-extrabold tabular">{Number.isInteger(r.value) ? r.value : r.value.toFixed(2)}</span>
              <span className="block text-[10px] uppercase tracking-wide text-slate-400">{unit}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
