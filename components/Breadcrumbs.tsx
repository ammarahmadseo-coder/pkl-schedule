import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items, dark = false }: { items: Crumb[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-xs ${dark ? "text-slate-300" : "text-slate-500"}`}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight aria-hidden className="h-3 w-3 opacity-60" />}
            {i === items.length - 1 ? (
              <span aria-current="page" className={dark ? "text-white" : "text-navy-900"}>{c.name}</span>
            ) : (
              <Link href={c.path} className="hover:underline">{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
