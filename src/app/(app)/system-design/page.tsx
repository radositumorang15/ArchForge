import React from "react";
import { SystemDesignClientLoader } from "@/components/sd/SystemDesignClientLoader";
import { getContentCatalog } from "@/lib/content-db";

export default async function SystemDesignPage() {
  const catalog = await getContentCatalog();
  return <SystemDesignClientLoader scenarios={catalog.sdScenarios} />;
}
