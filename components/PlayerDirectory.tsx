"use client";
import Link from "next/link";
import { teamLogo } from "@/lib/team-assets";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export type DirPlayer = { slug: string; name: string; team: string; teamSlug: string; role: string; position: string; nationality: string | null; captain: boolean };

export function PlayerDirectory({ players, teams }: { players: DirPlayer[]; teams: { slug: string; name: string }[] }) {
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("all");
  const [role, setRole] = useState("all");
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return players.filter((p) => (!n || p.name.toLowerCase().includes(n)) && (team === "all" || p.teamSlug === team) && (role === "all" || p.role === role));
  }, [players, q, team, role]);
  const sel = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal";
  return (
    <div>
      <div className="card grid gap-3 p-4 sm:grid-cols-[2fr_1fr_1fr]">
        <label className="text-sm font-semibold">Search players
          <span className="relative mt-1 block"><Search aria-hidden className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Ayan Lohchab" className="block w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm font-normal" /></span>
        </label>
        <label className="text-sm font-semibold">Team
          <select className={sel} value={team} onChange={(e) => setTeam(e.target.value)}><option value="all">All teams</option>{teams.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Role
          <select className={sel} value={role} onChange={(e) => setRole(e.target.value)}><option value="all">All roles</option><option>Raider</option><option>Defender</option><option>All-rounder</option></select>
        </label>
      </div>
      <p className="mt-4 text-sm text-slate-600" aria-live="polite">{list.length} players</p>
      <div className="card mt-2 overflow-hidden">
        <div className="table-scroll">
          <table className="data-table min-w-[620px]">
            <caption className="sr-only">PKL Season 12 players</caption>
            <thead><tr><th scope="col">Player</th><th scope="col">Season 12 team</th><th scope="col">Role</th><th scope="col">Position</th><th scope="col">Nationality</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.slug}>
                  <td><Link href={`/players/${p.slug}/`} className="font-semibold hover:text-brand-700">{p.name}</Link>{p.captain && <span className="ml-2 rounded bg-brand-50 px-1.5 text-[11px] font-bold text-brand-700">C</span>}</td>
                  <td><Link href={`/teams/${p.teamSlug}/`} className="inline-flex items-center gap-2 hover:text-brand-700">{teamLogo(p.teamSlug, 24) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={teamLogo(p.teamSlug, 24)!} width={22} height={22} alt="" loading="lazy" className="h-[22px] w-[22px] shrink-0 rounded bg-white object-contain" />
                  )}{p.team}</Link></td>
                  <td>{p.role}</td><td className="text-slate-600">{p.position}</td><td className="text-slate-600">{p.nationality ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
