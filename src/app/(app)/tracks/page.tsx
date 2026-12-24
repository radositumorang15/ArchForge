import React from "react";
import { TracksCatalogueView } from "@/components/tracks/TracksCatalogueView";
import { getAllTracksSummaryFromDb, getRecommendedPaths } from "@/lib/content-db";
import { getSession } from "@/lib/auth";
import { getUserLessonProgress } from "@/lib/user-data";

export default async function TracksPage() {
  const session = await getSession();
  const progress = await getUserLessonProgress(session?.profileId);
  const tracks = await getAllTracksSummaryFromDb(progress.completedLessonIds);
  const recommendedPaths = getRecommendedPaths();

  return <TracksCatalogueView initialTracks={tracks} recommendedPaths={recommendedPaths} />;
}
