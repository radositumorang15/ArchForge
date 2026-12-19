import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { getAllTracksSummary, getCurriculumStats } from "@/lib/content-store";

export default async function DashboardPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/dashboard");
  }

  const snapshot = await getUserLearningSnapshot(user.profileId);
  const tracks = getAllTracksSummary(snapshot.completedLessonIds);
  const stats = getCurriculumStats();

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Home" },
      ]}
    >
      <DashboardView
        user={user}
        tracks={tracks}
        stats={stats}
        completedCount={snapshot.completedLessonIds.size}
        dueReviewCount={snapshot.dueReviewCount}
        streakCurrent={snapshot.streakCurrent || user.streak}
        streakLongest={snapshot.streakLongest || user.longestStreak}
        completedProjectsCount={snapshot.completedProjectsCount}
        recentSubmissions={snapshot.recentSubmissions}
      />
    </AppShell>
  );
}
