import { NextResponse } from "next/server";
import { getAllTracksSummary } from "@/lib/content-store";
import { getUserLearningSnapshot } from "@/lib/user-data";

export async function GET() {
  const snapshot = await getUserLearningSnapshot();
  const tracks = getAllTracksSummary(snapshot.completedLessonIds);
  return NextResponse.json({ tracks });
}
