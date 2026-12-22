import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { queryOne } from "@/lib/db";
import { hashPassword, createSessionToken } from "@/lib/auth";

const RegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  email: z.string().trim().email("Format email tidak valid.").max(254),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter.")
    .max(200, "Kata sandi terlalu panjang."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "Data pendaftaran tidak valid.";
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const name = parsed.data.name;
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await hashPassword(parsed.data.password);

    // Atomic single round-trip CTE: creates user + profile + streak together (no orphan rows)
    const created = await queryOne<{
      user_id: string;
      profile_id: string;
      email: string;
      name: string;
      role: string;
    }>(
      `WITH new_user AS (
         INSERT INTO public.users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'student')
         RETURNING id, email, name, role
       ),
       new_profile AS (
         INSERT INTO public.profiles (auth_user_id, display_name, locale)
         SELECT id::text, name, 'id' FROM new_user
         RETURNING id, auth_user_id
       ),
       new_streak AS (
         INSERT INTO public.streaks (user_id, current, longest, last_day)
         SELECT id, 1, 1, CURRENT_DATE FROM new_profile
         ON CONFLICT (user_id) DO NOTHING
       )
       SELECT u.id AS user_id, p.id AS profile_id, u.email, u.name, u.role
       FROM new_user u
       JOIN new_profile p ON p.auth_user_id = u.id::text`,
      [name, email, passwordHash]
    );

    if (!created) {
      return NextResponse.json({ error: "Gagal membuat akun baru." }, { status: 500 });
    }

    const sessionPayload = {
      userId: created.user_id,
      profileId: created.profile_id,
      email: created.email,
      name: created.name,
      role: created.role,
    };

    const token = await createSessionToken(sessionPayload);
    const res = NextResponse.json({ success: true, user: sessionPayload }, { status: 201 });
    res.cookies.set("archforge_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err: any) {
    // PostgreSQL unique violation (email already registered)
    if (err?.code === "23505" || String(err?.message || "").includes("duplicate key")) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftar akun baru. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
