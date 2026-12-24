export type EngineKind =
  | "swipe-card"
  | "step-runner"
  | "flow-simulator"
  | "grid-quest"
  | "drag-build"
  | "live-preview";

export interface SwipeCardItem {
  id: string;
  prompt: string;
  code?: string;
  leftLabel: string;
  rightLabel: string;
  correctSide: "left" | "right";
  explanation: string;
}

export interface SwipeCardPayload {
  cards: SwipeCardItem[];
}

export interface StepRunnerItem {
  id: string;
  name: string;
  type?: string;
  value: string;
  badge?: string;
  tone?: "neutral" | "orange" | "green" | "red" | "blue" | "purple";
  invalidated?: boolean;
}

export interface StepRunnerFrame {
  code: string;
  activeLine?: number;
  description: string;
  leftTitle?: string;
  leftItems: StepRunnerItem[];
  rightTitle?: string;
  rightItems?: StepRunnerItem[];
  insight: string;
}

export interface StepRunnerPayload {
  language?: string;
  frames: StepRunnerFrame[];
}

export interface FlowNodeDef {
  id: string;
  label: string;
  sublabel?: string;
  kind?: "client" | "server" | "db" | "cache" | "queue" | "gateway" | "worker";
}

export interface FlowModeDef {
  id: string;
  label: string;
  badge?: string;
  activePath: string[]; // ordered node IDs packet travels through
  droppedAtNodeId?: string;
  downNodeIds?: string[];
  packetLabel: string;
  metrics: Array<{ label: string; value: string; tone?: "good" | "warn" | "bad" }>;
  explanation: string;
}

export interface FlowSimulatorPayload {
  nodes: FlowNodeDef[];
  modes: FlowModeDef[];
}

export interface GridQuestPayload {
  rows: number;
  cols: number;
  mode: "path" | "bits" | "matrix" | "gradient";
  data: Record<string, unknown>;
}

export interface DragBuildPayload {
  instruction: string;
  items: Array<{ id: string; label: string; hint?: string }>;
  correctOrder: string[];
  explanation: string;
}

export interface LivePreviewPayload {
  controls: Array<{ id: string; label: string; min: number; max: number; step: number; defaultValue: number; unit?: string }>;
  preset: string;
  explanation: string;
}

export type LessonInteractiveConfig =
  | {
      lessonId: string;
      engine: "swipe-card";
      featureTitle: string;
      tagline: string;
      payload: SwipeCardPayload;
    }
  | {
      lessonId: string;
      engine: "step-runner";
      featureTitle: string;
      tagline: string;
      payload: StepRunnerPayload;
    }
  | {
      lessonId: string;
      engine: "flow-simulator";
      featureTitle: string;
      tagline: string;
      payload: FlowSimulatorPayload;
    }
  | {
      lessonId: string;
      engine: "grid-quest";
      featureTitle: string;
      tagline: string;
      payload: GridQuestPayload;
    }
  | {
      lessonId: string;
      engine: "drag-build";
      featureTitle: string;
      tagline: string;
      payload: DragBuildPayload;
    }
  | {
      lessonId: string;
      engine: "live-preview";
      featureTitle: string;
      tagline: string;
      payload: LivePreviewPayload;
    };
