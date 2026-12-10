import { ChevronDown } from "lucide-react";

export function Faq({ items, headingLevel = 3 }: { items: { q: string; a: string }[]; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as "h3" | "h4";
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            <H className="text-base font-bold">{f.q}</H>
            <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-slate-500 transition group-open:rotate-180" />
          </summary>
          <p className="px-5 pb-5 text-[15px] leading-7 text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
