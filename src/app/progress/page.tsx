import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { ProgressView } from "@/components/progress/ProgressView";
import { getSession } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { getAllTracksSummary, getCurriculumStats } from "@/lib/content-store";

export default async function ProgressPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/progress");
  }

  // Single DB round-trip (streak + progress + reviews + interviews + sd_attempts)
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
        { label: "Progres Belajar" },
      ]}
    >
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
    </AppShell>
  );
}
