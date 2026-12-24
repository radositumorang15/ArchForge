import { NextRequest, NextResponse } from "next/server";
import { getContentCatalog } from "@/lib/content-db";
import { getSession } from "@/lib/auth";

let lastManualRefreshAt = 0;
const REFRESH_COOLDOWN_MS = 60_000;

export async function GET(req: NextRequest) {
  const wantsRefresh = req.nextUrl.searchParams.get("refresh") === "1";
  let allowRefresh = false;

  if (wantsRefresh) {
    const session = await getSession();
    const isAdmin = session?.role === "admin";
    const cooldownPassed = Date.now() - lastManualRefreshAt > REFRESH_COOLDOWN_MS;
    if (isAdmin || cooldownPassed) {
      allowRefresh = true;
      lastManualRefreshAt = Date.now();
    }
  }

  const cat = await getContentCatalog(allowRefresh);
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
