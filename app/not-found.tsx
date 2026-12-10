import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-20 text-center">
      <p className="font-display text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">Page not found</h1>
      <p className="mx-auto mt-3 max-w-lg text-slate-600">The page may have moved. Try the links below or search the site.</p>
      <form action="/search/" role="search" className="mx-auto mt-6 flex max-w-md gap-2">
        <label htmlFor="nf-q" className="sr-only">Search</label>
        <input id="nf-q" name="q" type="search" placeholder="Search teams, players, news" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5" />
        <button className="btn-primary" type="submit">Search</button>
      </form>
      <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm">
        {[["/", "Home"], ["/schedule/", "Schedule"], ["/points-table/", "Points table"], ["/teams/", "Teams"], ["/seasons/season-13/", "Season 13 tracker"]].map(([h, l]) => <Link key={h} href={h} className="btn-outline">{l}</Link>)}
      </div>
    </div>
  );
}
