"use client";
import { useMemo, useState } from "react";
import { MatchCard, type MatchLite } from "./MatchCard";

type Opt = { slug: string; name: string; id: number };

export function MatchList({ matches, teams, newestFirst = false }: { matches: MatchLite[]; teams: Opt[]; newestFirst?: boolean }) {
  const [team, setTeam] = useState("all");
  const [stage, setStage] = useState("all");
  const list = useMemo(() => {
    const t = teams.find((x) => x.slug === team);
    const out = matches.filter((m) =>
      (!t || m.homeTeam.id === t.id || m.awayTeam.id === t.id) &&
      (stage === "all" || (stage === "league" ? m.stage === "League" : m.stage !== "League")),
    );
    return newestFirst ? [...out].reverse() : out;
  }, [matches, teams, team, stage, newestFirst]);

  const groups = useMemo(() => {
    const g = new Map<string, MatchLite[]>();
    for (const m of list) {
      const k = new Date(m.startsAt).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
      g.set(k, [...(g.get(k) ?? []), m]);
    }
    return [...g.entries()];
  }, [list]);

  const t = teams.find((x) => x.slug === team);
  return (
    <div>
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <label className="text-sm font-semibold">
          Team
          <select value={team} onChange={(e) => setTeam(e.target.value)} className="mt-1 block w-56 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal">
            <option value="all">All teams</option>
            {teams.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Stage
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="mt-1 block w-44 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal">
            <option value="all">All stages</option>
            <option value="league">League stage</option>
            <option value="playoffs">Playoffs</option>
          </select>
        </label>
        <p className="ml-auto text-sm text-slate-600" aria-live="polite">{list.length} {list.length === 1 ? "match" : "matches"}</p>
      </div>
      {groups.map(([month, ms]) => (
        <section key={month} className="mt-8">
          <h2 className="text-xl font-extrabold">{month}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {ms.map((m) => <MatchCard key={m.id} m={m} perspective={t?.id} />)}
          </div>
        </section>
      ))}
      {!list.length && <p className="mt-6 text-slate-600">No matches for this filter.</p>}
    </div>
  );
}
