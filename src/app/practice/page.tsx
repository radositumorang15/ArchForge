import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { PracticeView } from "@/components/practice/PracticeView";
import { getCurrentUserProfile, getSession } from "@/lib/auth";
import { getUserSolvedExerciseIds } from "@/lib/user-data";
import { RAW_DSA_PROBLEMS } from "@/lib/content-store";

export default async function PracticePage() {
  const session = await getSession();
  const [user, solvedIds] = session
    ? await Promise.all([
        getCurrentUserProfile(),
        getUserSolvedExerciseIds(session.profileId),
      ])
    : [null, []];
  const problems = RAW_DSA_PROBLEMS.map(({ id, order, tier, pattern, title, story }) => ({
    id,
    order,
    tier,
    pattern,
    title,
    story,
  }));

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Bank Soal DSA" },
      ]}
    >
      <PracticeView solvedIds={solvedIds} problems={problems} />
    </AppShell>
  );
}
