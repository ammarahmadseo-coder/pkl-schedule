import Link from "next/link";
import { teamLogo } from "@/lib/team-assets";

type T = { slug: string; name: string; shortName: string; primaryColor: string; secondaryColor: string };

/**
 * Team identity: the supplied team logo on a light tile, so every logo
 * (including ones with dark lettering or a white background) stays legible
 * on light and dark sections. Falls back to an initials badge only where
 * no logo file has been supplied.
 */
export function TeamMark({ team, size = 40, decorative = true, fluid = false, priority = false }: { team: T; size?: number; decorative?: boolean; fluid?: boolean; priority?: boolean }) {
  const src = teamLogo(team.slug, size);
  const radius = Math.max(6, Math.round(size * 0.22));
  if (src) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center bg-white ring-1 ring-slate-200/80"
        style={fluid ? { width: "100%", aspectRatio: "1", borderRadius: radius, padding: "8%" } : { width: size, height: size, borderRadius: radius, padding: Math.max(2, Math.round(size * 0.08)) }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          width={size}
          height={size}
          alt={decorative ? "" : `${team.name} logo`}
          loading={priority || size >= 96 ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  const initials = team.name.replace(/K\.C\./, "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : team.name}
      className="inline-flex shrink-0 items-center justify-center font-display font-extrabold text-white shadow-inner"
      style={{ ...(fluid ? { width: "100%", aspectRatio: "1" } : { width: size, height: size }), borderRadius: radius, fontSize: size * 0.36, background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})` }}
    >
      {initials}
    </span>
  );
}

export function TeamLink({ team, short = false, size = 24 }: { team: T; short?: boolean; size?: number }) {
  return (
    <Link href={`/teams/${team.slug}/`} className="inline-flex items-center gap-2 font-medium text-navy-900 hover:text-brand-700">
      <TeamMark team={team} size={size} />
      <span>{short ? team.shortName : team.name}</span>
    </Link>
  );
}
