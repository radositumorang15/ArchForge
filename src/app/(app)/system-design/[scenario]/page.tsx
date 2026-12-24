import React from "react";
import { SystemDesignClientLoader } from "@/components/sd/SystemDesignClientLoader";
import { getContentCatalog } from "@/lib/content-db";

interface ScenarioPageProps {
  params: Promise<{ scenario: string }>;
}

export default async function ScenarioPage({ params }: ScenarioPageProps) {
  const [{ scenario }, catalog] = await Promise.all([params, getContentCatalog()]);
  return <SystemDesignClientLoader initialScenarioId={scenario} scenarios={catalog.sdScenarios} />;
}
