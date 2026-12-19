import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getSession, getCurrentUserProfile } from "@/lib/auth";

const ProfileUpdateSchema = z.object({
  displayName: z.string().min(1).max(100),
  bio: z.string().max(400).optional(),
});

export async function GET() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const parsed = ProfileUpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Nama atau bio tidak valid." }, { status: 400 });
    }

    const { displayName, bio } = parsed.data;
    await query(
      `UPDATE public.profiles SET display_name = $1, bio = $2 WHERE id = $3`,
      [displayName.trim(), (bio ?? "").trim(), session.profileId]
    );
    await query(
      `UPDATE public.users SET name = $1 WHERE id = $2`,
      [displayName.trim(), session.userId]
    );

    const updated = await queryOne(
      `SELECT display_name, bio FROM public.profiles WHERE id = $1`,
      [session.profileId]
    );
    return NextResponse.json({ success: true, profile: updated });
  } catch (err) {
    console.error("PATCH /api/profile error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
