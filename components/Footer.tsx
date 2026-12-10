import Link from "next/link";
import { FOOTER_LINKS, SITE } from "@/lib/site";
import { Logo } from "./Logo";
import { BookOpen, Info, Scale, Trophy } from "lucide-react";

const ICONS = { "PKL coverage": Trophy, Guides: BookOpen, About: Info, Legal: Scale } as const;

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 text-slate-800">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo height={56} priority={false} />
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-700">
            Independent coverage of Pro Kabaddi League schedules, results, standings, teams, players and history, checked against official league data.
          </p>
          <p className="mt-4 text-xs leading-5 text-slate-600">
            PKL Schedule is not affiliated with, endorsed by or connected to Mashal Sports, the Pro Kabaddi League or any franchise. Team names are used only to identify the teams.
          </p>
        </div>
        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div key={title}>
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-950">{(() => { const I = ICONS[title as keyof typeof ICONS]; return I ? <I aria-hidden className="h-4 w-4 text-brand-600" /> : null; })()}{title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {links.map(([href, label]) => (
                <li key={href}><Link href={href} className="text-slate-700 hover:text-brand-700">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200">
        <div className="container-x flex flex-col gap-2 py-5 text-[13px] text-slate-700 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}. Written and edited by {SITE.author}.</p>
          <p>Statistics last checked against official sources on {SITE.dataVerifiedOn}.</p>
        </div>
      </div>
    </footer>
  );
}
