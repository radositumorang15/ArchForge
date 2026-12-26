import { NextRequest, NextResponse } from "next/server";
import { getContentCatalog } from "@/lib/content-db";
import { getSession, isDatabaseConfigured } from "@/lib/auth";
import { queryOne } from "@/lib/db";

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

  // Live SQL verification directly against Neon (not a formula!)
  let dbVerification: Record<string, unknown> | null = null;
  if (isDatabaseConfigured()) {
    dbVerification = await queryOne<{
      tracks_sql: number;
      modules_sql: number;
      lessons_sql: number;
      exercises_sql: number;
      content_version: string | null;
      k19_body_chars: number | null;
      k19_has_bloodhound: boolean | null;
    }>(
      `SELECT
         (SELECT count(*)::int FROM public.af_tracks) AS tracks_sql,
         (SELECT count(*)::int FROM public.af_modules) AS modules_sql,
         (SELECT count(*)::int FROM public.af_lessons) AS lessons_sql,
         (SELECT count(*)::int FROM public.af_exercises) AS exercises_sql,
         (SELECT value FROM public.af_meta WHERE key = 'content_version') AS content_version,
         (SELECT length(body_md)::int FROM public.af_lessons WHERE id = 'cyber-security-exp-19-keamanan-active-directory-dan-identi') AS k19_body_chars,
         (SELECT (body_md ILIKE '%BloodHound%') FROM public.af_lessons WHERE id = 'cyber-security-exp-19-keamanan-active-directory-dan-identi') AS k19_has_bloodhound`
    ).catch(() => null);
  }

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
    dbVerification,
  });
}
