import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { RustCourseView } from "@/components/rust/RustCourseView";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function RustRoadmapPage() {
  const user = await getCurrentUserProfile();

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Track B — Rust", href: "/tracks/rust" },
        { label: "Course Rookie → Expert (Level 0–10)" },
      ]}
    >
      <RustCourseView />
    </AppShell>
  );
}
