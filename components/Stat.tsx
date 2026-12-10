import type { LucideIcon } from "lucide-react";

export function StatCard({ icon: Icon, label, value, note, badge }: { icon: LucideIcon; label: string; value: React.ReactNode; note?: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon aria-hidden className="h-5 w-5" /></span>
        {badge}
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-display text-lg font-extrabold leading-snug text-navy-900">{value}</p>
      {note && <p className="mt-1 text-xs leading-5 text-slate-500">{note}</p>}
    </div>
  );
}
