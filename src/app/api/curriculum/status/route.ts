import { NextRequest, NextResponse } from "next/server";
import { getContentCatalog } from "@/lib/content-db";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const cat = await getContentCatalog(refresh);
  return NextResponse.json({
    source: cat.source,
    loadedAt: new Date(cat.loadedAt).toISOString(),
    counts: {
      tracks: cat.tracks.length,
      modules: cat.modules.length,
      lessons: cat.lessons.length,
      interactiveLessons: cat.lessons.filter((l) => Boolean(l.interactiveConfig)).length,
      exercises: cat.exercises.length,
      dsa: cat.dsaProblems.length,
      sdScenarios: cat.sdScenarios.length,
      projects: cat.projects.length,
    },
  });
}
