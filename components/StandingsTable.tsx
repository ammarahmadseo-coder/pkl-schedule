import Link from "next/link";
import { TeamMark } from "./TeamMark";
import { signed } from "@/lib/site";

type Row = {
  position: number; played: number; won: number; lost: number; tied: number; scoreDiff: number; points: number;
  pointsScored: number | null; pointsConceded: number | null; qualification: string | null;
  team: { slug: string; name: string; shortName: string; primaryColor: string; secondaryColor: string };
};

const Q: Record<string, string> = {
  "Qualifier 1": "bg-emerald-500", "Mini-Qualifier": "bg-sky-500", "Play-in": "bg-amber-500", Eliminated: "bg-slate-300",
};

export function StandingsTable({ rows, compact = false, caption }: { rows: Row[]; compact?: boolean; caption: string }) {
  return (
    <div className="card overflow-hidden">
      <div className="table-scroll">
        <table className="data-table md:min-w-[640px]">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-12">#</th>
              <th scope="col">Team</th>
              <th scope="col" className="text-right">P</th>
              <th scope="col" className="text-right">W</th>
              <th scope="col" className="text-right">L</th>
              {!compact && <th scope="col" className="hidden text-right sm:table-cell">For</th>}
              {!compact && <th scope="col" className="hidden text-right sm:table-cell">Against</th>}
              <th scope="col" className="text-right">SD</th>
              <th scope="col" className="text-right">Pts</th>
              <th scope="col" className="hidden md:table-cell">Qualification</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.team.slug}>
                <td>
                  <span className="flex items-center gap-2 font-bold">
                    <span aria-hidden className={`h-6 w-1 rounded ${Q[r.qualification ?? "Eliminated"]}`} />
                    {r.position}
                  </span>
                </td>
                <td>
                  <Link href={`/teams/${r.team.slug}/`} className="flex items-center gap-2 font-semibold hover:text-brand-700">
                    <TeamMark team={r.team} size={28} />
                    <span className="hidden sm:inline">{r.team.name}</span><span className="sm:hidden">{r.team.shortName}</span>
                  </Link>
                </td>
                <td className="text-right">{r.played}</td>
                <td className="text-right">{r.won}</td>
                <td className="text-right">{r.lost}</td>
                {!compact && <td className="hidden text-right sm:table-cell">{r.pointsScored ?? "—"}</td>}
                {!compact && <td className="hidden text-right sm:table-cell">{r.pointsConceded ?? "—"}</td>}
                <td className={`text-right font-medium ${r.scoreDiff >= 0 ? "text-emerald-700" : "text-rose-700"}`}>{signed(r.scoreDiff)}</td>
                <td className="text-right text-lg font-extrabold text-slate-950">{r.points}</td>
                <td className="hidden text-sm text-slate-700 md:table-cell">{r.qualification}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-4 border-t border-slate-100 px-4 py-3 text-sm text-slate-700">
        {Object.entries(Q).map(([k, c]) => (
          <span key={k} className="flex items-center gap-1.5"><span aria-hidden className={`h-2.5 w-2.5 rounded-full ${c}`} />{k === "Eliminated" ? "Did not qualify" : k}</span>
        ))}
        <span>P played · W won · L lost · For/Against points in league matches (regulation time) · SD score difference (For minus Against) · Pts points (2 for a win)</span>
      </div>
    </div>
  );
}
