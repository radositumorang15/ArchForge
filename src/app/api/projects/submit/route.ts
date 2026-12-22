import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getSession } from "@/lib/auth";

// K5: hanya URL https: yang boleh disimpan (tolak javascript:/data:/http: dll).
// z.string().url() saja meloloskan skema berbahaya yang kemudian dirender
// sebagai href di portofolio. Kredensial tertanam (https://user:pass@host)
// juga ditolak agar tautan tidak bisa menyamar sebagai host lain.
const HttpsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .pipe(
    z
      .url({ protocol: /^https$/, error: "URL harus diawali https://" })
      .refine(
        (value) => {
          try {
            const parsed = new URL(value);
            return parsed.protocol === "https:" && !parsed.username && !parsed.password;
          } catch {
            return false;
          }
        },
        { error: "URL harus https:// tanpa kredensial tertanam." }
      )
  );

const ProjectSubmitSchema = z.object({
  projectId: z.string().min(1).max(200),
  repoUrl: HttpsUrlSchema,
  demoUrl: HttpsUrlSchema.optional().or(z.literal("")),
  screenshots: z.array(HttpsUrlSchema).max(6).optional(),
  rubricSelf: z.record(z.string(), z.boolean()).optional(),
  status: z.enum(["in_progress", "submitted", "completed"]).default("submitted"),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await query(
      `SELECT id, project_id, repo_url, demo_url, screenshots, rubric_self, status, created_at, updated_at
       FROM public.project_submissions
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [session.profileId]
    );
    return NextResponse.json({ submissions: rows });
  } catch (err) {
    console.error("GET /api/projects/submit error:", err);
    return NextResponse.json({ error: "Gagal memuat pengumpulan proyek." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login untuk mengumpulkan proyek." }, { status: 401 });
  }

  try {
    const parsed = ProjectSubmitSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Pastikan semua URL valid dan diawali https://.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { projectId, repoUrl, demoUrl, screenshots, rubricSelf, status } = parsed.data;
    const existing = await queryOne<{ id: number }>(
      `SELECT id FROM public.project_submissions WHERE user_id = $1 AND project_id = $2 LIMIT 1`,
      [session.profileId, projectId]
    );

    if (existing) {
      const updated = await queryOne(
        `UPDATE public.project_submissions
         SET repo_url = $1,
             demo_url = $2,
             screenshots = $3,
             rubric_self = $4,
             status = $5,
             updated_at = NOW()
         WHERE id = $6 AND user_id = $7
         RETURNING *`,
        [
          repoUrl,
          demoUrl || null,
          screenshots || [],
          JSON.stringify(rubricSelf || {}),
          status,
          existing.id,
          session.profileId,
        ]
      );
      return NextResponse.json({ success: true, submission: updated });
    }

    const inserted = await queryOne(
      `INSERT INTO public.project_submissions (user_id, project_id, repo_url, demo_url, screenshots, rubric_self, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        session.profileId,
        projectId,
        repoUrl,
        demoUrl || null,
        screenshots || [],
        JSON.stringify(rubricSelf || {}),
        status,
      ]
    );

    return NextResponse.json({ success: true, submission: inserted });
  } catch (err) {
    console.error("POST /api/projects/submit error:", err);
    return NextResponse.json({ error: "Gagal menyimpan proyek." }, { status: 500 });
  }
}
