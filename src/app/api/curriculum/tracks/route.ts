import { NextResponse } from "next/server";
import { getAllTracksSummaryFromDb } from "@/lib/content-db";
import { getUserLearningSnapshot } from "@/lib/user-data";

export async function GET() {
  const snapshot = await getUserLearningSnapshot();
  const tracks = await getAllTracksSummaryFromDb(snapshot.completedLessonIds);
  return NextResponse.json({ tracks });
}
