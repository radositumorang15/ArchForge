import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { SystemDesignSimulator } from "@/components/sd/SystemDesignSimulator";
import { getCurrentUserProfile } from "@/lib/auth";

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
      <SystemDesignSimulator />
    </AppShell>
  );
}
