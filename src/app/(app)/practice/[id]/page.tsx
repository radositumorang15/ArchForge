import React from "react";
import { notFound } from "next/navigation";
import { DsaProblemWorkspace } from "@/components/practice/DsaProblemWorkspace";
import { getContentCatalog } from "@/lib/content-db";

export default async function DsaProblemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const catalog = await getContentCatalog();
  const problem = catalog.dsaProblems.find((p) => p.id === id);

  if (!problem) {
    notFound();
  }

  return <DsaProblemWorkspace problem={problem} rustPack={problem.rustPack || undefined} />;
}
