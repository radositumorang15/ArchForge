import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/tracks", "/practice", "/system-design", "/learn", "/help", "/design-system"],
        disallow: ["/api/", "/settings", "/dashboard", "/review"],
      },
    ],
    sitemap: "https://archforgelearning.netlify.app/sitemap.xml",
  };
}
