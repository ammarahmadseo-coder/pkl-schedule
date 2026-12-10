import Link from "next/link";
import { teamLogo, teamSlugForName } from "@/lib/team-assets";

/**
 * A team name with its logo in front, for tables, cards and lists.
 * Accepts a slug, or finds it from the name (also former names such as
 * Gujarat Fortune Giants). Unknown names render as plain text.
 */
export function TeamName({ name, slug, size = 22, link = true, className = "" }: { name: string; slug?: string; size?: number; link?: boolean; className?: string }) {
  const s = slug ?? teamSlugForName(name);
  const src = s ? teamLogo(s, size) : null;
  const body = (
    <>
      {src && (
        <span className="inline-flex shrink-0 items-center justify-center rounded-md bg-white ring-1 ring-slate-200/80" style={{ width: size, height: size, padding: Math.max(1, Math.round(size * 0.08)) }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={size} height={size} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
        </span>
      )}
      <span>{name}</span>
    </>
  );
  const cls = `inline-flex items-center gap-2 align-middle ${className}`;
  return s && link ? <Link href={`/teams/${s}/`} className={`${cls} hover:text-brand-700`}>{body}</Link> : <span className={cls}>{body}</span>;
}

/** A list such as "Bengaluru Bulls, Tamil Thalaivas" with a logo before each team. */
export function TeamNameList({ text, size = 20 }: { text: string; size?: number }) {
  const parts = text.split(/\s*(?:,|\/|&| and )\s*/).filter(Boolean);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      {parts.map((p) => <TeamName key={p} name={p} size={size} />)}
    </span>
  );
}
