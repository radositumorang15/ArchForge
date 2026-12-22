import React from "react";
import { redirect } from "next/navigation";
import { SettingsView } from "@/components/settings/SettingsView";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function SettingsPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?from=/settings");
  }

  return <SettingsView user={user} />;
}
