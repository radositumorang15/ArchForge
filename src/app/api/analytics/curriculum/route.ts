import { NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/analytics/curriculum
 * Live learner drop-off, exercise difficulty, and track engagement metrics from Neon PostgreSQL.
 * Automatically flags `sampleSizeWarning: true` when active learners < 100 so small-sample
 * anecdotes are never mistaken for statistically significant drop-off curves.
 */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi pada environment ini." },
      { status: 503 }
    );
  }

  try {
    const summary = await queryOne<{
      registered_users: number;
      active_learners: number;
      total_progress_rows: number;
      completed_lessons_total: number;
      total_submissions: number;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM public.profiles) AS registered_users,
        (SELECT COUNT(DISTINCT user_id)::int FROM (
          SELECT user_id FROM public.lesson_progress
          UNION
          SELECT user_id FROM public.submissions
        ) u) AS active_learners,
        (SELECT COUNT(*)::int FROM public.lesson_progress) AS total_progress_rows,
        (SELECT COUNT(*)::int FROM public.lesson_progress WHERE status = 'completed') AS completed_lessons_total,
        (SELECT COUNT(*)::int FROM public.submissions) AS total_submissions
    `);

    const lessonDropoffs = await query<{
      lesson_id: string;
      track_id: string | null;
      title: string | null;
      started_users: number;
      completed_users: number;
      completion_rate_pct: number;
    }>(`
      SELECT
        lp.lesson_id,
        l.track_id,
        l.title,
        COUNT(DISTINCT lp.user_id)::int AS started_users,
        COUNT(DISTINCT lp.user_id) FILTER (WHERE lp.status = 'completed')::int AS completed_users,
        ROUND(
          100.0 * COUNT(DISTINCT lp.user_id) FILTER (WHERE lp.status = 'completed')
          / NULLIF(COUNT(DISTINCT lp.user_id), 0),
          1
        )::float AS completion_rate_pct
      FROM public.lesson_progress lp
      LEFT JOIN public.af_lessons l ON l.id = lp.lesson_id
      GROUP BY lp.lesson_id, l.track_id, l.title
      ORDER BY completion_rate_pct ASC, started_users DESC
      LIMIT 20
    `);

    const hardestExercises = await query<{
      exercise_id: string;
      attempts: number;
      distinct_users: number;
      pass_rate_pct: number;
    }>(`
      SELECT
        exercise_id,
        COUNT(*)::int AS attempts,
        COUNT(DISTINCT user_id)::int AS distinct_users,
        ROUND(
          100.0 * COUNT(*) FILTER (WHERE passed = true) / NULLIF(COUNT(*), 0),
          1
        )::float AS pass_rate_pct
      FROM public.submissions
      GROUP BY exercise_id
      ORDER BY pass_rate_pct ASC, attempts DESC
      LIMIT 20
    `);

    const trackEngagement = await query<{
      track_id: string;
      active_users: number;
      completed_lessons: number;
    }>(`
      SELECT
        COALESCE(l.track_id, 'unknown') AS track_id,
        COUNT(DISTINCT lp.user_id)::int AS active_users,
        COUNT(*) FILTER (WHERE lp.status = 'completed')::int AS completed_lessons
      FROM public.lesson_progress lp
      LEFT JOIN public.af_lessons l ON l.id = lp.lesson_id
      GROUP BY COALESCE(l.track_id, 'unknown')
      ORDER BY active_users DESC, completed_lessons DESC
    `);

    const activeLearners = summary?.active_learners ?? 0;

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      summary: {
        registeredUsers: summary?.registered_users ?? 0,
        activeLearners,
        totalProgressRows: summary?.total_progress_rows ?? 0,
        completedLessonsTotal: summary?.completed_lessons_total ?? 0,
        totalSubmissions: summary?.total_submissions ?? 0,
      },
      sampleSizeWarning: activeLearners < 100,
      sampleSizeNote:
        activeLearners < 100
          ? `Active learners (${activeLearners}) masih di bawah 100 — angka drop-off belum signifikan secara statistik untuk keputusan kurikulum besar.`
          : "Ukuran sampel memadai untuk analisis drop-off kurikulum.",
      lessonDropoffs,
      hardestExercises,
      trackEngagement,
    });
  } catch (err) {
    console.error("[analytics/curriculum] error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil analytics kurikulum dari Neon." },
      { status: 500 }
    );
  }
}
