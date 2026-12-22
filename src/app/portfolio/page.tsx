import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserProjectSubmissions } from "@/lib/user-data";
import { RAW_PROJECTS, RAW_TRACKS, getTrackVisualMeta } from "@/lib/content-store";

export default async function PortfolioPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/portfolio");
  }
  const projectSubmissions = await getUserProjectSubmissions(user.profileId);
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
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Portofolio Publik" },
      ]}
    >
      <PortfolioView
        user={user}
        submissions={projectSubmissions}
        projects={projects}
        trackEmblems={trackEmblems}
      />
    </AppShell>
  );
}
