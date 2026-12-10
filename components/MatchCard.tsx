import Link from "next/link";
import { MapPin } from "lucide-react";
import { TeamMark } from "./TeamMark";
import { fmtDate, fmtTime } from "@/lib/site";

type Team = { id: number; slug: string; name: string; shortName: string; primaryColor: string; secondaryColor: string };
export type MatchLite = {
  id: number; name: string; stage: string; startsAt: Date; homeScore: number | null; awayScore: number | null;
  winnerId: number | null; tieBreaker: string | null; summary: string | null;
  homeTeam: Team; awayTeam: Team; venue: { name: string } | null;
};

export function MatchCard({ m, perspective }: { m: MatchLite; perspective?: number }) {
  const side = (t: Team, s: number | null) => (
    <div className={`flex items-center justify-between gap-3 ${m.winnerId === t.id ? "font-bold text-navy-900" : "text-slate-600"}`}>
      <span className="flex min-w-0 items-center gap-2"><TeamMark team={t} size={26} /><span className="truncate">{t.name}</span></span>
      <span className="text-lg tabular">{s ?? "–"}</span>
    </div>
  );
  const res = perspective ? (m.winnerId === perspective ? "W" : "L") : null;
  return (
    <Link href={`/matches/${m.id}/`} className="card card-hover block min-w-0 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] text-slate-600">
        <span className="font-semibold text-navy-800">{m.name}{m.stage !== "League" && <span className="ml-1 rounded bg-brand-50 px-1.5 py-0.5 text-brand-700">{m.stage}</span>}</span>
        <span>{fmtDate(m.startsAt)} · {fmtTime(m.startsAt)}</span>
      </div>
      <div className="space-y-1.5">{side(m.homeTeam, m.homeScore)}{side(m.awayTeam, m.awayScore)}</div>
      <div className="mt-3 flex items-center justify-between gap-2 text-[13px] text-slate-600">
        <span className="flex items-center gap-1 truncate"><MapPin aria-hidden className="h-3.5 w-3.5" />{m.venue?.name}</span>
        {m.tieBreaker && <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800">{m.tieBreaker}</span>}
        {res && <span className={`shrink-0 rounded px-1.5 py-0.5 font-bold ${res === "W" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{res}</span>}
      </div>
    </Link>
  );
}
