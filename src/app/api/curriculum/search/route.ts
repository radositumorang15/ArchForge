import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/content-store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const results = searchCatalog(q);
  return NextResponse.json({ results });
}
