import React from "react";
import { SystemDesignClientLoader } from "@/components/sd/SystemDesignClientLoader";
import { RAW_SD_SCENARIOS } from "@/lib/content-store";

export default function SystemDesignPage() {
  return <SystemDesignClientLoader scenarios={RAW_SD_SCENARIOS} />;
}
