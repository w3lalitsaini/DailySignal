import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/api";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/api/", "/login", "/register", "/verify-email", "/forgot-password", "/reset-password"]
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
