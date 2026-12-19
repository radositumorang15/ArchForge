import { NextResponse } from "next/server";
import { RAW_SD_SCENARIOS } from "@/lib/content-store";

export async function GET() {
  return NextResponse.json({ scenarios: RAW_SD_SCENARIOS });
}
