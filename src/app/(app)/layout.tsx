import React from "react";
import { AppShell } from "@/components/shell/AppShell";
import { getSession } from "@/lib/auth";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Pure local JWT cookie check (0ms, zero DB round-trip).
  // Keeps Sidebar, Topbar, glass shell, and backdrop permanently mounted across navigations.
  const session = await getSession();
  const user = session
    ? {
        name: session.name,
        role: session.role || "student",
        email: session.email,
      }
    : null;

  return <AppShell user={user}>{children}</AppShell>;
}
