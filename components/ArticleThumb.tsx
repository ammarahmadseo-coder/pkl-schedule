export function ArticleThumb({ variant, label }: { variant: string; label: string }) {
  const bg: Record<string, string> = {
    court: "from-brand-500 to-brand-700", trophy: "from-amber-500 to-brand-700", stats: "from-navy-700 to-navy-900",
    team: "from-sky-700 to-navy-900", calendar: "from-emerald-600 to-navy-800",
  };
  return (
    <div className={`relative aspect-[16/9] bg-gradient-to-br ${bg[variant] ?? bg.court}`} role="img" aria-label={`${label} illustration`}>
      <svg aria-hidden viewBox="0 0 160 90" className="absolute inset-0 h-full w-full opacity-30">
        <g stroke="#fff" strokeWidth="1.2" fill="none"><rect x="8" y="8" width="144" height="74" rx="4" /><line x1="80" y1="8" x2="80" y2="82" strokeWidth="2" /><line x1="52" y1="8" x2="52" y2="82" /><line x1="108" y1="8" x2="108" y2="82" /></g>
      </svg>
      <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-navy-900">{label}</span>
    </div>
  );
}
