import { NextResponse } from "next/server";
import { RAW_PROJECTS, RAW_TRACKS } from "@/lib/content-store";

export async function GET() {
  const trackMap = new Map(RAW_TRACKS.map((t) => [t.id, t]));
  const projects = RAW_PROJECTS.map((p) => {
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
