import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getSession } from "@/lib/auth";

const ProgressSchema = z.object({
  lessonId: z.string().min(1).max(200),
  status: z.enum(["started", "completed"]),
  notes: z.string().max(10000).optional().nullable(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const progressRows = await query<{
      lesson_id: string;
      status: string;
      notes: string | null;
      updated_at: string;
    }>(
      `SELECT lesson_id, status, notes, updated_at
       FROM public.lesson_progress
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [session.profileId]
    );

    const streak = await queryOne<{
      current: number;
      longest: number;
      last_day: string | null;
    }>(
      `SELECT current, longest, last_day::text
       FROM public.streaks
       WHERE user_id = $1`,
      [session.profileId]
    );

    return NextResponse.json({
      progress: progressRows,
      completedLessonIds: progressRows
        .filter((r) => r.status === "completed")
        .map((r) => r.lesson_id),
      streak: {
        current: streak?.current ?? 0,
        longest: streak?.longest ?? 0,
        lastDay: streak?.last_day ?? null,
      },
    });
  } catch (err) {
    console.error("GET /api/progress error:", err);
    return NextResponse.json({ error: "Gagal memuat progres." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login untuk menyimpan progres." }, { status: 401 });
  }

  try {
    const parsed = ProgressSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Input progres tidak valid.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { lessonId, status, notes } = parsed.data;

    await query(
      `INSERT INTO public.lesson_progress (user_id, lesson_id, status, notes, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id, lesson_id)
       DO UPDATE SET
         status = CASE
           WHEN lesson_progress.status = 'completed' THEN 'completed'
           ELSE EXCLUDED.status
         END,
         notes = COALESCE(EXCLUDED.notes, lesson_progress.notes),
         updated_at = NOW()`,
      [session.profileId, lessonId, status, notes ?? null]
    );

    // Update daily streak when user completes a lesson
    if (status === "completed") {
      await query(
        `INSERT INTO public.streaks (user_id, current, longest, last_day)
         VALUES ($1, 1, 1, CURRENT_DATE)
         ON CONFLICT (user_id) DO UPDATE SET
           current = CASE
             WHEN streaks.last_day = CURRENT_DATE THEN GREATEST(streaks.current, 1)
             WHEN streaks.last_day = CURRENT_DATE - INTERVAL '1 day' THEN streaks.current + 1
             ELSE 1
           END,
           longest = GREATEST(
             streaks.longest,
             CASE
               WHEN streaks.last_day = CURRENT_DATE THEN GREATEST(streaks.current, 1)
               WHEN streaks.last_day = CURRENT_DATE - INTERVAL '1 day' THEN streaks.current + 1
               ELSE 1
             END
           ),
           last_day = CURRENT_DATE`,
        [session.profileId]
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /api/progress error:", err);
    return NextResponse.json({ error: "Gagal menyimpan progres." }, { status: 500 });
  }
}
