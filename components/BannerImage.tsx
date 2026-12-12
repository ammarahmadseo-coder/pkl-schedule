import type { Banner } from "@/lib/banners";

const BLANK = "/images/blank.gif"; // 1×1 transparent GIF served to phones instead of the desktop-only banner

/**
 * A reviewed owner-supplied illustration, responsive (320px to master width),
 * with explicit width/height so its box is reserved before it loads. Never
 * stretched: height follows the image's own ratio.
 * `priority`: eager loading for the image at the top of a page. High fetch
 * priority is left to the article hero, the one image that is the LCP element.
 * `desktopOnly`: on data pages (leaderboards, records) phones go straight to the
 * table; a <picture> source gives small screens a 1x1 placeholder, so they never
 * download the banner.
 */
export function BannerImage({ banner, priority = false, desktopOnly = false, sizes = "(min-width: 1024px) 560px, calc(100vw - 2rem)", className = "" }: { banner: Banner; priority?: boolean; desktopOnly?: boolean; sizes?: string; className?: string }) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={banner.src}
      srcSet={banner.srcSet}
      sizes={sizes}
      width={banner.width}
      height={banner.height}
      alt={banner.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`h-auto w-full rounded-2xl border border-slate-200 shadow-lg ${desktopOnly ? "hidden lg:block" : ""} ${className}`}
    />
  );
  if (!desktopOnly) return img;
  return (
    <picture>
      <source media="(max-width: 1023px)" srcSet={BLANK} />
      <source media="(min-width: 1024px)" srcSet={banner.srcSet} sizes={sizes} />
      {img}
    </picture>
  );
}
