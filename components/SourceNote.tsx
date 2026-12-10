import { ShieldCheck } from "lucide-react";

export function SourceNote({ sources, verified = "December 10, 2026" }: { sources: { name: string; url: string }[]; verified?: string }) {
  const uniq = Array.from(new Map(sources.map((s) => [s.url, s])).values());
  return (
    <aside className="mt-4 flex gap-2 rounded-xl border border-slate-200 bg-white/70 p-3 text-xs text-slate-600">
      <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
      <p>
        <span className="font-semibold text-navy-900">Source{uniq.length > 1 ? "s" : ""}: </span>
        {uniq.map((s, i) => (
          <span key={s.url}>
            {i > 0 && "; "}
            <a href={s.url} className="link" rel="noopener" target="_blank">{s.name}</a>
          </span>
        ))}
        . Checked {verified}.
      </p>
    </aside>
  );
}
