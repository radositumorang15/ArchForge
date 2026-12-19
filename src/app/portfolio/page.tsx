import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";

export default async function PortfolioPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/portfolio");
  }
  const snapshot = await getUserLearningSnapshot(user.profileId);

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Portofolio Publik" },
      ]}
    >
      <PortfolioView user={user} submissions={snapshot.projectSubmissions} />
    </AppShell>
  );
}
