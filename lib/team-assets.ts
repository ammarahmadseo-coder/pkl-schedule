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

/** Team names (current and former, as they appear in official records) to slugs. */
const NAME_TO_SLUG: Record<string, string> = {
  "bengal warriorz": "bengal-warriorz", "bengal warriors": "bengal-warriorz",
  "bengaluru bulls": "bengaluru-bulls",
  "dabang delhi k.c.": "dabang-delhi", "dabang delhi kc": "dabang-delhi", "dabang delhi": "dabang-delhi",
  "gujarat giants": "gujarat-giants", "gujarat fortune giants": "gujarat-giants", "gujarat fortunegiants": "gujarat-giants",
  "haryana steelers": "haryana-steelers",
  "jaipur pink panthers": "jaipur-pink-panthers",
  "patna pirates": "patna-pirates",
  "puneri paltan": "puneri-paltan",
  "tamil thalaivas": "tamil-thalaivas",
  "telugu titans": "telugu-titans",
  "u mumba": "u-mumba",
  "up yoddhas": "up-yoddhas", "up yoddha": "up-yoddhas",
};

export function teamSlugForName(name: string): string | undefined {
  return NAME_TO_SLUG[name.trim().toLowerCase()];
}
