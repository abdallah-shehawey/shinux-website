import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Endpoints and staff screens: nothing here is a page to read. The sign-in
      // and account pages are NOT listed — they carry a noindex tag, and a
      // crawler has to be allowed in to see it.
      disallow: ["/api/", "/auth/", "/admin/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
