import { CalendarClock, Clock, Info, MapPin, Shield } from "lucide-react";

/**
 * Placeholder fixture table for Season 13. It shows the layout of the schedule only:
 * every value is "TBA" until the league publishes official fixtures. It never invents
 * dates, teams or venues, and it is not marked up as SportsEvent data.
 */
export function PlaceholderSchedule({ rows = 12, title = "PKL Season 13 schedule (placeholder)" }: { rows?: number; title?: string }) {
  const list = Array.from({ length: rows }, (_, i) => i + 1);
  return (
    <section aria-labelledby="placeholder-schedule" className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-5">
        <div>
          <h2 id="placeholder-schedule" className="flex items-center gap-2 text-lg font-extrabold sm:text-xl">
            <CalendarClock aria-hidden className="h-5 w-5 text-brand-600" />{title}
          </h2>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-700">
            <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            Layout only. Dates, teams and venues will appear here once the league publishes the official fixture list.
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">Not announced</span>
      </div>

      {/* Phones: one card per match. */}
      <ol className="divide-y divide-slate-200 sm:hidden">
        {list.map((n) => (
          <li key={n} className="px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-950">Match {n}</span>
              <span className="text-sm font-semibold text-amber-800">Awaiting announcement</span>
            </div>
            <p className="mt-1 text-[15px] text-slate-800">TBA vs TBA</p>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
              <span className="flex items-center gap-1"><CalendarClock aria-hidden className="h-4 w-4" />Date TBA</span>
              <span className="flex items-center gap-1"><Clock aria-hidden className="h-4 w-4" />Time TBA</span>
              <span className="flex items-center gap-1"><MapPin aria-hidden className="h-4 w-4" />Venue TBA</span>
            </p>
          </li>
        ))}
      </ol>

      {/* Tablets and desktops: full table. */}
      <div className="table-scroll hidden sm:block">
        <table className="data-table">
          <caption className="sr-only">Placeholder layout of the PKL Season 13 schedule. No fixtures have been announced.</caption>
          <thead>
            <tr>
              <th scope="col">Match</th><th scope="col">Date</th><th scope="col">Time (IST)</th>
              <th scope="col">Team A</th><th scope="col">Team B</th><th scope="col">Venue</th><th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((n) => (
              <tr key={n}>
                <th scope="row">Match {n}</th>
                <td className="text-slate-600">TBA</td>
                <td className="text-slate-600">TBA</td>
                <td><span className="inline-flex items-center gap-2 text-slate-600"><Shield aria-hidden className="h-4 w-4" />TBA</span></td>
                <td><span className="inline-flex items-center gap-2 text-slate-600"><Shield aria-hidden className="h-4 w-4" />TBA</span></td>
                <td className="text-slate-600">TBA</td>
                <td><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[13px] font-semibold text-amber-900 ring-1 ring-amber-200">Awaiting announcement</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
