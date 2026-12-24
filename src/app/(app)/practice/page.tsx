import React from "react";
import { PracticeView } from "@/components/practice/PracticeView";
import { getSession } from "@/lib/auth";
import { getUserSolvedExerciseIds } from "@/lib/user-data";
import { getContentCatalog } from "@/lib/content-db";

export default async function PracticePage() {
  const session = await getSession();
  const [solvedIds, catalog] = await Promise.all([
    getUserSolvedExerciseIds(session?.profileId),
    getContentCatalog(),
  ]);
  const problems = catalog.dsaProblems.map(({ id, order, tier, pattern, title, story }) => ({
    id,
    order,
    tier,
    pattern,
    title,
    story,
  }));

  return <PracticeView solvedIds={solvedIds} problems={problems} />;
}
