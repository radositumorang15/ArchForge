import React from "react";
import { redirect } from "next/navigation";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { getSession } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { getAllTracksSummaryFromDb, getCurriculumStatsFromDb } from "@/lib/content-db";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/dashboard");
  }

  // Single DB round-trip (streak + progress + reviews + projects + submissions)
  const snapshot = await getUserLearningSnapshot(session.profileId);
  const [tracks, stats] = await Promise.all([
    getAllTracksSummaryFromDb(snapshot.completedLessonIds),
    getCurriculumStatsFromDb(),
  ]);

  const user = {
    id: session.userId,
    profileId: session.profileId,
    email: session.email,
    name: session.name,
    role: session.role || "student",
    bio: "",
    streak: snapshot.streakCurrent,
    longestStreak: snapshot.streakLongest,
  };

  return (
    <DashboardView
      user={user}
      tracks={tracks}
      stats={stats}
      completedCount={snapshot.completedLessonIds.size}
      dueReviewCount={snapshot.dueReviewCount}
      streakCurrent={snapshot.streakCurrent}
      streakLongest={snapshot.streakLongest}
      completedProjectsCount={snapshot.completedProjectsCount}
      recentSubmissions={snapshot.recentSubmissions}
    />
  );
}
