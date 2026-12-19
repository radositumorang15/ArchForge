import React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { DsaProblemWorkspace } from "@/components/practice/DsaProblemWorkspace";
import { RAW_DSA_PROBLEMS } from "@/lib/content-store";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function DsaProblemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUserProfile();
  const problem = RAW_DSA_PROBLEMS.find((p) => p.id === id);

  if (!problem) {
    notFound();
  }

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: "Bank Soal DSA", href: "/practice" },
        { label: problem.title },
      ]}
    >
      <DsaProblemWorkspace problem={problem} />
    </AppShell>
  );
}
