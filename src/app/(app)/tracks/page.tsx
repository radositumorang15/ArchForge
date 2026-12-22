import React from "react";
import { TracksCatalogueView } from "@/components/tracks/TracksCatalogueView";
import { getAllTracksSummary, getRecommendedPaths } from "@/lib/content-store";
import { getSession } from "@/lib/auth";
import { getUserLessonProgress } from "@/lib/user-data";

export default async function TracksPage() {
  const session = await getSession();
  const progress = await getUserLessonProgress(session?.profileId);
  const tracks = getAllTracksSummary(progress.completedLessonIds);
  const recommendedPaths = getRecommendedPaths();

  return <TracksCatalogueView initialTracks={tracks} recommendedPaths={recommendedPaths} />;
}
