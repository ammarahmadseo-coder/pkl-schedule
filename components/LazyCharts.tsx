"use client";
import dynamic from "next/dynamic";

const box = (h: number) => () => <div className="card animate-pulse bg-slate-50" style={{ height: h }} aria-hidden />;
/** Recharts is large; load it only when a chart is on screen-ready pages. */
export const WinPctChart = dynamic(() => import("./Charts").then((m) => m.WinPctChart), { ssr: false, loading: box(300) });
export const GroupedBars = dynamic(() => import("./Charts").then((m) => m.GroupedBars), { ssr: false, loading: box(360) });
