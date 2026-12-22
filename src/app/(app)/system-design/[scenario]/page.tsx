import React from "react";
import { SystemDesignClientLoader } from "@/components/sd/SystemDesignClientLoader";
import { RAW_SD_SCENARIOS } from "@/lib/content-store";

interface ScenarioPageProps {
  params: Promise<{ scenario: string }>;
}

export default async function ScenarioPage({ params }: ScenarioPageProps) {
  const { scenario } = await params;
  return <SystemDesignClientLoader initialScenarioId={scenario} scenarios={RAW_SD_SCENARIOS} />;
}
