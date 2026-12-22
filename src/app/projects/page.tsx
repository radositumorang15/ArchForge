import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { ProjectsView } from "@/components/projects/ProjectsView";
import { getCurrentUserProfile, getSession } from "@/lib/auth";
import { getUserProjectSubmissions } from "@/lib/user-data";
import { RAW_PROJECTS, RAW_TRACKS, getTrackVisualMeta } from "@/lib/content-store";

export default async function ProjectsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/projects");
  }
  const [user, projectSubmissions] = await Promise.all([
    getCurrentUserProfile(),
    getUserProjectSubmissions(session.profileId),
  ]);
  if (!user) {
    redirect("/login?from=/projects");
  }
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
        initialSubmissions={projectSubmissions}
        projects={RAW_PROJECTS}
        tracks={tracks}
        trackEmblems={trackEmblems}
      />
    </AppShell>
  );
}
