import { NextResponse } from "next/server";
import { getContentCatalog } from "@/lib/content-db";

export async function GET() {
  const catalog = await getContentCatalog();
  return NextResponse.json({ problems: catalog.dsaProblems });
}
