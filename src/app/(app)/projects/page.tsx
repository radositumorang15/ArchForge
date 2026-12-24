import React from "react";
import { redirect } from "next/navigation";
import { ProjectsView } from "@/components/projects/ProjectsView";
import { getSession } from "@/lib/auth";
import { getUserProjectSubmissions } from "@/lib/user-data";
import { getContentCatalog, getTrackVisualMeta } from "@/lib/content-db";

export default async function ProjectsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/projects");
  }
  const [projectSubmissions, catalog] = await Promise.all([
    getUserProjectSubmissions(session.profileId),
    getContentCatalog(),
  ]);
  const tracks = catalog.tracks.map(({ id, code }) => ({ id, code }));
  const trackEmblems = Object.fromEntries(
    catalog.tracks.map((t) => [t.id, getTrackVisualMeta(t.id).emblem])
  );

  return (
    <ProjectsView
      initialSubmissions={projectSubmissions}
      projects={catalog.projects}
      tracks={tracks}
      trackEmblems={trackEmblems}
    />
  );
}
