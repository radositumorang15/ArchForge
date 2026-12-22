import { query, queryOne } from "@/lib/db";
import { getCurrentUserProfile, isDatabaseConfigured } from "@/lib/auth";

export interface UserLearningSnapshot {
  completedLessonIds: Set<string>;
  startedLessonIds: Set<string>;
  notesByLesson: Map<string, string>;
  streakCurrent: number;
  streakLongest: number;
  dueReviewCount: number;
  totalReviewCards: number;
  completedProjectsCount: number;
  projectSubmissions: Array<{
    project_id: string;
    repo_url: string;
    demo_url: string | null;
    screenshots: string[] | null;
    rubric_self: Record<string, boolean> | null;
    status: string;
    updated_at: string;
  }>;
  interviewSessions: Array<{
    id: number;
    kind: string;
    title: string;
    started_at: string;
    outcome: any;
  }>;
  sdAttempts: Array<{
    id: number;
    scenario_id: string;
    score: number | null;
    created_at: string;
  }>;
  recentSubmissions: Array<{
    exercise_id: string;
    language: string;
    passed: boolean;
    created_at: string;
  }>;
}

/** Lightweight 1-query helper for /tracks, /tracks/[track], and /learn pages. */
export async function getUserLessonProgress(profileId?: string | null): Promise<{
  completedLessonIds: Set<string>;
  startedLessonIds: Set<string>;
  notesByLesson: Map<string, string>;
}> {
  const completedLessonIds = new Set<string>();
  const startedLessonIds = new Set<string>();
  const notesByLesson = new Map<string, string>();
  if (!profileId || !isDatabaseConfigured()) {
    return { completedLessonIds, startedLessonIds, notesByLesson };
  }

  try {
    const rows = await query<{ lesson_id: string; status: string; notes: string | null }>(
      `SELECT lesson_id, status, notes FROM public.lesson_progress WHERE user_id = $1`,
      [profileId]
    );
    for (const r of rows) {
      if (r.status === "completed") completedLessonIds.add(r.lesson_id);
      else startedLessonIds.add(r.lesson_id);
      if (r.notes) notesByLesson.set(r.lesson_id, r.notes);
    }
  } catch (err) {
    console.error("getUserLessonProgress error:", err);
  }
  return { completedLessonIds, startedLessonIds, notesByLesson };
}

/** Lightweight 1-query helper for /practice. */
export async function getUserSolvedExerciseIds(profileId?: string | null): Promise<string[]> {
  if (!profileId || !isDatabaseConfigured()) return [];
  try {
    const rows = await query<{ exercise_id: string }>(
      `SELECT DISTINCT exercise_id FROM public.submissions WHERE user_id = $1 AND passed = true`,
      [profileId]
    );
    return rows.map((r) => r.exercise_id);
  } catch (err) {
    console.error("getUserSolvedExerciseIds error:", err);
    return [];
  }
}

/** Lightweight 1-query helper for /projects and /portfolio. */
export async function getUserProjectSubmissions(
  profileId?: string | null
): Promise<UserLearningSnapshot["projectSubmissions"]> {
  if (!profileId || !isDatabaseConfigured()) return [];
  try {
    return await query<UserLearningSnapshot["projectSubmissions"][number]>(
      `SELECT project_id, repo_url, demo_url, screenshots, rubric_self, status, updated_at
       FROM public.project_submissions WHERE user_id = $1 ORDER BY updated_at DESC`,
      [profileId]
    );
  } catch (err) {
    console.error("getUserProjectSubmissions error:", err);
    return [];
  }
}

/**
 * Full snapshot fetched in ONE single SQL round-trip (JSON aggregation)
 * instead of 7 separate cross-region queries.
 */
export async function getUserLearningSnapshot(profileId?: string | null): Promise<UserLearningSnapshot> {
  const empty: UserLearningSnapshot = {
    completedLessonIds: new Set(),
    startedLessonIds: new Set(),
    notesByLesson: new Map(),
    streakCurrent: 0,
    streakLongest: 0,
    dueReviewCount: 0,
    totalReviewCards: 0,
    completedProjectsCount: 0,
    projectSubmissions: [],
    interviewSessions: [],
    sdAttempts: [],
    recentSubmissions: [],
  };

  if (!isDatabaseConfigured()) return empty;

  let resolvedProfileId = profileId || null;
  if (!resolvedProfileId) {
    const profile = await getCurrentUserProfile();
    resolvedProfileId = profile?.profileId || null;
  }
  if (!resolvedProfileId) return empty;

  try {
    const row = await queryOne<{
      progress: Array<{ lesson_id: string; status: string; notes: string | null }>;
      streak: { current: number; longest: number } | null;
      review_stats: { due_cnt: number; total_cnt: number } | null;
      projects: UserLearningSnapshot["projectSubmissions"];
      interviews: UserLearningSnapshot["interviewSessions"];
      sd_attempts: UserLearningSnapshot["sdAttempts"];
      submissions: UserLearningSnapshot["recentSubmissions"];
    }>(
      `SELECT
        COALESCE((
          SELECT json_agg(json_build_object('lesson_id', lp.lesson_id, 'status', lp.status, 'notes', lp.notes))
          FROM public.lesson_progress lp WHERE lp.user_id = $1
        ), '[]'::json) AS progress,
        (
          SELECT json_build_object('current', s.current, 'longest', s.longest)
          FROM public.streaks s WHERE s.user_id = $1 LIMIT 1
        ) AS streak,
        (
          SELECT json_build_object(
            'due_cnt', COUNT(*) FILTER (WHERE rc.due <= NOW() + INTERVAL '1 hour')::int,
            'total_cnt', COUNT(*)::int
          )
          FROM public.review_cards rc WHERE rc.user_id = $1
        ) AS review_stats,
        COALESCE((
          SELECT json_agg(p_row)
          FROM (
            SELECT project_id, repo_url, demo_url, screenshots, rubric_self, status, updated_at
            FROM public.project_submissions WHERE user_id = $1 ORDER BY updated_at DESC
          ) p_row
        ), '[]'::json) AS projects,
        COALESCE((
          SELECT json_agg(i_row)
          FROM (
            SELECT id, kind, title, started_at, outcome
            FROM public.interview_sessions WHERE user_id = $1 ORDER BY started_at DESC LIMIT 10
          ) i_row
        ), '[]'::json) AS interviews,
        COALESCE((
          SELECT json_agg(sd_row)
          FROM (
            SELECT id, scenario_id, score, created_at
            FROM public.sd_attempts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10
          ) sd_row
        ), '[]'::json) AS sd_attempts,
        COALESCE((
          SELECT json_agg(sub_row)
          FROM (
            SELECT exercise_id, language, passed, created_at
            FROM public.submissions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30
          ) sub_row
        ), '[]'::json) AS submissions`,
      [resolvedProfileId]
    );

    if (!row) return empty;

    const completedLessonIds = new Set<string>();
    const startedLessonIds = new Set<string>();
    const notesByLesson = new Map<string, string>();
    for (const r of row.progress || []) {
      if (r.status === "completed") completedLessonIds.add(r.lesson_id);
      else startedLessonIds.add(r.lesson_id);
      if (r.notes) notesByLesson.set(r.lesson_id, r.notes);
    }

    const projects = row.projects || [];
    return {
      completedLessonIds,
      startedLessonIds,
      notesByLesson,
      streakCurrent: row.streak?.current ?? 0,
      streakLongest: row.streak?.longest ?? 0,
      dueReviewCount: row.review_stats?.due_cnt ?? 0,
      totalReviewCards: row.review_stats?.total_cnt ?? 0,
      completedProjectsCount: projects.filter(
        (p) => p.status === "submitted" || p.status === "completed"
      ).length,
      projectSubmissions: projects,
      interviewSessions: row.interviews || [],
      sdAttempts: row.sd_attempts || [],
      recentSubmissions: row.submissions || [],
    };
  } catch (err) {
    console.error("getUserLearningSnapshot error:", err);
    return empty;
  }
}
