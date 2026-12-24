import type { LessonInteractiveConfig } from "@/types/interactive";
import { PHASE1_SWIPE_FEATURES } from "./phase1-swipe";
import { PHASE1_STEP_FEATURES } from "./phase1-steps";
import { PHASE1_FLOW_FEATURES } from "./phase1-flow";
import { PHASE2_GRID_FEATURES } from "./phase2-grid";
import { PHASE2_DRAG_FEATURES } from "./phase2-drag";
import { PHASE2_LIVE_FEATURES } from "./phase2-live";

/**
 * Server-only registry mapping lessonId -> interactive visual engine config.
 * Never import this file from "use client" components; pass only the single
 * active lesson's config via Server Component props.
 */
export const LESSON_INTERACTIVE_REGISTRY: Record<string, LessonInteractiveConfig> = {
  ...PHASE1_SWIPE_FEATURES,
  ...PHASE1_STEP_FEATURES,
  ...PHASE1_FLOW_FEATURES,
  ...PHASE2_GRID_FEATURES,
  ...PHASE2_DRAG_FEATURES,
  ...PHASE2_LIVE_FEATURES,
};

export function getLessonInteractive(lessonId: string): LessonInteractiveConfig | null {
  return LESSON_INTERACTIVE_REGISTRY[lessonId] || null;
}
