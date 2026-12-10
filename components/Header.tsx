"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { NAV } from "@/lib/site";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => { setOpen(false); setMenu(null); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(null); setOpen(false); setSearchOpen(false); } };
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    if (q) router.push(`/search/?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/95 text-white backdrop-blur supports-[backdrop-filter]:bg-navy-950/85">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-brand-500 focus:px-3 focus:py-2">Skip to content</a>
      <div className="container-x flex h-16 items-center gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label="PKL Schedule home"><Logo /></Link>
        <nav ref={navRef} aria-label="Main" className="ml-4 hidden flex-1 xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => (
              <li key={item.href} className="relative">
                {item.children ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={menu === item.label}
                      aria-haspopup="true"
                      onClick={(e) => { e.stopPropagation(); setMenu(menu === item.label ? null : item.label); }}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-white/10 ${active(item.href) ? "text-brand-400" : "text-slate-200"}`}
                    >
                      {item.label}
                      <ChevronDown aria-hidden className={`h-3.5 w-3.5 transition ${menu === item.label ? "rotate-180" : ""}`} />
                    </button>
                    {menu === item.label && (
                      <ul className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 text-navy-900 shadow-2xl">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} className="block rounded-xl px-3 py-2 hover:bg-brand-50">
                              <span className="block text-sm font-semibold">{c.label}</span>
                              {c.desc && <span className="block text-xs text-slate-500">{c.desc}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link href={item.href} aria-current={active(item.href) ? "page" : undefined}
                    className={`block rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-white/10 ${active(item.href) ? "text-brand-400" : "text-slate-200"}`}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search the site" aria-expanded={searchOpen}
            className="rounded-lg p-2.5 text-slate-200 hover:bg-white/10"><Search className="h-5 w-5" /></button>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav"
            className="rounded-lg p-2.5 text-slate-200 hover:bg-white/10 xl:hidden">{open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
        </div>
      </div>
      {searchOpen && (
        <div className="border-t border-white/10 bg-navy-900">
          <form onSubmit={submit} role="search" className="container-x flex gap-2 py-3">
            <label htmlFor="site-search" className="sr-only">Search teams, players, matches and articles</label>
            <input id="site-search" name="q" autoFocus placeholder="Search teams, players, seasons, articles…" autoComplete="off"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-brand-400 focus:outline-none" />
            <button className="btn-primary">Search</button>
          </form>
        </div>
      )}
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-white/10 bg-navy-950 xl:hidden">
          <ul className="container-x py-3">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-white/5 last:border-0">
                <Link href={item.href} className={`block py-3 text-base font-semibold ${active(item.href) ? "text-brand-400" : "text-white"}`}>{item.label}</Link>
                {item.children && (
                  <ul className="mb-3 grid grid-cols-2 gap-1 pl-2">
                    {item.children.filter((c) => c.href !== item.href).map((c) => (
                      <li key={c.href}><Link href={c.href} className="block rounded-lg px-2 py-2 text-sm text-slate-300 hover:bg-white/5">{c.label}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li className="pt-2 text-sm"><Link href="/about-us/" className="text-slate-400">About us</Link> · <Link href="/contact-us/" className="text-slate-400">Contact</Link></li>
          </ul>
        </nav>
      )}
    </header>
  );
}
