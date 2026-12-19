import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getSession } from "@/lib/auth";

const AttemptSchema = z.object({
  scenarioId: z.string().min(1).max(120),
  graph: z.any(),
  adrNotes: z.string().max(10000).optional(),
  simResult: z.any().optional(),
  score: z.number().int().min(0).max(100).optional(),
  rubric: z.any().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await query(
      `SELECT id, scenario_id, adr_notes, score, rubric, sim_result, created_at
       FROM public.sd_attempts
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [session.profileId]
    );
    return NextResponse.json({ attempts: rows });
  } catch (err) {
    console.error("GET /api/sd/attempts error:", err);
    return NextResponse.json({ error: "Gagal memuat percobaan simulator." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login untuk menyimpan ADR & hasil simulasi." }, { status: 401 });
  }

  try {
    const parsed = AttemptSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Data simulasi tidak valid." }, { status: 400 });
    }

    const { scenarioId, graph, adrNotes, simResult, score, rubric } = parsed.data;
    const inserted = await queryOne(
      `INSERT INTO public.sd_attempts (user_id, scenario_id, graph, adr_notes, sim_result, score, rubric)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, scenario_id, score, created_at`,
      [
        session.profileId,
        scenarioId,
        JSON.stringify(graph),
        adrNotes || "",
        JSON.stringify(simResult || {}),
        score ?? 0,
        JSON.stringify(rubric || {}),
      ]
    );
    return NextResponse.json({ success: true, attempt: inserted });
  } catch (err) {
    console.error("POST /api/sd/attempts error:", err);
    return NextResponse.json({ error: "Gagal menyimpan simulasi." }, { status: 500 });
  }
}
