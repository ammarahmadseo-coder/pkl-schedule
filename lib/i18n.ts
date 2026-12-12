import t from "@/content/translations.json";
import { abs } from "./site";

/** Language versions of a page (content/translations.json), or undefined. */
export function translationsFor(path: string): { en: string; hi: string } | undefined {
  return t.pairs.find((p) => p.en === path || p.hi === path);
}

/** hreflang map for Next metadata: reciprocal, self-referencing, English as x-default. */
export function hreflang(path: string): Record<string, string> | undefined {
  const p = translationsFor(path);
  return p ? { en: abs(p.en), hi: abs(p.hi), "x-default": abs(p.en) } : undefined;
}
