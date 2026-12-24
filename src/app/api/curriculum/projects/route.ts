import { NextResponse } from "next/server";
import { getContentCatalog } from "@/lib/content-db";

export async function GET() {
  const catalog = await getContentCatalog();
  const trackMap = new Map(catalog.tracks.map((t) => [t.id, t]));
  const projects = catalog.projects.map((p) => {
    const tId = p.track || p.tracks?.[0] || "cross-track";
    const t = trackMap.get(tId);
    return {
      ...p,
      trackId: tId,
      trackSlug: t?.id || "tracks",
      trackTitle: t ? `Track ${t.code} — ${t.title}` : "Lintas Track (Capstone)",
    };
  });
  return NextResponse.json({ projects });
}
