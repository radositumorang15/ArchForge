import { cache } from "react";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { queryOne } from "./db";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (secret) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "JWT_SECRET (atau NEXTAUTH_SECRET) wajib diatur di environment produksi."
    );
  }
  return new TextEncoder().encode("archforge-local-dev-secret-change-in-env");
}

export interface UserSessionData {
  userId: string;
  profileId: string;
  email: string;
  name: string;
  role: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: UserSessionData): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<UserSessionData | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload as unknown as UserSessionData;
  } catch {
    return null;
  }
}

export const getSession = cache(async (): Promise<UserSessionData | null> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("archforge_token")?.value;
    if (!token) return null;
    return verifySessionToken(token);
  } catch {
    return null;
  }
});

export interface CurrentUserProfile {
  id: string;
  profileId: string;
  email: string;
  name: string;
  role: string;
  bio: string;
  streak: number;
  longestStreak: number;
}

export const getCurrentUserProfile = cache(async (): Promise<CurrentUserProfile | null> => {
  const session = await getSession();
  if (!session) return null;

  try {
    const row = await queryOne<{
      user_id: string;
      email: string;
      name: string;
      role: string;
      profile_id: string | null;
      display_name: string | null;
      bio: string | null;
      current_streak: number | null;
      longest_streak: number | null;
    }>(
      `SELECT 
        u.id as user_id, 
        u.email, 
        u.name, 
        u.role, 
        p.id as profile_id, 
        p.display_name, 
        p.bio,
        s.current as current_streak,
        s.longest as longest_streak
       FROM public.users u
       LEFT JOIN public.profiles p ON p.auth_user_id = u.id::text
       LEFT JOIN public.streaks s ON s.user_id = p.id
       WHERE u.id::text = $1`,
      [session.userId]
    );

    if (!row) {
      return {
        id: session.userId,
        profileId: session.profileId,
        email: session.email,
        name: session.name,
        role: session.role || "student",
        bio: "",
        streak: 0,
        longestStreak: 0,
      };
    }

    return {
      id: row.user_id,
      profileId: row.profile_id || session.profileId,
      email: row.email,
      name: row.display_name || row.name || session.name,
      role: row.role || "student",
      bio: row.bio || "",
      streak: row.current_streak ?? 0,
      longestStreak: row.longest_streak ?? 0,
    };
  } catch (err) {
    console.error("Error fetching current user profile:", err);
    return {
      id: session.userId,
      profileId: session.profileId,
      email: session.email,
      name: session.name,
      role: session.role || "student",
      bio: "",
      streak: 0,
      longestStreak: 0,
    };
  }
});

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && !url.includes("user:password@localhost"));
}
