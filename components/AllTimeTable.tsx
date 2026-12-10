import Link from "next/link";
import { fmtVal, rankTies } from "@/lib/stats";

type Row = { id: number; rank: number; playerName: string; teamName: string; matches: number | null; value: number; player: { slug: string } | null };

export function AllTimeTable({ rows, unit, caption }: { rows: Row[]; unit: string; caption: string }) {
  const r2 = rankTies(rows);
  return (
    <div className="card overflow-hidden">
      <div className="table-scroll">
        <table className="data-table min-w-[560px]">
          <caption className="sr-only">{caption}</caption>
          <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Team (as listed)</th><th scope="col" className="text-right">Matches</th><th scope="col" className="text-right">{unit}</th><th scope="col" className="text-right">Per match</th></tr></thead>
          <tbody>
            {r2.map((r) => (
              <tr key={r.id}>
                <td className="font-bold text-slate-500">{r.pos}</td>
                <td>{r.player ? <Link href={`/players/${r.player.slug}/`} className="font-semibold hover:text-brand-700">{r.playerName}</Link> : <span className="font-semibold">{r.playerName}</span>}</td>
                <td className="text-slate-600">{r.teamName}</td>
                <td className="text-right">{r.matches ?? "—"}</td>
                <td className="text-right font-display font-extrabold tabular">{fmtVal(r.value)}</td>
                <td className="text-right text-slate-600 tabular">{r.matches ? (r.value / r.matches).toFixed(2) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
