import { featuredImage } from "@/lib/media";
import { suppliedArticleAlt } from "@/lib/banners";

/**
 * Article featured image: an original 1200x628 graphic generated per article
 * by scripts/assets/build_featured.py (public/images/articles/<slug>.webp),
 * or the owner-supplied illustration with its own alt text (build_supplied.py).
 */
export function ArticleThumb({ slug, title, alt, priority = false }: { slug: string; title: string; alt: string; priority?: boolean }) {
  const { src } = featuredImage({ slug, title });
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={1200}
      height={628}
      alt={suppliedArticleAlt(slug) ?? alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className="aspect-[1200/628] h-auto w-full bg-navy-900 object-cover"
    />
  );
}
