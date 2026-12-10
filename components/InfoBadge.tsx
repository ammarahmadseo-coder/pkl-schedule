import { BadgeCheck, Radio, Telescope } from "lucide-react";

const MAP = {
  CONFIRMED: { label: "Confirmed", cls: "bg-emerald-50 text-emerald-800 ring-emerald-600/20", Icon: BadgeCheck },
  REPORTED: { label: "Reported", cls: "bg-amber-50 text-amber-800 ring-amber-600/25", Icon: Radio },
  EXPECTED: { label: "Expected / projected", cls: "bg-sky-50 text-sky-800 ring-sky-600/20", Icon: Telescope },
} as const;

export function InfoBadge({ label }: { label: keyof typeof MAP }) {
  const m = MAP[label];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${m.cls}`}>
      <m.Icon aria-hidden className="h-3 w-3" />
      {m.label}
    </span>
  );
}

export function LabelLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
      <span className="font-semibold">How to read our labels:</span>
      <InfoBadge label="CONFIRMED" /> <span>official or on the record</span>
      <InfoBadge label="REPORTED" /> <span>media report, not yet official</span>
      <InfoBadge label="EXPECTED" /> <span>our projection from past practice</span>
    </div>
  );
}
