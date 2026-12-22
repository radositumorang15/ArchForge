import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { SystemDesignClientLoader } from "@/components/sd/SystemDesignClientLoader";
import { getCurrentUserProfile } from "@/lib/auth";
import { RAW_SD_SCENARIOS } from "@/lib/content-store";

export default async function SystemDesignPage() {
  const user = await getCurrentUserProfile();

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: user ? "/dashboard" : "/" },
        { label: "Simulator System Design" },
      ]}
    >
      <SystemDesignClientLoader scenarios={RAW_SD_SCENARIOS} />
    </AppShell>
  );
}
