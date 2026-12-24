import { NextRequest, NextResponse } from "next/server";
import { searchCatalogFromDb } from "@/lib/content-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const results = await searchCatalogFromDb(q);
  return NextResponse.json({ results });
}
