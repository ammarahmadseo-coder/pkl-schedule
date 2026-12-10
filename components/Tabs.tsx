"use client";
import { useId, useState } from "react";

/** Accessible tabs. All panels are server-rendered (good for search engines); inactive ones are hidden. */
export function Tabs({ labels, children, initial = 0 }: { labels: string[]; children: React.ReactNode[]; initial?: number }) {
  const [active, setActive] = useState(initial);
  const id = useId();
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((a) => (a + 1) % labels.length);
    if (e.key === "ArrowLeft") setActive((a) => (a - 1 + labels.length) % labels.length);
  };
  return (
    <div>
      <div role="tablist" aria-label="Season" className="flex flex-wrap gap-2" onKeyDown={onKey}>
        {labels.map((l, i) => (
          <button key={l} role="tab" type="button" id={`${id}-t${i}`} aria-selected={active === i} aria-controls={`${id}-p${i}`} tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active === i ? "bg-navy-900 text-white" : "bg-white text-navy-800 ring-1 ring-slate-200 hover:ring-brand-400"}`}>
            {l}
          </button>
        ))}
      </div>
      {children.map((c, i) => (
        <div key={i} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={active !== i} className="mt-5 min-w-0">{c}</div>
      ))}
    </div>
  );
}
