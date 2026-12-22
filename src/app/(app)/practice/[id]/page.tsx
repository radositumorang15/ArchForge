import React from "react";
import { notFound } from "next/navigation";
import { DsaProblemWorkspace } from "@/components/practice/DsaProblemWorkspace";
import { RAW_DSA_PROBLEMS } from "@/lib/content-store";
import { DSA_RUST_PACKS } from "@/data/dsa-rust";

export default async function DsaProblemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const problem = RAW_DSA_PROBLEMS.find((p) => p.id === id);

  if (!problem) {
    notFound();
  }

  return <DsaProblemWorkspace problem={problem} rustPack={DSA_RUST_PACKS[problem.id]} />;
}
