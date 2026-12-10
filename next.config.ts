import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const config: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/standings/", destination: "/points-table/", permanent: true },
      { source: "/fixtures/", destination: "/schedule/", permanent: true },
      { source: "/statistics/", destination: "/stats/", permanent: true },
      { source: "/rules/", destination: "/kabaddi-rules/", permanent: true },
      { source: "/season-13/", destination: "/seasons/season-13/", permanent: true },
    ];
  },
};

export default config;
