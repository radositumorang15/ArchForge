import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { getSession } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { getAllTracksSummary, getCurriculumStats } from "@/lib/content-store";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/dashboard");
  }

  // Single DB round-trip (streak + progress + reviews + projects + submissions)
  const snapshot = await getUserLearningSnapshot(session.profileId);
  const tracks = getAllTracksSummary(snapshot.completedLessonIds);
  const stats = getCurriculumStats();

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
        streakCurrent={snapshot.streakCurrent}
        streakLongest={snapshot.streakLongest}
        completedProjectsCount={snapshot.completedProjectsCount}
        recentSubmissions={snapshot.recentSubmissions}
      />
    </AppShell>
  );
}
