import fs from "node:fs";
import path from "node:path";
import { SITE } from "./site";

const PUBLIC = path.join(process.cwd(), "public");
const exists = (rel: string) => { try { return fs.existsSync(path.join(PUBLIC, rel)); } catch { return false; } };

/**
 * Featured image for an article. Articles in content/ have a pre-generated
 * graphic; articles created later in the admin panel use the dynamic /og
 * route until scripts/assets/build_featured.py is run again.
 */
export function featuredImage(a: { slug: string; title: string }): { src: string; social: string } {
  if (exists(`images/articles/${a.slug}.webp`)) {
    return { src: `/images/articles/${a.slug}.webp`, social: `${SITE.url}/images/og/articles/${a.slug}.jpg` };
  }
  const dyn = `/og/?title=${encodeURIComponent(a.title)}`;
  return { src: dyn, social: `${SITE.url}${dyn}` };
}
