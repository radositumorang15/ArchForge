import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getSession } from "@/lib/auth";

const SubmissionSchema = z.object({
  exerciseId: z.string().min(1).max(200),
  language: z.string().min(1).max(40),
  code: z.string().max(100000),
  passed: z.boolean(),
  result: z.any().optional(),
  srsCard: z
    .object({
      sourceId: z.string().min(1).max(200),
      question: z.string().min(1).max(2000),
      answer: z.string().min(1).max(4000),
      track: z.string().min(1).max(80),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ saved: false, reason: "unauthenticated" }, { status: 200 });
  }

  try {
    const parsed = SubmissionSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload submission tidak valid." }, { status: 400 });
    }

    const { exerciseId, language, code, passed, result, srsCard } = parsed.data;

    await query(
      `INSERT INTO public.submissions (user_id, exercise_id, language, code, passed, result)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [session.profileId, exerciseId, language, code, passed, JSON.stringify(result || {})]
    );

    // PRD FR-40: Auto-create SRS card when a user answers incorrectly
    if (!passed && srsCard) {
      const existing = await queryOne<{ id: number }>(
        `SELECT id FROM public.review_cards WHERE user_id = $1 AND source_id = $2 LIMIT 1`,
        [session.profileId, srsCard.sourceId]
      );
      if (!existing) {
        await query(
          `INSERT INTO public.review_cards (user_id, source_id, question, answer, track, due, stability, difficulty, state, reps, lapses)
           VALUES ($1, $2, $3, $4, $5, NOW(), 0, 0, 0, 0, 1)`,
          [session.profileId, srsCard.sourceId, srsCard.question, srsCard.answer, srsCard.track]
        );
      }
    }

    return NextResponse.json({ success: true, saved: true });
  } catch (err) {
    console.error("POST /api/submissions error:", err);
    return NextResponse.json({ error: "Gagal menyimpan submission." }, { status: 500 });
  }
}
