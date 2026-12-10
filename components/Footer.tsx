import Link from "next/link";
import { FOOTER_LINKS, SITE } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-navy-950 text-slate-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo height={56} priority={false} />
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
            Independent coverage of Pro Kabaddi League schedules, results, standings, teams, players and history. Every data record links to its source.
          </p>
          <p className="mt-4 text-xs leading-5 text-slate-400">
            PKL Schedule is not affiliated with, endorsed by or connected to Mashal Sports, the Pro Kabaddi League or any franchise. Team names are used only to identify the teams.
          </p>
        </div>
        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div key={title}>
            <h2 className="text-sm font-bold text-white">{title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {links.map(([href, label]) => (
                <li key={href}><Link href={href} className="text-slate-400 hover:text-brand-400">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/5">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}. Written and edited by {SITE.author}.</p>
          <p>Statistics last checked against official sources on {SITE.dataVerifiedOn}.</p>
        </div>
      </div>
    </footer>
  );
}
