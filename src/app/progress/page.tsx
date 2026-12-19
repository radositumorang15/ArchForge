import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { ProgressView } from "@/components/progress/ProgressView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { getAllTracksSummary, getCurriculumStats } from "@/lib/content-store";

export default async function ProgressPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/progress");
  }

  const snapshot = await getUserLearningSnapshot(user.profileId);
  const tracks = getAllTracksSummary(snapshot.completedLessonIds);
  const stats = getCurriculumStats();

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Progres Belajar" },
      ]}
    >
      <ProgressView
        tracks={tracks}
        completedLessons={snapshot.completedLessonIds.size}
        totalLessons={stats.lessons}
        dueReviewCount={snapshot.dueReviewCount}
        totalReviewCards={snapshot.totalReviewCards}
        streakCurrent={snapshot.streakCurrent || user.streak}
        streakLongest={snapshot.streakLongest || user.longestStreak}
        interviewSessions={snapshot.interviewSessions}
        sdAttempts={snapshot.sdAttempts}
      />
    </AppShell>
  );
}
