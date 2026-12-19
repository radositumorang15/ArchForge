import { query } from "@/lib/db";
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
    const [progressRows, streakRows, reviewRows, projectRows, interviewRows, sdRows, subRows] =
      await Promise.all([
        query<{ lesson_id: string; status: string; notes: string | null }>(
          `SELECT lesson_id, status, notes FROM public.lesson_progress WHERE user_id = $1`,
          [resolvedProfileId]
        ).catch(() => []),
        query<{ current: number; longest: number }>(
          `SELECT current, longest FROM public.streaks WHERE user_id = $1 LIMIT 1`,
          [resolvedProfileId]
        ).catch(() => []),
        query<{ due_cnt: number; total_cnt: number }>(
          `SELECT
             COUNT(*) FILTER (WHERE due <= NOW() + INTERVAL '1 hour')::int AS due_cnt,
             COUNT(*)::int AS total_cnt
           FROM public.review_cards WHERE user_id = $1`,
          [resolvedProfileId]
        ).catch(() => []),
        query<UserLearningSnapshot["projectSubmissions"][number]>(
          `SELECT project_id, repo_url, demo_url, screenshots, rubric_self, status, updated_at
           FROM public.project_submissions WHERE user_id = $1 ORDER BY updated_at DESC`,
          [resolvedProfileId]
        ).catch(() => []),
        query<UserLearningSnapshot["interviewSessions"][number]>(
          `SELECT id, kind, title, started_at, outcome
           FROM public.interview_sessions WHERE user_id = $1 ORDER BY started_at DESC LIMIT 10`,
          [resolvedProfileId]
        ).catch(() => []),
        query<UserLearningSnapshot["sdAttempts"][number]>(
          `SELECT id, scenario_id, score, created_at
           FROM public.sd_attempts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`,
          [resolvedProfileId]
        ).catch(() => []),
        query<UserLearningSnapshot["recentSubmissions"][number]>(
          `SELECT exercise_id, language, passed, created_at
           FROM public.submissions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
          [resolvedProfileId]
        ).catch(() => []),
      ]);

    const completedLessonIds = new Set<string>();
    const startedLessonIds = new Set<string>();
    const notesByLesson = new Map<string, string>();
    for (const r of progressRows) {
      if (r.status === "completed") completedLessonIds.add(r.lesson_id);
      else startedLessonIds.add(r.lesson_id);
      if (r.notes) notesByLesson.set(r.lesson_id, r.notes);
    }

    return {
      completedLessonIds,
      startedLessonIds,
      notesByLesson,
      streakCurrent: streakRows[0]?.current ?? 0,
      streakLongest: streakRows[0]?.longest ?? 0,
      dueReviewCount: reviewRows[0]?.due_cnt ?? 0,
      totalReviewCards: reviewRows[0]?.total_cnt ?? 0,
      completedProjectsCount: projectRows.filter(
        (p) => p.status === "submitted" || p.status === "completed"
      ).length,
      projectSubmissions: projectRows,
      interviewSessions: interviewRows,
      sdAttempts: sdRows,
      recentSubmissions: subRows,
    };
  } catch (err) {
    console.error("getUserLearningSnapshot error:", err);
    return empty;
  }
}
