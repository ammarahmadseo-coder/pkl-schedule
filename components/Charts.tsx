"use client";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const axis = { fontSize: 12, fill: "#5b6474" };

export function WinPctChart({ data, title }: { data: { season: string; winPct: number; wins: number; matches: number }[]; title: string }) {
  return (
    <figure className="card p-4">
      <figcaption className="mb-2 text-sm font-bold">{title}</figcaption>
      <div className="h-64" role="img" aria-label={`${title}. ${data.map((d) => `${d.season}: ${d.winPct}%`).join(", ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="season" tick={axis} />
            <YAxis tick={axis} domain={[0, 100]} unit="%" />
            <Tooltip formatter={(v, _n, p: any) => [`${v}% (${p.payload.wins}/${p.payload.matches})`, "Win rate"]} />
            <Line type="monotone" dataKey="winPct" name="Win rate" stroke="#F47721" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export function GroupedBars({ data, keys, title, xKey = "name", height = 320 }: { data: Record<string, string | number>[]; keys: { key: string; label: string; color: string }[]; title: string; xKey?: string; height?: number }) {
  return (
    <figure className="card p-4">
      <figcaption className="mb-2 text-sm font-bold">{title}</figcaption>
      <div style={{ height }} role="img" aria-label={title}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 40 }}>
            <CartesianGrid stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey={xKey} tick={{ ...axis, fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={60} />
            <YAxis tick={axis} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} verticalAlign="top" />
            {keys.map((k) => <Bar key={k.key} dataKey={k.key} name={k.label} fill={k.color} radius={[4, 4, 0, 0]} />)}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
