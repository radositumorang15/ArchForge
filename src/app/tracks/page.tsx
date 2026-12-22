import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { TracksCatalogueView } from "@/components/tracks/TracksCatalogueView";
import { getAllTracksSummary, getRecommendedPaths } from "@/lib/content-store";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLessonProgress } from "@/lib/user-data";

export default async function TracksPage() {
  const user = await getCurrentUserProfile();
  const progress = await getUserLessonProgress(user?.profileId);
  const tracks = getAllTracksSummary(progress.completedLessonIds);
  const recommendedPaths = getRecommendedPaths();

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Katalog Track" },
      ]}
    >
      <TracksCatalogueView initialTracks={tracks} recommendedPaths={recommendedPaths} />
    </AppShell>
  );
}
