import React from "react";
import { PracticeView } from "@/components/practice/PracticeView";
import { getSession } from "@/lib/auth";
import { getUserSolvedExerciseIds } from "@/lib/user-data";
import { RAW_DSA_PROBLEMS } from "@/lib/content-store";

export default async function PracticePage() {
  const session = await getSession();
  const solvedIds = await getUserSolvedExerciseIds(session?.profileId);
  const problems = RAW_DSA_PROBLEMS.map(({ id, order, tier, pattern, title, story }) => ({
    id,
    order,
    tier,
    pattern,
    title,
    story,
  }));

  return <PracticeView solvedIds={solvedIds} problems={problems} />;
}
