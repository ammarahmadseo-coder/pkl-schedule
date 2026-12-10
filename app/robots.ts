import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] }],
    // /search/ is not blocked: crawlers must be able to fetch it to see its noindex directive.
    sitemap: abs("/sitemap.xml"),
  };
}
