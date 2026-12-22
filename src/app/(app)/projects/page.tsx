import React from "react";
import { redirect } from "next/navigation";
import { ProjectsView } from "@/components/projects/ProjectsView";
import { getSession } from "@/lib/auth";
import { getUserProjectSubmissions } from "@/lib/user-data";
import { RAW_PROJECTS, RAW_TRACKS, getTrackVisualMeta } from "@/lib/content-store";

export default async function ProjectsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/projects");
  }
  const projectSubmissions = await getUserProjectSubmissions(session.profileId);
  const tracks = RAW_TRACKS.map(({ id, code }) => ({ id, code }));
  const trackEmblems = Object.fromEntries(
    RAW_TRACKS.map((t) => [t.id, getTrackVisualMeta(t.id).emblem])
  );

  return (
    <ProjectsView
      initialSubmissions={projectSubmissions}
      projects={RAW_PROJECTS}
      tracks={tracks}
      trackEmblems={trackEmblems}
    />
  );
}
