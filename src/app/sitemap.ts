import type { MetadataRoute } from "next";
import { RAW_TRACKS } from "@/lib/content-store";

const BASE = "https://archforgelearning.netlify.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${BASE}/tracks`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${BASE}/practice`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.85 },
    { url: `${BASE}/system-design`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.85 },
    { url: `${BASE}/help`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 },
  ];

  const trackRoutes = RAW_TRACKS.map((t) => ({
    url: `${BASE}/tracks/${t.id}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...trackRoutes];
}
