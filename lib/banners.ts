/**
 * Owner-supplied banner illustrations (content/supplied-images.json), built
 * into public/images/banners by scripts/assets/build_supplied.py.
 */
import cfg from "@/content/supplied-images.json";

export type Banner = { src: string; src720: string; alt: string };

const BY_PATH: Record<string, Banner> = Object.fromEntries(
  cfg.banners.map((b) => [b.path, { src: `/images/banners/${b.key}.webp`, src720: `/images/banners/${b.key}-720.webp`, alt: b.alt }]),
);
const ARTICLE_ALT: Record<string, string> = Object.fromEntries(cfg.articles.map((a) => [a.slug, a.alt]));

export const bannerFor = (path: string): Banner | undefined => BY_PATH[path];
export const suppliedArticleAlt = (slug: string): string | undefined => ARTICLE_ALT[slug];
