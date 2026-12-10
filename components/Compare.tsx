"use client";
import { useMemo, useState } from "react";
import { TeamName, TeamNameList } from "@/components/TeamName";
import { teamLogo } from "@/lib/team-assets";
import { GroupedBars } from "./LazyCharts";
import { Tabs } from "./Tabs";

type TeamRow = { slug: string; name: string; color: string; stats: Record<string, number>; seasons: Record<number, { w: number; p: number }> };
type PlayerRow = { slug: string; name: string; team: string; stats: Record<string, number> };

const A = "#F47721", B = "#17233D";
const sel = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal";

function Pick<T extends { slug: string; name: string }>({ label, items, value, onChange }: { label: string; items: T[]; value: string; onChange: (v: string) => void }) {
  return <label className="block text-sm font-semibold">{label}<select className={sel} value={value} onChange={(e) => onChange(e.target.value)}>{items.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</select></label>;
}

function Table({ a, b, rows, labels }: { a: { name: string; stats: Record<string, number> }; b: { name: string; stats: Record<string, number> }; rows: string[]; labels: Record<string, string> }) {
  const f = (v: number | undefined) => (v === undefined ? "—" : Number.isInteger(v) ? v.toLocaleString("en-IN") : v.toFixed(2));
  return (
    <div className="card overflow-hidden"><div className="table-scroll">
      <table className="data-table min-w-[420px]">
        <caption className="sr-only">{a.name} compared with {b.name}</caption>
        <thead><tr><th scope="col">Statistic</th><th scope="col" className="text-right" style={{ color: "#B44D0A" }}><TeamName name={a.name} link={false} size={20} className="justify-end" /></th><th scope="col" className="text-right"><TeamName name={b.name} link={false} size={20} className="justify-end" /></th></tr></thead>
        <tbody>{rows.map((k) => {
          const x = a.stats[k], y = b.stats[k];
          const lowerBetter = /conceded/.test(k);
          const aw = x !== undefined && y !== undefined && (lowerBetter ? x < y : x > y), bw = x !== undefined && y !== undefined && (lowerBetter ? y < x : y > x);
          return <tr key={k}><th scope="row" className="!normal-case !tracking-normal !text-sm !font-medium !text-slate-700">{labels[k]}</th><td className={`text-right tabular ${aw ? "font-extrabold" : ""}`}>{f(x)}</td><td className={`text-right tabular ${bw ? "font-extrabold" : ""}`}>{f(y)}</td></tr>;
        })}</tbody>
      </table>
    </div></div>
  );
}

export function Compare({ teams, players, teamLabels, playerLabels, seasonIds }: { teams: TeamRow[]; players: PlayerRow[]; teamLabels: Record<string, string>; playerLabels: Record<string, string>; seasonIds: number[] }) {
  const [ta, setTa] = useState(teams[0].slug), [tb, setTb] = useState(teams[1].slug);
  const [pa, setPa] = useState(players[0].slug), [pb, setPb] = useState(players[1].slug);
  const A1 = teams.find((t) => t.slug === ta)!, B1 = teams.find((t) => t.slug === tb)!;
  const P1 = players.find((p) => p.slug === pa)!, P2 = players.find((p) => p.slug === pb)!;
  const teamKeys = Object.keys(teamLabels), playerKeys = Object.keys(playerLabels);
  const teamChart = useMemo(() => ["team-raid-points", "team-tackle-points", "team-all-outs-inflicted", "team-super-tackles"].map((k) => ({ name: teamLabels[k], a: A1.stats[k] ?? 0, b: B1.stats[k] ?? 0 })), [A1, B1, teamLabels]);
  const seasonChart = useMemo(() => seasonIds.map((s) => ({ name: `S${s}`, a: A1.seasons[s] ? Math.round((A1.seasons[s].w / A1.seasons[s].p) * 100) : 0, b: B1.seasons[s] ? Math.round((B1.seasons[s].w / B1.seasons[s].p) * 100) : 0 })), [A1, B1, seasonIds]);
  const pKeysShown = playerKeys.filter((k) => P1.stats[k] !== undefined || P2.stats[k] !== undefined);
  const playerChart = pKeysShown.filter((k) => !/percent|avg|per-match/.test(k)).slice(0, 6).map((k) => ({ name: playerLabels[k], a: P1.stats[k] ?? 0, b: P2.stats[k] ?? 0 }));
  const keys = (x: string, y: string) => [{ key: "a", label: x, color: A }, { key: "b", label: y, color: B }];

  return (
    <Tabs labels={["Team comparison", "Player comparison", "Season-by-season"]}>
      {[
        <div key="t" className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2"><Pick label="Team A" items={teams} value={ta} onChange={setTa} /><Pick label="Team B" items={teams} value={tb} onChange={setTb} /></div>
          <div className="flex items-center justify-center gap-4 rounded-2xl bg-slate-50 p-4 text-sm font-bold">
            {[A1, B1].map((t, i) => (
              <span key={t.slug} className="flex items-center gap-2">
                {i === 1 && <span className="mr-2 text-slate-500">vs</span>}
                {teamLogo(t.slug, 48) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={teamLogo(t.slug, 48)!} width={44} height={44} alt="" className="h-11 w-11 rounded-lg bg-white object-contain p-0.5 ring-1 ring-slate-200" />
                )}
                {t.name}
              </span>
            ))}
          </div>
          <GroupedBars title={`${A1.name} vs ${B1.name}: Season 12`} data={teamChart} keys={keys(A1.name, B1.name)} />
          <Table a={A1} b={B1} rows={teamKeys} labels={teamLabels} />
          <p className="text-[13px] text-slate-600">Season 12 official team statistics (league and playoffs). Bold marks the better figure.</p>
        </div>,
        <div key="p" className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2"><Pick label="Player A" items={players.map((p) => ({ ...p, name: `${p.name} (${p.team})` }))} value={pa} onChange={setPa} /><Pick label="Player B" items={players.map((p) => ({ ...p, name: `${p.name} (${p.team})` }))} value={pb} onChange={setPb} /></div>
          {playerChart.length > 0 && <GroupedBars title={`${P1.name} vs ${P2.name}: Season 12`} data={playerChart} keys={keys(P1.name, P2.name)} />}
          <Table a={P1} b={P2} rows={pKeysShown} labels={playerLabels} />
          <p className="text-[13px] text-slate-600">The league publishes the top 20 for each statistic. A dash means the player was outside the top 20, not that the value was zero.</p>
        </div>,
        <div key="s" className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2"><Pick label="Team A" items={teams} value={ta} onChange={setTa} /><Pick label="Team B" items={teams} value={tb} onChange={setTb} /></div>
          <GroupedBars title={`Win rate by season (%): ${A1.name} vs ${B1.name}`} data={seasonChart} keys={keys(A1.name, B1.name)} />
          <p className="text-[13px] text-slate-600">Win rate across all matches in each season. A zero bar means the team did not play that season (four teams joined in Season 5).</p>
        </div>,
      ]}
    </Tabs>
  );
}
