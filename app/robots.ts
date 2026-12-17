import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    sitemap: new URL("/sitemap.xml", site.url).href,
    rules: {
      allow: "/",
      other: { "Content-Signal": "search=yes, ai-input=yes" },
      userAgent: "*",
    },
  };
}
