import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { ProjectsView } from "@/components/projects/ProjectsView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";
import { RAW_PROJECTS, RAW_TRACKS, getTrackVisualMeta } from "@/lib/content-store";

export default async function ProjectsPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/projects");
  }
  const snapshot = await getUserLearningSnapshot(user.profileId);
  const tracks = RAW_TRACKS.map(({ id, code }) => ({ id, code }));
  const trackEmblems = Object.fromEntries(
    RAW_TRACKS.map((t) => [t.id, getTrackVisualMeta(t.id).emblem])
  );

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Proyek & Tugas" },
      ]}
    >
      <ProjectsView
        initialSubmissions={snapshot.projectSubmissions}
        projects={RAW_PROJECTS}
        tracks={tracks}
        trackEmblems={trackEmblems}
      />
    </AppShell>
  );
}
