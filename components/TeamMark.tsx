import Link from "next/link";

type T = { slug: string; name: string; shortName: string; primaryColor: string; secondaryColor: string };

/** Original team identity mark (not an official logo): initials on the team's colour treatment. */
export function TeamMark({ team, size = 40 }: { team: T; size?: number }) {
  const initials = team.name.replace(/K\.C\./, "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-xl font-display font-extrabold text-white shadow-inner"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})` }}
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
