import { featuredImage } from "@/lib/media";

/**
 * Article featured image (see lib/media.ts for where it comes from). Width and
 * height are always set so the card keeps its 1200x628 box while loading.
 * `sizes` matches the layout: full content column on the article page, grid
 * card elsewhere.
 */
export function ArticleThumb({ slug, title, alt, section, priority = false, variant = "card" }: { slug: string; title: string; alt: string; section?: string | null; priority?: boolean; variant?: "card" | "hero" }) {
  const f = featuredImage({ slug, title, section });
  const sizes = variant === "hero" ? "(min-width: 1024px) 760px, calc(100vw - 2rem)" : "(min-width: 1024px) 380px, (min-width: 640px) 46vw, calc(100vw - 2rem)";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={f.src}
      srcSet={f.srcSet}
      sizes={f.srcSet ? sizes : undefined}
      width={f.width}
      height={f.height}
      alt={f.alt ?? alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className="aspect-[1734/907] h-auto w-full bg-navy-900 object-cover"
    />
  );
}
