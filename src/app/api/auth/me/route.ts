import { NextResponse } from "next/server";
import { getSession, getCurrentUserProfile } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  const profile = await getCurrentUserProfile();
  return NextResponse.json({ authenticated: true, user: profile || session });
}
