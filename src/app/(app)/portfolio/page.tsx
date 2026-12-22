import React from "react";
import { redirect } from "next/navigation";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { getCurrentUserProfile, getSession } from "@/lib/auth";
import { getUserProjectSubmissions } from "@/lib/user-data";
import { RAW_PROJECTS, RAW_TRACKS, getTrackVisualMeta } from "@/lib/content-store";

export default async function PortfolioPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/portfolio");
  }
  const [user, projectSubmissions] = await Promise.all([
    getCurrentUserProfile(),
    getUserProjectSubmissions(session.profileId),
  ]);
  if (!user) {
    redirect("/login?from=/portfolio");
  }
  const projects = RAW_PROJECTS.map(({ id, title, brief, track, tracks }) => ({
    id,
    title,
    brief,
    track,
    tracks,
  }));
  const trackEmblems = Object.fromEntries(
    RAW_TRACKS.map((t) => [t.id, getTrackVisualMeta(t.id).emblem])
  );

  return (
    <PortfolioView
      user={user}
      submissions={projectSubmissions}
      projects={projects}
      trackEmblems={trackEmblems}
    />
  );
}
