import { NextResponse } from "next/server";
import { RAW_DSA_PROBLEMS } from "@/lib/content-store";

export async function GET() {
  return NextResponse.json({ problems: RAW_DSA_PROBLEMS });
}
