/** Splits a page body stored in the database into named sections marked with <!-- section:key -->. */
export function sections(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  const parts = body.split(/<!--\s*section:([a-z0-9-]+)\s*-->/i);
  for (let i = 1; i < parts.length; i += 2) out[parts[i]] = parts[i + 1].trim();
  return out;
}

export type FaqItem = { q: string; a: string };
export const asFaq = (v: unknown): FaqItem[] => (Array.isArray(v) ? (v as FaqItem[]).filter((x) => x && x.q && x.a) : []);
