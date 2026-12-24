import React from "react";
import { redirect } from "next/navigation";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { getCurrentUserProfile, getSession } from "@/lib/auth";
import { getUserProjectSubmissions } from "@/lib/user-data";
import { getContentCatalog, getTrackVisualMeta } from "@/lib/content-db";

export default async function PortfolioPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?from=/portfolio");
  }
  const [user, projectSubmissions, catalog] = await Promise.all([
    getCurrentUserProfile(),
    getUserProjectSubmissions(session.profileId),
    getContentCatalog(),
  ]);
  if (!user) {
    redirect("/login?from=/portfolio");
  }
  const projects = catalog.projects.map(({ id, title, brief, track, tracks }) => ({
    id,
    title,
    brief,
    track,
    tracks,
  }));
  const trackEmblems = Object.fromEntries(
    catalog.tracks.map((t) => [t.id, getTrackVisualMeta(t.id).emblem])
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
