/**
 * Central registry of supplied team logos (public/images/teams/).
 * Built from assets-source/teams by scripts/assets/build_assets.py.
 * TeamMark falls back to an initials badge for any slug set to false.
 */
export const TEAM_LOGOS: Record<string, boolean> = {
  "bengal-warriorz": true,
  "bengaluru-bulls": true,
  "dabang-delhi": true,
  "gujarat-giants": true,
  "haryana-steelers": true,
  "jaipur-pink-panthers": true,
  "patna-pirates": true,
  "puneri-paltan": true,
  "tamil-thalaivas": true,
  "telugu-titans": true,
  "u-mumba": true,
  "up-yoddhas": true,
};

export function teamLogo(slug: string, size: number): string | null {
  if (!TEAM_LOGOS[slug]) return null;
  return `/images/teams/${slug}${size <= 48 ? "-96" : size <= 80 ? "-160" : ""}.webp`;
}
