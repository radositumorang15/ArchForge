import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { TracksCatalogueView } from "@/components/tracks/TracksCatalogueView";
import { getAllTracksSummary } from "@/lib/content-store";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";

export default async function TracksPage() {
  const [user, snapshot] = await Promise.all([
    getCurrentUserProfile(),
    getUserLearningSnapshot(),
  ]);
  const tracks = getAllTracksSummary(snapshot.completedLessonIds);

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Katalog Track" },
      ]}
    >
      <TracksCatalogueView initialTracks={tracks} />
    </AppShell>
  );
}
