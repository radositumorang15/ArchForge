import tracksJson from "../../public/archforge-content/tracks.json";
import modulesJson from "../../public/archforge-content/modules.json";
import lessonsJson from "../../public/archforge-content/lessons.json";
import exercisesJson from "../../public/archforge-content/exercises.json";
import dsaJson from "../../public/archforge-content/dsa_problems.json";
import sdScenariosJson from "../../public/archforge-content/sd_scenarios.json";
import projectsJson from "../../public/archforge-content/projects.json";
import badgesJson from "../../public/archforge-content/badges.json";
import { BEGINNER_LESSON_GUIDES } from "@/data/beginner-guides";

export interface RawTrack {
  id: string;
  code: string;
  order: number;
  title: string;
  description: string;
  languages: string[];
}

export interface RawModule {
  id: string;
  trackId: string;
  order: number;
  title: string;
  goal: string;
  miniProject?: string;
}

export interface RawLesson {
  id: string;
  track: string;
  module: string;
  order: number;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  tier: number;
  tierName: string;
  estMinutes: number;
  prereq: string[];
  objectives: string[];
  tags: string[];
  hook: string;
  components: string[];
  xp: number;
  srsCards: string;
}

export interface CodeTest {
  name: string;
  setup?: string;
  call?: string;
  stdin?: string;
  expect?: string;
  input?: string;
  expected?: string;
}

export interface RawExercise {
  id: string;
  lessonId: string;
  track: string;
  kind: "code" | "mcq" | "fill-blank" | "parsons" | "ui-predict" | "sd-scenario";
  level: string;
  tier: number;
  difficulty: number;
  points: number;
  title?: string;
  language?: "python" | "rust" | "kotlin" | "dart" | "pseudocode" | "bash" | "text";
  runner?: "pyodide" | "judge0" | "kotlin-playground" | "dartpad";
  framework?: "compose" | "flutter";
  prompt: string;
  code?: string;
  starter?: string;
  solution?: string;
  options?: Array<{ id: string; text: string }>;
  answer?: string;
  answers?: string[][];
  lines?: Array<{ text: string; indent: number }>;
  shuffle?: boolean;
  scenarioId?: string;
  tests?: { visible: CodeTest[]; hidden: CodeTest[] };
  limits?: { timeMs: number; memoryMb: number };
  hints?: string[];
  explanation?: string;
  srs?: boolean;
  tags?: string[];
  verified?: string;
}

export interface RawDsaProblem {
  id: string;
  pattern: string;
  order: number;
  tier: number;
  level: string;
  title: string;
  story: string;
  language: string;
  runner: string;
  signature: string;
  rustSignature?: string;
  starter: string;
  solution: string;
  tests: { visible: CodeTest[]; hidden: CodeTest[] };
  hints: string[];
  complexity: string;
  limits: { timeMs: number; memoryMb: number };
  verified?: string;
}

export interface RawSdScenario {
  id: string;
  order: number;
  tier: number;
  level: string;
  title: string;
  story: string;
  functional: string[];
  nonFunctional: Record<string, any>;
  trafficProfile: Array<{ type: string; rps: number; seconds: number; note?: string }>;
  estimation: Record<string, string>;
  components: string[];
  rubric: Array<{ criterion: string; weight: number }>;
  failureInjections: string[];
  referenceSolution: string;
  tradeoffs: string[];
  interviewFlow: Array<{ phase: string; minutes: number; focus?: string }>;
}

export interface RawProject {
  id: string;
  track?: string;
  tracks?: string[];
  tier: number;
  kind: string;
  title: string;
  brief: string;
  acceptanceCriteria: string[];
  rubric: string[];
  estHours: number;
  stack: string[];
  starterRepo?: string;
  ci?: string;
  submit?: string[];
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  rule: string;
}

export const RAW_TRACKS = tracksJson as unknown as RawTrack[];
export const RAW_MODULES = modulesJson as unknown as RawModule[];
export const RAW_LESSONS = lessonsJson as unknown as RawLesson[];
export const RAW_EXERCISES = exercisesJson as unknown as RawExercise[];
export const RAW_DSA_PROBLEMS = dsaJson as unknown as RawDsaProblem[];
export const RAW_SD_SCENARIOS = sdScenariosJson as unknown as RawSdScenario[];
export const RAW_PROJECTS = projectsJson as unknown as RawProject[];
export const RAW_BADGES = badgesJson as unknown as BadgeDef[];

/**
 * Resolve any legacy/alias track slug to the canonical track ID in public/archforge-content
 */
const TRACK_SLUG_ALIASES: Record<string, string> = {
  "fondasi-komputasi": "fondasi",
  "track-0": "fondasi",
  "python-data-ml": "python",
  "track-a": "python",
  "rust-sistem": "rust",
  "track-b": "rust",
  "kotlin-compose": "kotlin",
  "track-c": "kotlin",
  "track-d": "dart-flutter",
  "dsa-live-coding": "dsa",
  "track-e": "dsa",
  "track-f": "system-design",
  "peran-praktik-arsitek": "arsitek",
  "peran-arsitek": "arsitek",
  "track-g": "arsitek",
  "ml-computer-vision": "ml-cv",
  "ai-cv-edge": "ml-cv",
  "track-h": "ml-cv",
  "persiapan-interview": "interview",
  "track-i": "interview",
  "desain-ui-ux": "ui-ux",
  "uiux-design-systems": "ui-ux",
  "track-j": "ui-ux",
  "cyber": "cyber-security",
  "security": "cyber-security",
  "keamanan": "cyber-security",
  "track-k": "cyber-security",
  "web": "web-dev",
  "web-development": "web-dev",
  "track-l": "web-dev",
  "database": "database-sql",
  "sql": "database-sql",
  "db": "database-sql",
  "track-m": "database-sql",
  "track-n": "devops",
};

export function resolveCanonicalTrackId(slugOrId: string): string {
  const key = slugOrId.toLowerCase().trim();
  if (TRACK_SLUG_ALIASES[key]) return TRACK_SLUG_ALIASES[key];
  return key;
}

export function getTrackVisualMeta(trackId: string): {
  category:
    | "Bahasa"
    | "Fondasi"
    | "Arsitektur"
    | "ML & CV"
    | "UI/UX"
    | "Interview"
    | "Keamanan"
    | "Web"
    | "Database"
    | "DevOps";
  emblem: string;
  color: string;
  levelRange: string;
} {
  switch (trackId) {
    case "fondasi":
      return {
        category: "Fondasi",
        emblem: "/assets/3d/emblem/emblem-fondasi@2x.webp",
        color: "#8B5CF6",
        levelRange: "Pemula",
      };
    case "python":
      return {
        category: "Bahasa",
        emblem: "/assets/3d/emblem/emblem-python@2x.webp",
        color: "#3B82F6",
        levelRange: "Pemula → Mahir",
      };
    case "rust":
      return {
        category: "Bahasa",
        emblem: "/assets/3d/emblem/emblem-rust@2x.webp",
        color: "#EE833A",
        levelRange: "Pemula → Expert",
      };
    case "kotlin":
      return {
        category: "Bahasa",
        emblem: "/assets/3d/emblem/emblem-kotlin@2x.webp",
        color: "#7F52FF",
        levelRange: "Pemula → Expert",
      };
    case "dart-flutter":
      return {
        category: "Bahasa",
        emblem: "/assets/3d/emblem/emblem-flutter-dart@2x.webp",
        color: "#02569B",
        levelRange: "Pemula → Expert",
      };
    case "dsa":
      return {
        category: "Interview",
        emblem: "/assets/3d/emblem/emblem-dsa@2x.webp",
        color: "#10B981",
        levelRange: "Pemula → Expert",
      };
    case "system-design":
      return {
        category: "Arsitektur",
        emblem: "/assets/3d/emblem/emblem-system-design@2x.webp",
        color: "#F97316",
        levelRange: "Menengah → Expert",
      };
    case "arsitek":
      return {
        category: "Arsitektur",
        emblem: "/assets/3d/emblem/emblem-architect@2x.webp",
        color: "#EC4899",
        levelRange: "Menengah → Expert",
      };
    case "ml-cv":
      return {
        category: "ML & CV",
        emblem: "/assets/3d/emblem/emblem-ml-cv@2x.webp",
        color: "#6366F1",
        levelRange: "Menengah → Expert",
      };
    case "interview":
      return {
        category: "Interview",
        emblem: "/assets/3d/emblem/emblem-interview@2x.webp",
        color: "#14B8A6",
        levelRange: "Lanjut → Expert",
      };
    case "ui-ux":
      return {
        category: "UI/UX",
        emblem: "/assets/3d/emblem/emblem-ui-ux@2x.webp",
        color: "#F43F5E",
        levelRange: "Pemula → Lanjut",
      };
    case "cyber-security":
      return {
        category: "Keamanan",
        emblem: "/assets/3d/emblem/emblem-cyber-security@2x.webp",
        color: "#DC2626",
        levelRange: "Pemula → Expert",
      };
    case "web-dev":
      return {
        category: "Web",
        emblem: "/assets/3d/emblem/emblem-web-dev@2x.webp",
        color: "#0EA5E9",
        levelRange: "Pemula → Expert",
      };
    case "database-sql":
      return {
        category: "Database",
        emblem: "/assets/3d/emblem/emblem-database-sql@2x.webp",
        color: "#2563EB",
        levelRange: "Pemula → Expert",
      };
    case "devops":
      return {
        category: "DevOps",
        emblem: "/assets/3d/emblem/emblem-devops@2x.webp",
        color: "#14B8A6",
        levelRange: "Pemula → Expert",
      };
    default:
      return {
        category: "Bahasa",
        emblem: "/assets/3d/emblem/emblem-architect@2x.webp",
        color: "#EE833A",
        levelRange: "Menengah",
      };
  }
}

export interface CatalogTrackSummary {
  id: string;
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  category:
    | "Bahasa"
    | "Fondasi"
    | "Arsitektur"
    | "ML & CV"
    | "UI/UX"
    | "Interview"
    | "Keamanan"
    | "Web"
    | "Database"
    | "DevOps";
  levelRange: string;
  emblem: string;
  color: string;
  orderIndex: number;
  modulesCount: number;
  lessonsCount: number;
  exercisesCount: number;
  beginnerLessonsCount: number;
  progressPercent: number;
  languages: string[];
}

export function getAllTracksSummary(completedLessonIds: Set<string> = new Set()): CatalogTrackSummary[] {
  return [...RAW_TRACKS]
    .sort((a, b) => a.order - b.order)
    .map((t) => {
      const mods = RAW_MODULES.filter((m) => m.trackId === t.id);
      const lessons = RAW_LESSONS.filter((l) => l.track === t.id);
      const exs = RAW_EXERCISES.filter((e) => e.track === t.id);
      const meta = getTrackVisualMeta(t.id);
      const completedCount = lessons.filter((l) => completedLessonIds.has(l.id)).length;
      const progressPercent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

      return {
        id: t.id,
        slug: t.id,
        code: t.code,
        title: `Track ${t.code} — ${t.title}`,
        subtitle: t.description,
        category: meta.category,
        levelRange: meta.levelRange,
        emblem: meta.emblem,
        color: meta.color,
        orderIndex: t.order,
        modulesCount: mods.length,
        lessonsCount: lessons.length,
        exercisesCount: exs.length,
        beginnerLessonsCount: lessons.filter((l) => l.tier === 1).length,
        progressPercent,
        languages: t.languages || [],
      };
    });
}

export function getTrackDetail(slugOrId: string, completedLessonIds: Set<string> = new Set()) {
  const trackId = resolveCanonicalTrackId(slugOrId);
  const track = RAW_TRACKS.find((t) => t.id === trackId);
  if (!track) return null;

  const meta = getTrackVisualMeta(track.id);
  const trackModules = RAW_MODULES.filter((m) => m.trackId === track.id).sort((a, b) => a.order - b.order);
  const trackLessons = RAW_LESSONS.filter((l) => l.track === track.id);
  const trackExercises = RAW_EXERCISES.filter((e) => e.track === track.id);
  const trackProjects = RAW_PROJECTS.filter(
    (p) => p.track === track.id || (p.tracks && p.tracks.includes(track.id))
  );

  const enrichedModules = trackModules.map((m) => {
    const modLessons = trackLessons
      .filter((l) => l.module === m.id)
      .sort((a, b) => a.order - b.order)
      .map((l) => ({
        ...l,
        completed: completedLessonIds.has(l.id),
        exerciseCount: trackExercises.filter((e) => e.lessonId === l.id).length,
      }));
    return {
      ...m,
      lessons: modLessons,
    };
  });

  const completedCount = trackLessons.filter((l) => completedLessonIds.has(l.id)).length;
  const progressPercent = trackLessons.length > 0 ? Math.round((completedCount / trackLessons.length) * 100) : 0;

  return {
    id: track.id,
    slug: track.id,
    code: track.code,
    title: `Track ${track.code} — ${track.title}`,
    subtitle: track.description,
    category: meta.category,
    levelRange: meta.levelRange,
    emblem: meta.emblem,
    color: meta.color,
    languages: track.languages || [],
    progressPercent,
    completedLessonsCount: completedCount,
    modulesCount: trackModules.length,
    lessonsCount: trackLessons.length,
    exercisesCount: trackExercises.length,
    modules: enrichedModules,
    projects: trackProjects,
  };
}

/**
 * Generates rich, beginner-friendly structured Markdown for any lesson
 * (prefers hand-crafted BEGINNER_LESSON_GUIDES, then builds a thorough guide from real lesson + exercise metadata)
 */
export function buildLessonMarkdown(
  lesson: RawLesson,
  mod: RawModule | undefined,
  track: RawTrack | undefined,
  lessonExercises: RawExercise[]
): string {
  if (BEGINNER_LESSON_GUIDES[lesson.id]) {
    return `> **Mengapa ini penting?** ${lesson.hook}\n\n${BEGINNER_LESSON_GUIDES[lesson.id]}`;
  }

  const primaryCode = lessonExercises.find((e) => e.kind === "code" && e.solution);
  const primaryUi = lessonExercises.find((e) => e.kind === "ui-predict" && e.code);
  const primaryMcq = lessonExercises.find((e) => e.kind === "mcq" && e.explanation);
  const primaryBlank = lessonExercises.find((e) => e.kind === "fill-blank" && e.explanation);
  const sdEx = lessonExercises.find((e) => e.kind === "sd-scenario");

  const levelLabel =
    lesson.tier === 1
      ? "Pemula (mulai dari konsep paling dasar)"
      : lesson.tier === 2
      ? "Menengah (lanjutkan dari fondasi sebelumnya)"
      : lesson.tier === 3
      ? "Lanjut (fokus ke praktik dunia nyata & performa)"
      : "Expert (fokus ke arsitektur skala besar & trade-off)";

  const sections: string[] = [
    `> **Pemantik Belajar:** ${lesson.hook}`,
    `## Gambaran Umum\nMateri **${lesson.title}** adalah bagian dari modul **${mod?.title || lesson.module}** pada **${track?.title || lesson.track}**.\n\n- **Tingkat:** ${levelLabel}\n- **Estimasi waktu:** ±${lesson.estMinutes} menit\n- **XP selesai:** +${lesson.xp} XP`,
  ];

  if (mod?.goal) {
    sections.push(`## Tujuan Modul\n${mod.goal}\n\nSetelah menyelesaikan materi ini, kamu diharapkan mampu:\n${lesson.objectives.map((o, i) => `${i + 1}. ${o}`).join("\n")}`);
  }

  // Pull real explanations from exercises as conceptual notes (no fake boilerplate!)
  const conceptNotes = lessonExercises
    .filter((e) => e.explanation && e.explanation.trim().length > 10)
    .map((e, idx) => `- **Poin Kunci ${idx + 1}:** ${e.explanation}`);

  if (conceptNotes.length > 0) {
    sections.push(`## Konsep Kunci yang Harus Dipahami\nBerikut ringkasan konsep inti yang langsung berhubungan dengan latihan di pelajaran ini:\n\n${conceptNotes.join("\n")}`);
  }

  if (primaryCode && primaryCode.solution) {
    const lang = primaryCode.language || "text";
    sections.push(
      `## Kerangka Awal Latihan (${lang.toUpperCase()})\nPelajari tanda tangan fungsi dan struktur input di bawah sebelum mulai menulis solusi di panel latihan:\n\n\`\`\`${lang}\n${primaryCode.starter || ""}\n\`\`\`\n\n**Tips membaca kode:**\n1. Pahami input (parameter fungsi) dan output yang diminta.\n2. Kerjakan langkah kecil satu per satu — uji dengan kasus paling sederhana dulu.\n3. Perhatikan kasus tepi (*edge case*): input kosong, nilai \`0\`, atau angka negatif.`
    );
  } else if (primaryUi && primaryUi.code) {
    const fw = primaryUi.framework === "compose" ? "kotlin" : "dart";
    sections.push(
      `## Pola Kode UI (${primaryUi.framework === "compose" ? "Jetpack Compose" : "Flutter"})\nBayangkan pohon komponen dari luar ke dalam (*parent → child*) saat membaca potongan kode ini:\n\n\`\`\`${fw}\n${primaryUi.code}\n\`\`\``
    );
  }

  if (sdEx?.scenarioId) {
    sections.push(
      `## Praktik di Simulator Arsitektur\nPelajaran ini terhubung langsung dengan skenario interaktif **\`${sdEx.scenarioId}\`**. Setelah memahami konsep di sini, buka tab latihan untuk melompat ke kanvas simulator dan uji desainmu terhadap lonjakan trafik serta kegagalan node.`
    );
  }

  const tips: string[] = [];
  if (primaryMcq?.hints?.[0]) tips.push(primaryMcq.hints[0]);
  if (primaryBlank) tips.push("Baca kalimat rumpang dengan teliti; perhatikan istilah teknis Inggris yang dipakai di topik ini.");
  tips.push("Jika bingung di latihan, jangan langsung buka solusi — coba **Hint 1 → Hint 2 → Hint 3** dulu agar ingatanmu lebih kuat.");
  tips.push("Kalau ada istilah Inggris yang asing, cek panel **Glosarium Ramah Pemula** di bawah materi ini.");
  sections.push(`## Panduan Belajar Ramah Pemula\n${tips.map((t) => `- ${t}`).join("\n")}`);

  if (mod?.miniProject) {
    sections.push(`## Mini-Proyek Modul\nUntuk mengunci pemahaman dari seluruh modul ini, targetkan membuat: **${mod.miniProject}**.`);
  }

  return sections.join("\n\n");
}

export function getLessonDetail(lessonId: string) {
  const lesson = RAW_LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return null;

  const track = RAW_TRACKS.find((t) => t.id === lesson.track);
  const mod = RAW_MODULES.find((m) => m.id === lesson.module);
  const lessonExercises = RAW_EXERCISES.filter((e) => e.lessonId === lesson.id);

  // Ordered track lessons for Prev / Next navigation
  const trackMods = RAW_MODULES.filter((m) => m.trackId === lesson.track).sort((a, b) => a.order - b.order);
  const orderedLessons: RawLesson[] = [];
  for (const m of trackMods) {
    const ml = RAW_LESSONS.filter((l) => l.module === m.id).sort((a, b) => a.order - b.order);
    orderedLessons.push(...ml);
  }
  const idx = orderedLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = idx > 0 ? orderedLessons[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < orderedLessons.length - 1 ? orderedLessons[idx + 1] : null;

  // Prereq lesson links
  const prereqLessons = (lesson.prereq || [])
    .map((pid) => RAW_LESSONS.find((l) => l.id === pid))
    .filter((l): l is RawLesson => Boolean(l))
    .map((l) => ({
      id: l.id,
      title: l.title,
      href: `/learn/${l.track}/${l.module}/${l.id}`,
    }));

  const markdownBody = buildLessonMarkdown(lesson, mod, track, lessonExercises);

  return {
    lesson,
    track,
    module: mod,
    exercises: lessonExercises,
    markdownBody,
    prereqLessons,
    prevLesson: prevLesson
      ? { id: prevLesson.id, title: prevLesson.title, href: `/learn/${prevLesson.track}/${prevLesson.module}/${prevLesson.id}` }
      : null,
    nextLesson: nextLesson
      ? { id: nextLesson.id, title: nextLesson.title, href: `/learn/${nextLesson.track}/${nextLesson.module}/${nextLesson.id}` }
      : null,
  };
}

export function getFirstLessonOfTrack(slugOrId: string) {
  const detail = getTrackDetail(slugOrId);
  if (!detail) return null;
  for (const m of detail.modules) {
    if (m.lessons.length > 0) {
      return {
        track: detail.id,
        module: m.id,
        lesson: m.lessons[0].id,
        href: `/learn/${detail.id}/${m.id}/${m.lessons[0].id}`,
      };
    }
  }
  return null;
}

export function getRecommendedPaths() {
  return [
    {
      id: "backend-6-months",
      title: "Jalur Backend Engineer (6 Bulan)",
      desc: "Jalur terarah dari fondasi komputer, Python, algoritma DSA, Database SQL, System Design, DevOps, hingga siap interview.",
      steps: [
        { label: "0 Fondasi", href: "/tracks/fondasi" },
        { label: "A Python", href: "/tracks/python" },
        { label: "E DSA", href: "/tracks/dsa" },
        { label: "M Database", href: "/tracks/database-sql" },
        { label: "F System Design", href: "/tracks/system-design" },
        { label: "N DevOps", href: "/tracks/devops" },
        { label: "I Interview", href: "/tracks/interview" },
      ],
      badge: "Jalur Backend • 6 Bulan",
    },
    {
      id: "mobile-web-builder",
      title: "Jalur Mobile & Web Builder",
      desc: "Bangun produk lintas platform dari nol: pilih Kotlin Compose atau Flutter, padukan dengan UI/UX, Web modern, dan persiapan interview.",
      steps: [
        { label: "0 Fondasi", href: "/tracks/fondasi" },
        { label: "C Kotlin / D Flutter", href: "/tracks/dart-flutter" },
        { label: "J UI/UX", href: "/tracks/ui-ux" },
        { label: "L Web Dev", href: "/tracks/web-dev" },
        { label: "I Interview", href: "/tracks/interview" },
      ],
      badge: "Frontend & Mobile",
    },
    {
      id: "software-architect",
      title: "Jalur Software Architect",
      desc: "Untuk engineer yang naik ke Senior/Staff: System Design, Peran Arsitek (C4/ADR/DDD), Database skala besar, DevOps, & Interview Staff.",
      steps: [
        { label: "F System Design", href: "/tracks/system-design" },
        { label: "G Peran Arsitek", href: "/tracks/arsitek" },
        { label: "M Database", href: "/tracks/database-sql" },
        { label: "N DevOps", href: "/tracks/devops" },
        { label: "I Staff Interview", href: "/tracks/interview" },
      ],
      badge: "Senior & Staff",
    },
    {
      id: "cyber-defensive",
      title: "Jalur Cyber Security (Defensive)",
      desc: "Fokus pertahanan sistem dari nol ke Junior SOC/AppSec: Fondasi jaringan, Cyber Security (OWASP 2025), DevOps hardening, dan Database.",
      steps: [
        { label: "0 Fondasi", href: "/tracks/fondasi" },
        { label: "K Cyber Security", href: "/tracks/cyber-security" },
        { label: "N DevOps", href: "/tracks/devops" },
        { label: "M Database", href: "/tracks/database-sql" },
      ],
      badge: "Blue Team & AppSec",
    },
  ];
}

export function searchCatalog(q: string) {
  const query = q.trim().toLowerCase();
  if (query.length < 2) return [];

  const matchedTracks = RAW_TRACKS.filter(
    (t) =>
      t.title.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query) ||
      t.id.toLowerCase().includes(query)
  )
    .slice(0, 4)
    .map((t) => ({
      type: "track" as const,
      id: t.id,
      title: `Track ${t.code} — ${t.title}`,
      subtitle: t.description,
      href: `/tracks/${t.id}`,
    }));

  const matchedModules = RAW_MODULES.filter(
    (m) => m.title.toLowerCase().includes(query) || m.goal.toLowerCase().includes(query)
  )
    .slice(0, 5)
    .map((m) => ({
      type: "module" as const,
      id: m.id,
      title: m.title,
      subtitle: m.goal,
      href: `/tracks/${m.trackId}`,
    }));

  const matchedLessons = RAW_LESSONS.filter(
    (l) =>
      l.title.toLowerCase().includes(query) ||
      l.hook.toLowerCase().includes(query) ||
      l.tags.some((tag) => tag.toLowerCase().includes(query)) ||
      l.objectives.some((o) => o.toLowerCase().includes(query))
  )
    .slice(0, 8)
    .map((l) => ({
      type: "lesson" as const,
      id: l.id,
      title: l.title,
      subtitle: `Track ${l.track.toUpperCase()} • ${l.level} • ${l.estMinutes}m`,
      href: `/learn/${l.track}/${l.module}/${l.id}`,
    }));

  const matchedDsa = RAW_DSA_PROBLEMS.filter(
    (d) =>
      d.title.toLowerCase().includes(query) ||
      d.pattern.toLowerCase().includes(query) ||
      d.story.toLowerCase().includes(query)
  )
    .slice(0, 4)
    .map((d) => ({
      type: "lesson" as const,
      id: d.id,
      title: `DSA: ${d.title}`,
      subtitle: `Pola ${d.pattern} • ${d.level}`,
      href: `/practice/${d.id}`,
    }));

  return [...matchedTracks, ...matchedModules, ...matchedLessons, ...matchedDsa];
}

export function getDefaultSrsCards() {
  return RAW_EXERCISES.filter((e) => e.srs && e.kind === "mcq" && e.options && e.answer)
    .slice(0, 12)
    .map((e, idx) => {
      const correctOpt = e.options?.find((o) => o.id === e.answer);
      return {
        id: -(idx + 1), // negative ID denotes local starter card before DB persistence
        sourceId: e.id,
        track: e.track.toUpperCase(),
        question: e.prompt,
        answer: `${correctOpt ? `Jawaban: ${correctOpt.text}\n\n` : ""}${e.explanation || ""}`.trim(),
        reps: 0,
        state: 0,
        stability: 0,
        difficulty: 0,
        lapses: 0,
        due: new Date().toISOString(),
      };
    });
}

export function getCurriculumStats() {
  return {
    tracks: RAW_TRACKS.length,
    modules: RAW_MODULES.length,
    lessons: RAW_LESSONS.length,
    exercises: RAW_EXERCISES.length,
    dsa: RAW_DSA_PROBLEMS.length,
    scenarios: RAW_SD_SCENARIOS.length,
    projects: RAW_PROJECTS.length,
    badges: RAW_BADGES.length,
    beginnerLessons: RAW_LESSONS.filter((l) => l.tier === 1).length,
  };
}
