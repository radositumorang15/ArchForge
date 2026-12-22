import React from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { SRSReviewView } from "@/components/srs/SRSReviewView";
import { getCurrentUserProfile } from "@/lib/auth";
import { getDefaultSrsCards } from "@/lib/content-store";

export default async function ReviewPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/review");
  }
  const fallbackCards = getDefaultSrsCards();

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Sesi Review Spaced Repetition (FSRS)" },
      ]}
    >
      <SRSReviewView fallbackCards={fallbackCards} />
    </AppShell>
  );
}
