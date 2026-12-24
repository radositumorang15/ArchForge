import type { LessonInteractiveConfig } from "@/types/interactive";
import { PHASE1_SWIPE_FEATURES } from "./phase1-swipe";
import { PHASE1_STEP_FEATURES } from "./phase1-steps";
import { PHASE1_FLOW_FEATURES } from "./phase1-flow";

/**
 * Server-only registry mapping lessonId -> interactive visual engine config.
 * Never import this file from "use client" components; pass only the single
 * active lesson's config via Server Component props.
 */
export const LESSON_INTERACTIVE_REGISTRY: Record<string, LessonInteractiveConfig> = {
  ...PHASE1_SWIPE_FEATURES,
  ...PHASE1_STEP_FEATURES,
  ...PHASE1_FLOW_FEATURES,
};

export function getLessonInteractive(lessonId: string): LessonInteractiveConfig | null {
  return LESSON_INTERACTIVE_REGISTRY[lessonId] || null;
}
