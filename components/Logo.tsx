/** The supplied PKLSchedule logo (public/images/brand/). */
export function Logo({ height = 44, priority = true }: { height?: number; light?: boolean; priority?: boolean }) {
  const width = Math.round((height * 1987) / 639);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/brand/logo-360.webp"
      srcSet="/images/brand/logo-360.webp 360w, /images/brand/logo.webp 720w"
      sizes={`(max-width: 640px) min(${width}px, 90vw), ${width}px`}
      width={width}
      height={height}
      alt="PKL Schedule"
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      style={{ width, height: "auto", maxWidth: "100%" }}
    />
  );
}
