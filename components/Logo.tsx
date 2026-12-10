export function Logo({ light = true }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
        <rect width="34" height="34" rx="9" fill="#F47721" />
        <path d="M6 24h22M17 6v22" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55" />
        <circle cx="12" cy="13" r="3" fill="#fff" />
        <path d="M12 16l3 5m-3-5l-4 3m4-3l5-1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className={`font-display text-lg font-extrabold leading-none tracking-tight ${light ? "text-white" : "text-navy-900"}`}>
        PKL<span className="text-brand-500">Schedule</span>
      </span>
    </span>
  );
}
