import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { queryOne } from "@/lib/db";
import { verifyPassword, createSessionToken, ensureDemoUser } from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").max(254),
  password: z.string().min(1, "Kata sandi wajib diisi.").max(200),
});

function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set("archforge_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
    }

    if ((body as { isDemo?: boolean }).isDemo) {
      const demoSession = await ensureDemoUser();
      const token = await createSessionToken(demoSession);
      const res = NextResponse.json({ success: true, user: demoSession });
      setSessionCookie(res, token);
      return res;
    }

    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "Email dan kata sandi wajib diisi.";
      return NextResponse.json({ error: firstErr }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password;

    // Single round-trip JOIN for user + profile
    const user = await queryOne<{
      id: string;
      email: string;
      password_hash: string;
      name: string;
      role: string;
      profile_id: string | null;
      display_name: string | null;
    }>(
      `SELECT u.id, u.email, u.password_hash, u.name, u.role,
              p.id AS profile_id, p.display_name
       FROM public.users u
       LEFT JOIN public.profiles p ON p.auth_user_id = u.id::text
       WHERE u.email = $1
       LIMIT 1`,
      [email]
    );

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 }
      );
    }

    let profileId = user.profile_id;
    if (!profileId) {
      // Self-heal missing profile/streak row so FK-dependent progress routes never fail
      const created = await queryOne<{ id: string }>(
        `WITH p AS (
           INSERT INTO public.profiles (auth_user_id, display_name, locale)
           VALUES ($1, $2, 'id')
           ON CONFLICT (auth_user_id) DO UPDATE SET display_name = EXCLUDED.display_name
           RETURNING id
         ),
         s AS (
           INSERT INTO public.streaks (user_id, current, longest, last_day)
           SELECT id, 0, 0, CURRENT_DATE FROM p
           ON CONFLICT (user_id) DO NOTHING
         )
         SELECT id FROM p`,
        [user.id, user.name || "Pelajar"]
      );
      profileId = created?.id || user.id;
    }

    const sessionPayload = {
      userId: user.id,
      profileId,
      email: user.email,
      name: user.display_name || user.name || "Pelajar",
      role: user.role || "student",
    };

    const token = await createSessionToken(sessionPayload);
    const res = NextResponse.json({ success: true, user: sessionPayload });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
