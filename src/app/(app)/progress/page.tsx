import React from "react";
import { redirect } from "next/navigation";
import { ProgressView } from "@/components/progress/ProgressView";
import { getSession } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { getAllTracksSummary, getCurriculumStats } from "@/lib/content-store";

export default async function ProgressPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/progress");
  }

  const snapshot = await getUserLearningSnapshot(session.profileId);
  const tracks = getAllTracksSummary(snapshot.completedLessonIds);
  const stats = getCurriculumStats();

  return (
    <ProgressView
      tracks={tracks}
      completedLessons={snapshot.completedLessonIds.size}
      totalLessons={stats.lessons}
      dueReviewCount={snapshot.dueReviewCount}
      totalReviewCards={snapshot.totalReviewCards}
      streakCurrent={snapshot.streakCurrent}
      streakLongest={snapshot.streakLongest}
      interviewSessions={snapshot.interviewSessions}
      sdAttempts={snapshot.sdAttempts}
    />
  );
}
