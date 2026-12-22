import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { TracksCatalogueView } from "@/components/tracks/TracksCatalogueView";
import { getAllTracksSummary, getRecommendedPaths } from "@/lib/content-store";
import { getCurrentUserProfile, getSession } from "@/lib/auth";
import { getUserLessonProgress } from "@/lib/user-data";

export default async function TracksPage() {
  const session = await getSession();
  const [user, progress] = session
    ? await Promise.all([
        getCurrentUserProfile(),
        getUserLessonProgress(session.profileId),
      ])
    : [null, await getUserLessonProgress(null)];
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
