import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/api/", "/login", "/blog", "/*?mode=*"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
