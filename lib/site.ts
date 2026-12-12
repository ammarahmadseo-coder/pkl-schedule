export const SITE = {
  name: "PKL Schedule",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://pklschedule.org").replace(/\/$/, ""),
  tagline: "Independent Pro Kabaddi League schedules, results, standings and statistics",
  author: "Vikas Sharma",
  authorSlug: "vikas-sharma",
  dataVerifiedOn: "December 10, 2026",
};

export const abs = (p: string) => `${SITE.url}${p.startsWith("/") ? p : `/${p}`}`;

export type NavItem = { href: string; label: string; children?: { href: string; label: string; desc?: string }[] };

export const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/schedule/", label: "Schedule",
    children: [
      { href: "/schedule/", label: "PKL Schedule 2027", desc: "Season 13 fixture status" },
      { href: "/live-scores/", label: "Live Scores", desc: "Match-day score centre" },
      { href: "/results/", label: "Results", desc: "Every Season 12 result" },
      { href: "/seasons/season-13/", label: "Season 13 Tracker", desc: "Confirmed vs reported updates" },
    ],
  },
  { href: "/points-table/", label: "Points Table" },
  {
    href: "/teams/", label: "Teams",
    children: [
      { href: "/teams/", label: "All 12 teams" },
      { href: "/teams/dabang-delhi/", label: "Dabang Delhi K.C." },
      { href: "/teams/puneri-paltan/", label: "Puneri Paltan" },
      { href: "/teams/patna-pirates/", label: "Patna Pirates" },
      { href: "/teams/bengaluru-bulls/", label: "Bengaluru Bulls" },
    ],
  },
  { href: "/players/", label: "Players" },
  {
    href: "/stats/", label: "Stats",
    children: [
      { href: "/stats/", label: "Statistics hub", desc: "Season 12 leaders and team data" },
      { href: "/records/", label: "PKL records", desc: "Verified historical records" },
      { href: "/stats/compare/", label: "Team comparison", desc: "Head-to-head numbers" },
    ],
  },
  { href: "/seasons/", label: "Seasons" },
  { href: "/news/", label: "News" },
  { href: "/auction/", label: "Auction" },
  {
    href: "/kabaddi-rules/", label: "Rules",
    children: [
      { href: "/kabaddi-rules/", label: "Kabaddi rules" },
      { href: "/how-to-play-kabaddi/", label: "How to play" },
      { href: "/kabaddi-scoring-system/", label: "Scoring system" },
      { href: "/kabaddi-positions/", label: "Positions" },
      { href: "/kabaddi-terms/", label: "Kabaddi terms" },
      { href: "/kabaddi-match-duration/", label: "Match duration" },
    ],
  },
];

export const FOOTER_LINKS = {
  "PKL coverage": [
    ["/schedule/", "PKL schedule"], ["/results/", "Results"], ["/points-table/", "Points table"], ["/teams/", "Teams"],
    ["/players/", "Players"], ["/stats/", "Statistics"], ["/records/", "Records"], ["/seasons/", "Season archive"],
    ["/stats/compare/", "Compare players"], ["/live-scores/", "Live scores"],
  ],
  "Guides": [
    ["/seasons/season-13/", "Season 13 tracker"], ["/auction/", "PKL auction"], ["/kabaddi-rules/", "Kabaddi rules"],
    ["/kabaddi-scoring-system/", "Scoring system"], ["/news/", "News"], ["/blog/", "Guides & analysis"],
  ],
  "About": [
    ["/about-us/", "About us"], ["/author/vikas-sharma/", "Vikas Sharma"], ["/editorial-policy/", "Editorial policy"],
    ["/fact-checking-policy/", "Fact-checking"], ["/corrections-policy/", "Corrections"], ["/contact-us/", "Contact"],
  ],
  "Legal": [
    ["/privacy-policy/", "Privacy policy"], ["/cookie-policy/", "Cookie policy"], ["/terms-and-conditions/", "Terms"],
    ["/disclaimer/", "Disclaimer"], ["/dmca/", "DMCA & copyright"], ["/advertise/", "Advertise"], ["/affiliate-disclosure/", "Affiliate disclosure"],
  ],
} as const;

export const fmtDate = (d: Date | string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  d ? new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...opts }).format(new Date(d)) : "—";

export const fmtTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(d)) + " IST";

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
export const plural = (n: number, w: string, p = `${w}s`) => `${n} ${n === 1 ? w : p}`;

export const AUCTION_PAGES: [string, string][] = [
  ["season-13", "Season 13 auction"], ["season-12", "Season 12 auction"], ["player-retentions", "Player retentions"],
  ["released-players", "Released players"], ["team-purse", "Team purse"], ["bidding-history", "Bidding history"],
];
