import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { SystemDesignClientLoader } from "@/components/sd/SystemDesignClientLoader";
import { getCurrentUserProfile } from "@/lib/auth";
import { RAW_SD_SCENARIOS } from "@/lib/content-store";

interface ScenarioPageProps {
  params: Promise<{ scenario: string }>;
}

export default async function ScenarioPage({ params }: ScenarioPageProps) {
  const user = await getCurrentUserProfile();

  const { scenario } = await params;
  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: user ? "/dashboard" : "/" },
        { label: "Simulator System Design", href: "/system-design" },
        { label: scenario },
      ]}
    >
      <SystemDesignClientLoader initialScenarioId={scenario} scenarios={RAW_SD_SCENARIOS} />
    </AppShell>
  );
}
