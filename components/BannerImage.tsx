import type { Banner } from "@/lib/banners";

/** A supplied 1200x628 banner illustration, responsive, never stretched.
 * Loaded eagerly at the top of a page but without high fetch priority, so it
 * does not compete with the heading text that is the mobile LCP element. */
export function BannerImage({ banner, priority = false, className = "" }: { banner: Banner; priority?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={banner.src}
      srcSet={`${banner.src720} 720w, ${banner.src} 1200w`}
      sizes="(min-width: 1024px) 560px, 100vw"
      width={1200}
      height={628}
      alt={banner.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`h-auto w-full rounded-2xl border border-white/10 shadow-2xl ${className}`}
    />
  );
}
