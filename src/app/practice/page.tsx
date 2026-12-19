import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { PracticeView } from "@/components/practice/PracticeView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";

export default async function PracticePage() {
  const user = await getCurrentUserProfile();
  const snapshot = await getUserLearningSnapshot(user?.profileId);
  const solvedIds = Array.from(
    new Set(snapshot.recentSubmissions.filter((s) => s.passed).map((s) => s.exercise_id))
  );

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Bank Soal DSA" },
      ]}
    >
      <PracticeView solvedIds={solvedIds} />
    </AppShell>
  );
}
