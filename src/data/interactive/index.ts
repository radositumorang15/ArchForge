import type { LessonInteractiveConfig } from "@/types/interactive";
import { PHASE1_SWIPE_FEATURES } from "./phase1-swipe";
import { PHASE1_STEP_FEATURES } from "./phase1-steps";
import { PHASE1_FLOW_FEATURES } from "./phase1-flow";
import { PHASE2_GRID_FEATURES } from "./phase2-grid";
import { PHASE2_DRAG_FEATURES } from "./phase2-drag";
import { PHASE2_LIVE_FEATURES } from "./phase2-live";
import { PHASE3_PYTHON_RUST_FEATURES } from "./phase3-python-rust";
import { PHASE3_KOTLIN_FLUTTER_FEATURES } from "./phase3-kotlin-flutter";
import { PHASE3_DSA_SD_FEATURES } from "./phase3-dsa-sd";
import { PHASE3_ARCH_ML_INT_UX_FEATURES } from "./phase3-arch-ml-int-ux";
import { TRACK_K_CYBER_FEATURES } from "./track-k-cyber";
import { EXPANSION_300_INTERACTIVE } from "./expansion-300";

/**
 * Server-only registry mapping lessonId -> interactive visual engine config.
 * Covers all 105/105 lessons (100%). Never import this file from "use client"
 * components; pass only the single active lesson's config via Server Component props.
 */
export const LESSON_INTERACTIVE_REGISTRY: Record<string, LessonInteractiveConfig> = {
  ...PHASE1_SWIPE_FEATURES,
  ...PHASE1_STEP_FEATURES,
  ...PHASE1_FLOW_FEATURES,
  ...PHASE2_GRID_FEATURES,
  ...PHASE2_DRAG_FEATURES,
  ...PHASE2_LIVE_FEATURES,
  ...PHASE3_PYTHON_RUST_FEATURES,
  ...PHASE3_KOTLIN_FLUTTER_FEATURES,
  ...PHASE3_DSA_SD_FEATURES,
  ...PHASE3_ARCH_ML_INT_UX_FEATURES,
  ...TRACK_K_CYBER_FEATURES,
  ...EXPANSION_300_INTERACTIVE,
};

export function getLessonInteractive(lessonId: string): LessonInteractiveConfig | null {
  return LESSON_INTERACTIVE_REGISTRY[lessonId] || null;
}
