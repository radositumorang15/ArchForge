import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card, type Grade, State } from "ts-fsrs";
import { query, queryOne } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getDefaultSrsCards } from "@/lib/content-store";

const f = fsrs(generatorParameters({ enable_fuzz: false }));

const ReviewSchema = z.object({
  cardId: z.number().int(),
  rating: z.number().int().min(1).max(4),
});

// K2: learning_steps & scheduled_days WAJIB ikut disimpan/dibaca. Tanpa
// learning_steps, ts-fsrs menganggap kartu selalu di langkah learning
// pertama sehingga rating Good menjadwalkan +10 menit selamanya dan kartu
// tidak pernah lulus ke state Review (hanya Easy yang lulus).
let fsrsColumnsReady: Promise<void> | null = null;

/**
 * Migrasi kolom idempoten untuk DB lama (ADD COLUMN IF NOT EXISTS),
 * dijalankan sekali per proses server. Ini membuat deploy kode baru aman
 * walau `node src/scripts/migrate.js` belum dijalankan manual; script
 * migrasi tetap memuat ALTER yang sama untuk jalur manual.
 */
function ensureFsrsColumns(): Promise<void> {
  if (!fsrsColumnsReady) {
    fsrsColumnsReady = (async () => {
      await query(
        `ALTER TABLE public.review_cards
           ADD COLUMN IF NOT EXISTS scheduled_days int NOT NULL DEFAULT 0,
           ADD COLUMN IF NOT EXISTS learning_steps int NOT NULL DEFAULT 0`
      );
    })().catch((err) => {
      // Izinkan percobaan berikutnya mencoba lagi, jangan cache kegagalan.
      fsrsColumnsReady = null;
      throw err;
    });
  }
  return fsrsColumnsReady;
}

interface ReviewCardRow {
  due: string;
  stability: number | null;
  difficulty: number | null;
  scheduled_days: number | null;
  learning_steps: number | null;
  state: number;
  reps: number | null;
  lapses: number | null;
  last_review: string | null;
}

function dbRowToCard(row: ReviewCardRow): Card {
  const base = createEmptyCard(new Date(row.due));
  return {
    ...base,
    due: new Date(row.due),
    stability: row.stability ?? base.stability,
    difficulty: row.difficulty ?? base.difficulty,
    scheduled_days: row.scheduled_days ?? base.scheduled_days,
    learning_steps: row.learning_steps ?? base.learning_steps,
    state: (row.state as State) ?? State.New,
    reps: row.reps ?? 0,
    lapses: row.lapses ?? 0,
    last_review: row.last_review ? new Date(row.last_review) : undefined,
  };
}

function toGrade(rating: number): Grade {
  switch (rating) {
    case 1:
      return Rating.Again;
    case 2:
      return Rating.Hard;
    case 3:
      return Rating.Good;
    default:
      return Rating.Easy;
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureFsrsColumns();
    let rows = await query<{
      id: number;
      source_id: string;
      question: string | null;
      answer: string | null;
      track: string | null;
      due: string;
      stability: number | null;
      difficulty: number | null;
      scheduled_days: number | null;
      learning_steps: number | null;
      state: number;
      reps: number | null;
      lapses: number | null;
      last_review: string | null;
    }>(
      `SELECT id, source_id, question, answer, track, due, stability, difficulty, scheduled_days, learning_steps, state, reps, lapses, last_review
       FROM public.review_cards
       WHERE user_id = $1 AND due <= NOW()
       ORDER BY due ASC
       LIMIT 30`,
      [session.profileId]
    );

    // Seed starter cards for a brand-new user if their deck is completely empty
    if (rows.length === 0) {
      const total = await queryOne<{ cnt: number }>(
        `SELECT COUNT(*)::int AS cnt FROM public.review_cards WHERE user_id = $1`,
        [session.profileId]
      );
      if ((total?.cnt ?? 0) === 0) {
        const starters = getDefaultSrsCards();
        for (const s of starters) {
          await query(
            `INSERT INTO public.review_cards (user_id, source_id, question, answer, track, due, stability, difficulty, scheduled_days, learning_steps, state, reps, lapses)
             VALUES ($1, $2, $3, $4, $5, NOW(), 0, 0, 0, 0, 0, 0, 0)`,
            [session.profileId, s.sourceId, s.question, s.answer, s.track]
          );
        }
        rows = await query(
          `SELECT id, source_id, question, answer, track, due, stability, difficulty, scheduled_days, learning_steps, state, reps, lapses, last_review
           FROM public.review_cards
           WHERE user_id = $1 AND due <= NOW()
           ORDER BY due ASC
           LIMIT 30`,
          [session.profileId]
        );
      }
    }

    const totalRow = await queryOne<{ cnt: number }>(
      `SELECT COUNT(*)::int AS cnt FROM public.review_cards WHERE user_id = $1`,
      [session.profileId]
    );

    return NextResponse.json({
      cards: rows.map((r) => ({
        id: Number(r.id),
        sourceId: r.source_id,
        question: r.question || r.source_id,
        answer: r.answer || "",
        track: r.track || "Umum",
        due: r.due,
        stability: r.stability ?? 0,
        difficulty: r.difficulty ?? 0,
        scheduledDays: r.scheduled_days ?? 0,
        learningSteps: r.learning_steps ?? 0,
        state: r.state ?? 0,
        reps: r.reps ?? 0,
        lapses: r.lapses ?? 0,
        lastReview: r.last_review,
      })),
      totalDeckCount: totalRow?.cnt ?? rows.length,
    });
  } catch (err) {
    console.error("GET /api/review error:", err);
    return NextResponse.json({ error: "Gagal memuat kartu review." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login untuk menyimpan review SRS." }, { status: 401 });
  }

  try {
    await ensureFsrsColumns();
    const parsed = ReviewSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload review tidak valid." }, { status: 400 });
    }

    const { cardId, rating } = parsed.data;
    const row = await queryOne<ReviewCardRow & { id: number }>(
      `SELECT id, due, stability, difficulty, scheduled_days, learning_steps, state, reps, lapses, last_review
       FROM public.review_cards
       WHERE id = $1 AND user_id = $2`,
      [cardId, session.profileId]
    );

    if (!row) {
      return NextResponse.json({ error: "Kartu review tidak ditemukan." }, { status: 404 });
    }

    const now = new Date();
    const card = dbRowToCard(row);
    const grade = toGrade(rating);
    const result = f.next(card, now, grade);
    const nextCard = result.card;

    await query(
      `INSERT INTO public.review_logs (card_id, rating, reviewed_at)
       VALUES ($1, $2, NOW())`,
      [cardId, rating]
    );

    await query(
      `UPDATE public.review_cards
       SET due = $1,
           stability = $2,
           difficulty = $3,
           scheduled_days = $4,
           learning_steps = $5,
           state = $6,
           reps = $7,
           lapses = $8,
           last_review = $9
       WHERE id = $10 AND user_id = $11`,
      [
        nextCard.due.toISOString(),
        nextCard.stability,
        nextCard.difficulty,
        nextCard.scheduled_days,
        nextCard.learning_steps,
        nextCard.state,
        nextCard.reps,
        nextCard.lapses,
        now.toISOString(),
        cardId,
        session.profileId,
      ]
    );

    return NextResponse.json({
      success: true,
      nextDue: nextCard.due.toISOString(),
      stability: nextCard.stability,
      difficulty: nextCard.difficulty,
      scheduledDays: nextCard.scheduled_days,
      learningSteps: nextCard.learning_steps,
      state: nextCard.state,
      reps: nextCard.reps,
    });
  } catch (err) {
    console.error("POST /api/review error:", err);
    return NextResponse.json({ error: "Gagal menyimpan review." }, { status: 500 });
  }
}
