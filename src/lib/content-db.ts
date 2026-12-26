import { query, queryOne } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/auth";
import {
  RAW_TRACKS,
  RAW_MODULES,
  RAW_LESSONS,
  RAW_EXERCISES,
  RAW_DSA_PROBLEMS,
  RAW_SD_SCENARIOS,
  RAW_PROJECTS,
  resolveCanonicalTrackId,
  getTrackVisualMeta,
  getRecommendedPaths,
  type RawTrack,
  type RawModule,
  type RawLesson,
  type RawExercise,
  type RawDsaProblem,
  type RawSdScenario,
  type RawProject,
  type CatalogTrackSummary,
} from "@/lib/content-store";
import { BEGINNER_LESSON_GUIDES } from "@/data/beginner-guides";
import { LESSON_INTERACTIVE_REGISTRY } from "@/data/interactive";
import { PROJECT_BLUEPRINTS, type ProjectBlueprint } from "@/data/project-blueprints";
import { DSA_RUST_PACKS, type DsaRustPack } from "@/data/dsa-rust";
import type { LessonInteractiveConfig } from "@/types/interactive";

export interface DbLesson extends RawLesson {
  bodyMd: string;
  interactiveConfig: LessonInteractiveConfig | null;
}

export interface DbDsaProblem extends RawDsaProblem {
  rustPack: DsaRustPack | null;
}

export interface DbProject extends RawProject {
  blueprint: ProjectBlueprint | null;
}

export interface ContentCatalogCache {
  source: "neon" | "local";
  loadedAt: number;
  tracks: RawTrack[];
  modules: RawModule[];
  lessons: DbLesson[];
  exercises: RawExercise[];
  dsaProblems: DbDsaProblem[];
  sdScenarios: RawSdScenario[];
  projects: DbProject[];
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes per warm container
const CONTENT_VERSION = "2026.12.26-analytics-and-flagship-labs-v9";
let cachedCatalog: ContentCatalogCache | null = null;
let inflightLoad: Promise<ContentCatalogCache> | null = null;

function buildLocalFallbackCatalog(): ContentCatalogCache {
  return {
    source: "local",
    loadedAt: Date.now(),
    tracks: RAW_TRACKS,
    modules: RAW_MODULES,
    lessons: RAW_LESSONS.map((l) => ({
      ...l,
      bodyMd: BEGINNER_LESSON_GUIDES[l.id] || `> ${l.hook}\n\n${l.objectives.join("\n")}`,
      interactiveConfig: LESSON_INTERACTIVE_REGISTRY[l.id] || null,
    })),
    exercises: RAW_EXERCISES,
    dsaProblems: RAW_DSA_PROBLEMS.map((d) => ({
      ...d,
      rustPack: DSA_RUST_PACKS[d.id] || null,
    })),
    sdScenarios: RAW_SD_SCENARIOS,
    projects: RAW_PROJECTS.map((p) => ({
      ...p,
      blueprint: PROJECT_BLUEPRINTS[p.id] || null,
    })),
  };
}

/**
 * Ensures public.content_* tables exist in Neon and seeds all 11 tracks, 63 modules,
 * 105 full markdown lessons (+ interactive configs), 200 exercises, 15 DSA (+ Rust packs),
 * 8 SD scenarios, and 28 projects (+ blueprints) idempotently.
 */
export async function ensureContentSeededInNeon(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_tracks (
      id text PRIMARY KEY,
      code text NOT NULL,
      order_index smallint NOT NULL,
      title text NOT NULL,
      description text NOT NULL,
      languages text[] NOT NULL DEFAULT '{}',
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_modules (
      id text PRIMARY KEY,
      track_id text NOT NULL REFERENCES public.af_tracks(id) ON DELETE CASCADE,
      order_index smallint NOT NULL,
      title text NOT NULL,
      goal text NOT NULL DEFAULT '',
      mini_project text,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_lessons (
      id text PRIMARY KEY,
      track_id text NOT NULL REFERENCES public.af_tracks(id) ON DELETE CASCADE,
      module_id text NOT NULL REFERENCES public.af_modules(id) ON DELETE CASCADE,
      order_index smallint NOT NULL,
      title text NOT NULL,
      level text NOT NULL,
      tier smallint NOT NULL DEFAULT 1,
      tier_name text NOT NULL DEFAULT 'beginner',
      est_minutes smallint NOT NULL DEFAULT 25,
      prereq text[] NOT NULL DEFAULT '{}',
      objectives text[] NOT NULL DEFAULT '{}',
      tags text[] NOT NULL DEFAULT '{}',
      hook text NOT NULL DEFAULT '',
      components text[] NOT NULL DEFAULT '{}',
      xp smallint NOT NULL DEFAULT 30,
      srs_cards text NOT NULL DEFAULT 'auto',
      body_md text NOT NULL,
      interactive_config jsonb,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_exercises (
      id text PRIMARY KEY,
      lesson_id text NOT NULL REFERENCES public.af_lessons(id) ON DELETE CASCADE,
      track_id text NOT NULL,
      kind text NOT NULL,
      level text NOT NULL,
      tier smallint NOT NULL DEFAULT 1,
      difficulty smallint NOT NULL DEFAULT 1,
      points smallint NOT NULL DEFAULT 20,
      payload jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_dsa_problems (
      id text PRIMARY KEY,
      pattern text NOT NULL,
      order_index smallint NOT NULL,
      tier smallint NOT NULL DEFAULT 1,
      level text NOT NULL,
      title text NOT NULL,
      story text NOT NULL,
      payload jsonb NOT NULL,
      rust_pack jsonb,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_sd_scenarios (
      id text PRIMARY KEY,
      order_index smallint NOT NULL,
      tier smallint NOT NULL DEFAULT 1,
      level text NOT NULL,
      title text NOT NULL,
      story text NOT NULL,
      payload jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_projects (
      id text PRIMARY KEY,
      track_id text,
      tracks text[] NOT NULL DEFAULT '{}',
      tier smallint NOT NULL DEFAULT 1,
      kind text NOT NULL DEFAULT 'track',
      title text NOT NULL,
      brief text NOT NULL,
      payload jsonb NOT NULL,
      blueprint jsonb,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  await Promise.all([
    query(`CREATE INDEX IF NOT EXISTS idx_af_modules_track ON public.af_modules (track_id, order_index)`),
    query(`CREATE INDEX IF NOT EXISTS idx_af_lessons_track_mod ON public.af_lessons (track_id, module_id, order_index)`),
    query(`CREATE INDEX IF NOT EXISTS idx_af_exercises_lesson ON public.af_exercises (lesson_id)`),
    query(`CREATE INDEX IF NOT EXISTS idx_af_exercises_track ON public.af_exercises (track_id)`),
    query(`CREATE INDEX IF NOT EXISTS idx_af_projects_track ON public.af_projects (track_id, tier)`),
  ]);

  // Upsert tracks
  await query(
    `INSERT INTO public.af_tracks (id, code, order_index, title, description, languages, updated_at)
     SELECT id, code, "order"::smallint, title, description, COALESCE(languages, '{}'::text[]), now()
     FROM jsonb_to_recordset($1::jsonb) AS x(
       id text, code text, "order" int, title text, description text, languages text[]
     )
     ON CONFLICT (id) DO UPDATE SET
       code = EXCLUDED.code, order_index = EXCLUDED.order_index, title = EXCLUDED.title,
       description = EXCLUDED.description, languages = EXCLUDED.languages, updated_at = now()`,
    [JSON.stringify(RAW_TRACKS)]
  );

  // Upsert modules
  await query(
    `INSERT INTO public.af_modules (id, track_id, order_index, title, goal, mini_project, updated_at)
     SELECT id, "trackId", "order"::smallint, title, COALESCE(goal, ''), "miniProject", now()
     FROM jsonb_to_recordset($1::jsonb) AS x(
       id text, "trackId" text, "order" int, title text, goal text, "miniProject" text
     )
     ON CONFLICT (id) DO UPDATE SET
       track_id = EXCLUDED.track_id, order_index = EXCLUDED.order_index, title = EXCLUDED.title,
       goal = EXCLUDED.goal, mini_project = EXCLUDED.mini_project, updated_at = now()`,
    [JSON.stringify(RAW_MODULES)]
  );

  // Upsert lessons in parallel batches of 60 for fast cold seeding
  const enrichedLessons = RAW_LESSONS.map((l) => ({
    ...l,
    body_md: BEGINNER_LESSON_GUIDES[l.id] || `> ${l.hook}\n\n${l.objectives.join("\n")}`,
    interactive_config: LESSON_INTERACTIVE_REGISTRY[l.id] || null,
  }));
  const lessonBatches: typeof enrichedLessons[] = [];
  for (let i = 0; i < enrichedLessons.length; i += 60) {
    lessonBatches.push(enrichedLessons.slice(i, i + 60));
  }
  await Promise.all(
    lessonBatches.map((batch) =>
      query(
        `INSERT INTO public.af_lessons (
           id, track_id, module_id, order_index, title, level, tier, tier_name, est_minutes,
           prereq, objectives, tags, hook, components, xp, srs_cards, body_md, interactive_config, updated_at
         )
         SELECT
           id, track, module, "order"::smallint, title, level, COALESCE(tier, 1)::smallint,
           COALESCE("tierName", 'beginner'), COALESCE("estMinutes", 25)::smallint,
           COALESCE(prereq, '{}'::text[]), COALESCE(objectives, '{}'::text[]), COALESCE(tags, '{}'::text[]),
           COALESCE(hook, ''), COALESCE(components, '{}'::text[]), COALESCE(xp, 30)::smallint,
           COALESCE("srsCards", 'auto'), body_md, interactive_config, now()
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id text, track text, module text, "order" int, title text, level text,
           tier int, "tierName" text, "estMinutes" int, prereq text[], objectives text[],
           tags text[], hook text, components text[], xp int, "srsCards" text,
           body_md text, interactive_config jsonb
         )
         ON CONFLICT (id) DO UPDATE SET
           track_id = EXCLUDED.track_id, module_id = EXCLUDED.module_id, order_index = EXCLUDED.order_index,
           title = EXCLUDED.title, level = EXCLUDED.level, tier = EXCLUDED.tier, tier_name = EXCLUDED.tier_name,
           est_minutes = EXCLUDED.est_minutes, prereq = EXCLUDED.prereq, objectives = EXCLUDED.objectives,
           tags = EXCLUDED.tags, hook = EXCLUDED.hook, components = EXCLUDED.components, xp = EXCLUDED.xp,
           srs_cards = EXCLUDED.srs_cards, body_md = EXCLUDED.body_md,
           interactive_config = EXCLUDED.interactive_config, updated_at = now()`,
        [JSON.stringify(batch)]
      )
    )
  );

    // After all lessons point to the normalized 60 modules, remove any obsolete legacy module rows
    const validModuleIds = RAW_MODULES.map((m) => m.id);
    await query(`DELETE FROM public.af_modules WHERE NOT (id = ANY($1::text[]))`, [validModuleIds]);

  // Upsert 2,400 exercises in parallel batches of 300
  const exBatches: Array<Array<Record<string, unknown>>> = [];
  for (let i = 0; i < RAW_EXERCISES.length; i += 300) {
    exBatches.push(
      RAW_EXERCISES.slice(i, i + 300).map((e) => ({
        id: e.id,
        lesson_id: e.lessonId,
        track_id: e.track,
        kind: e.kind,
        level: e.level || "beginner",
        tier: e.tier || 1,
        difficulty: e.difficulty || 1,
        points: e.points || 20,
        payload: e,
      }))
    );
  }
  await Promise.all(
    exBatches.map((batch) =>
      query(
        `INSERT INTO public.af_exercises (
           id, lesson_id, track_id, kind, level, tier, difficulty, points, payload, updated_at
         )
         SELECT id, lesson_id, track_id, kind, level, tier::smallint, difficulty::smallint, points::smallint, payload, now()
         FROM jsonb_to_recordset($1::jsonb) AS x(
           id text, lesson_id text, track_id text, kind text, level text,
           tier int, difficulty int, points int, payload jsonb
         )
         ON CONFLICT (id) DO UPDATE SET
           lesson_id = EXCLUDED.lesson_id, track_id = EXCLUDED.track_id, kind = EXCLUDED.kind,
           level = EXCLUDED.level, tier = EXCLUDED.tier, difficulty = EXCLUDED.difficulty,
           points = EXCLUDED.points, payload = EXCLUDED.payload, updated_at = now()`,
        [JSON.stringify(batch)]
      )
    )
  );

  // Upsert DSA, SD scenarios, and projects in parallel
  const dsaRows = RAW_DSA_PROBLEMS.map((d) => ({
    id: d.id,
    pattern: d.pattern,
    order_index: d.order,
    tier: d.tier || 1,
    level: d.level || "beginner",
    title: d.title,
    story: d.story,
    payload: d,
    rust_pack: DSA_RUST_PACKS[d.id] || null,
  }));

  const sdRows = RAW_SD_SCENARIOS.map((s) => ({
    id: s.id,
    order_index: s.order,
    tier: s.tier || 1,
    level: s.level || "intermediate",
    title: s.title,
    story: s.story,
    payload: s,
  }));

  const projRows = RAW_PROJECTS.map((p) => ({
    id: p.id,
    track_id: p.track || null,
    tracks: p.tracks || [],
    tier: p.tier || 1,
    kind: p.kind || "track",
    title: p.title,
    brief: p.brief,
    payload: p,
    blueprint: PROJECT_BLUEPRINTS[p.id] || null,
  }));

  await Promise.all([
    query(
      `INSERT INTO public.af_dsa_problems (
         id, pattern, order_index, tier, level, title, story, payload, rust_pack, updated_at
       )
       SELECT id, pattern, order_index::smallint, tier::smallint, level, title, story, payload, rust_pack, now()
       FROM jsonb_to_recordset($1::jsonb) AS x(
         id text, pattern text, order_index int, tier int, level text,
         title text, story text, payload jsonb, rust_pack jsonb
       )
       ON CONFLICT (id) DO UPDATE SET
         pattern = EXCLUDED.pattern, order_index = EXCLUDED.order_index, tier = EXCLUDED.tier,
         level = EXCLUDED.level, title = EXCLUDED.title, story = EXCLUDED.story,
         payload = EXCLUDED.payload, rust_pack = EXCLUDED.rust_pack, updated_at = now()`,
      [JSON.stringify(dsaRows)]
    ),
    query(
      `INSERT INTO public.af_sd_scenarios (
         id, order_index, tier, level, title, story, payload, updated_at
       )
       SELECT id, order_index::smallint, tier::smallint, level, title, story, payload, now()
       FROM jsonb_to_recordset($1::jsonb) AS x(
         id text, order_index int, tier int, level text, title text, story text, payload jsonb
       )
       ON CONFLICT (id) DO UPDATE SET
         order_index = EXCLUDED.order_index, tier = EXCLUDED.tier, level = EXCLUDED.level,
         title = EXCLUDED.title, story = EXCLUDED.story, payload = EXCLUDED.payload, updated_at = now()`,
      [JSON.stringify(sdRows)]
    ),
    query(
      `INSERT INTO public.af_projects (
         id, track_id, tracks, tier, kind, title, brief, payload, blueprint, updated_at
       )
       SELECT id, track_id, COALESCE(tracks, '{}'::text[]), tier::smallint, kind, title, brief, payload, blueprint, now()
       FROM jsonb_to_recordset($1::jsonb) AS x(
         id text, track_id text, tracks text[], tier int, kind text,
         title text, brief text, payload jsonb, blueprint jsonb
       )
       ON CONFLICT (id) DO UPDATE SET
         track_id = EXCLUDED.track_id, tracks = EXCLUDED.tracks, tier = EXCLUDED.tier,
         kind = EXCLUDED.kind, title = EXCLUDED.title, brief = EXCLUDED.brief,
         payload = EXCLUDED.payload, blueprint = EXCLUDED.blueprint, updated_at = now()`,
      [JSON.stringify(projRows)]
    ),
    // Record synced content version so guide/order edits automatically re-upsert even when row counts stay 300
  ]);

  await query(`
    CREATE TABLE IF NOT EXISTS public.af_meta (
      key text PRIMARY KEY,
      value text NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await query(
    `INSERT INTO public.af_meta (key, value, updated_at) VALUES ('content_version', $1, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [CONTENT_VERSION]
  );
}

async function fetchCatalogFromNeon(): Promise<ContentCatalogCache> {
  if (!isDatabaseConfigured()) {
    return buildLocalFallbackCatalog();
  }

  try {
    // Check if seeded and version/counts match in 1 fast query
    const expectedInteractive = Object.keys(LESSON_INTERACTIVE_REGISTRY).length;
    const check = await queryOne<{ cnt: number; interactive_cnt: number; ex_cnt: number; mod_cnt: number; ver: string | null }>(
      `SELECT
         (SELECT count(*)::int FROM public.af_lessons) AS cnt,
         (SELECT count(interactive_config)::int FROM public.af_lessons) AS interactive_cnt,
         (SELECT count(*)::int FROM public.af_exercises) AS ex_cnt,
         (SELECT count(*)::int FROM public.af_modules) AS mod_cnt,
         (SELECT value FROM public.af_meta WHERE key = 'content_version') AS ver`
    ).catch(() => null);

    if (
      !check ||
      check.cnt < RAW_LESSONS.length ||
      check.interactive_cnt < expectedInteractive ||
      check.ex_cnt < RAW_EXERCISES.length ||
      check.mod_cnt !== RAW_MODULES.length ||
      check.ver !== CONTENT_VERSION
    ) {
      await ensureContentSeededInNeon();
    }

    // Load all content in parallel via Neon HTTP
    const [trackRows, modRows, lessonRows, exRows, dsaRows, sdRows, projRows] = await Promise.all([
      query<any>(`SELECT id, code, order_index, title, description, languages FROM public.af_tracks ORDER BY order_index`),
      query<any>(`SELECT id, track_id, order_index, title, goal, mini_project FROM public.af_modules ORDER BY order_index`),
      query<any>(
        `SELECT id, track_id, module_id, order_index, title, level, tier, tier_name, est_minutes,
                prereq, objectives, tags, hook, components, xp, srs_cards, body_md, interactive_config
         FROM public.af_lessons ORDER BY order_index`
      ),
      query<any>(`SELECT payload FROM public.af_exercises`),
      query<any>(`SELECT payload, rust_pack FROM public.af_dsa_problems ORDER BY order_index`),
      query<any>(`SELECT payload FROM public.af_sd_scenarios ORDER BY order_index`),
      query<any>(`SELECT payload, blueprint FROM public.af_projects ORDER BY tier, id`),
    ]);

    return {
      source: "neon",
      loadedAt: Date.now(),
      tracks: trackRows.map((t) => ({
        id: t.id,
        code: t.code,
        order: Number(t.order_index),
        title: t.title,
        description: t.description,
        languages: t.languages || [],
      })),
      modules: modRows.map((m) => ({
        id: m.id,
        trackId: m.track_id,
        order: Number(m.order_index),
        title: m.title,
        goal: m.goal || "",
        miniProject: m.mini_project || "",
      })),
      lessons: lessonRows.map((l) => ({
        id: l.id,
        track: l.track_id,
        module: l.module_id,
        order: Number(l.order_index),
        title: l.title,
        level: l.level,
        tier: Number(l.tier),
        tierName: l.tier_name,
        estMinutes: Number(l.est_minutes),
        prereq: l.prereq || [],
        objectives: l.objectives || [],
        tags: l.tags || [],
        hook: l.hook || "",
        components: l.components || [],
        xp: Number(l.xp),
        srsCards: l.srs_cards || "auto",
        bodyMd: l.body_md || "",
        interactiveConfig: l.interactive_config || null,
      })),
      exercises: exRows.map((e) => e.payload as RawExercise),
      dsaProblems: dsaRows.map((d) => ({
        ...(d.payload as RawDsaProblem),
        rustPack: (d.rust_pack as DsaRustPack) || null,
      })),
      sdScenarios: sdRows.map((s) => s.payload as RawSdScenario),
      projects: projRows.map((p) => ({
        ...(p.payload as RawProject),
        blueprint: (p.blueprint as ProjectBlueprint) || null,
      })),
    };
  } catch (err) {
    console.error("Neon content load failed, using local fallback:", err);
    return buildLocalFallbackCatalog();
  }
}

/**
 * Returns the full ArchForge curriculum from Neon PostgreSQL with a 5-minute
 * in-memory cache per warm serverless container (0ms on cache hits, seamless DB updates!).
 */
export async function getContentCatalog(forceRefresh = false): Promise<ContentCatalogCache> {
  if (!forceRefresh && cachedCatalog && Date.now() - cachedCatalog.loadedAt < CACHE_TTL_MS) {
    return cachedCatalog;
  }
  if (!inflightLoad) {
    inflightLoad = fetchCatalogFromNeon()
      .then((cat) => {
        cachedCatalog = cat;
        return cat;
      })
      .finally(() => {
        inflightLoad = null;
      });
  }
  return inflightLoad;
}

export async function getAllTracksSummaryFromDb(
  completedLessonIds: Set<string> = new Set()
): Promise<CatalogTrackSummary[]> {
  const cat = await getContentCatalog();
  return [...cat.tracks]
    .sort((a, b) => a.order - b.order)
    .map((t) => {
      const mods = cat.modules.filter((m) => m.trackId === t.id).sort((a, b) => a.order - b.order);
      const lessons = cat.lessons.filter((l) => l.track === t.id);
      const exercises = cat.exercises.filter((e) => e.track === t.id);
      const completed = lessons.filter((l) => completedLessonIds.has(l.id)).length;
      const meta = getTrackVisualMeta(t.id);
      return {
        id: t.id,
        slug: t.id,
        code: t.code,
        title: `Track ${t.code} — ${t.title}`,
        subtitle: t.description,
        category: meta.category,
        emblem: meta.emblem,
        color: meta.color,
        levelRange: meta.levelRange,
        orderIndex: t.order,
        languages: t.languages,
        modulesCount: mods.length,
        lessonsCount: lessons.length,
        exercisesCount: exercises.length,
        beginnerLessonsCount: lessons.filter((l) => l.tier === 1).length,
        progressPercent: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
      };
    });
}

export async function getTrackDetailFromDb(
  slugOrId: string,
  completedLessonIds: Set<string> = new Set()
) {
  const cat = await getContentCatalog();
  const canonicalId = resolveCanonicalTrackId(slugOrId);
  const track = cat.tracks.find((t) => t.id === canonicalId);
  if (!track) return null;

  const mods = cat.modules
    .filter((m) => m.trackId === track.id)
    .sort((a, b) => a.order - b.order)
    .map((m) => {
      const lessons = cat.lessons
        .filter((l) => l.module === m.id)
        .sort((a, b) => a.order - b.order)
        .map((l) => ({
          ...l,
          completed: completedLessonIds.has(l.id),
          exerciseCount: cat.exercises.filter((e) => e.lessonId === l.id).length,
        }));
      return { ...m, lessons };
    });

  const allLessons = mods.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter((l) => l.completed).length;
  const meta = getTrackVisualMeta(track.id);
  const projects = cat.projects.filter(
    (p) => p.track === track.id || (Array.isArray(p.tracks) && p.tracks.includes(track.id))
  );

  return {
    id: track.id,
    slug: track.id,
    code: track.code,
    title: `Track ${track.code} — ${track.title}`,
    subtitle: track.description,
    category: meta.category,
    emblem: meta.emblem,
    color: meta.color,
    levelRange: meta.levelRange,
    languages: track.languages,
    modulesCount: mods.length,
    lessonsCount: allLessons.length,
    completedLessonsCount: completedCount,
    exercisesCount: cat.exercises.filter((e) => e.track === track.id).length,
    progressPercent: allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0,
    modules: mods,
    projects,
  };
}

export async function getLessonDetailFromDb(lessonId: string, trackSlugFallback?: string) {
  const cat = await getContentCatalog();
  let lesson = cat.lessons.find((l) => l.id === lessonId);

  if (!lesson && trackSlugFallback) {
    const canonical = resolveCanonicalTrackId(trackSlugFallback);
    const firstMod = cat.modules
      .filter((m) => m.trackId === canonical)
      .sort((a, b) => a.order - b.order)[0];
    if (firstMod) {
      lesson = cat.lessons
        .filter((l) => l.module === firstMod.id)
        .sort((a, b) => a.order - b.order)[0];
    }
  }
  if (!lesson) return null;

  const track = cat.tracks.find((t) => t.id === lesson!.track);
  const mod = cat.modules.find((m) => m.id === lesson!.module);
  const lessonExercises = cat.exercises.filter((e) => e.lessonId === lesson!.id);

  const trackMods = cat.modules
    .filter((m) => m.trackId === lesson!.track)
    .sort((a, b) => a.order - b.order);
  const orderedLessons: DbLesson[] = [];
  for (const m of trackMods) {
    orderedLessons.push(
      ...cat.lessons.filter((l) => l.module === m.id).sort((a, b) => a.order - b.order)
    );
  }
  const idx = orderedLessons.findIndex((l) => l.id === lesson!.id);
  const prevLesson = idx > 0 ? orderedLessons[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < orderedLessons.length - 1 ? orderedLessons[idx + 1] : null;

  const prereqLessons = (lesson.prereq || [])
    .map((pid) => cat.lessons.find((l) => l.id === pid))
    .filter((l): l is DbLesson => Boolean(l))
    .map((l) => ({
      id: l.id,
      title: l.title,
      href: `/learn/${l.track}/${l.module}/${l.id}`,
    }));

  const markdownBody = lesson.bodyMd.trimStart().startsWith(">")
    ? lesson.bodyMd
    : `> **Mengapa ini penting?** ${lesson.hook}\n\n${lesson.bodyMd}`;

  return {
    lesson,
    track,
    module: mod,
    exercises: lessonExercises,
    markdownBody,
    interactiveConfig: lesson.interactiveConfig,
    prereqLessons,
    prevLesson: prevLesson
      ? { id: prevLesson.id, title: prevLesson.title, href: `/learn/${prevLesson.track}/${prevLesson.module}/${prevLesson.id}` }
      : null,
    nextLesson: nextLesson
      ? { id: nextLesson.id, title: nextLesson.title, href: `/learn/${nextLesson.track}/${nextLesson.module}/${nextLesson.id}` }
      : null,
  };
}

export async function getCurriculumStatsFromDb() {
  const cat = await getContentCatalog();
  return {
    tracks: cat.tracks.length,
    modules: cat.modules.length,
    lessons: cat.lessons.length,
    exercises: cat.exercises.length,
    dsa: cat.dsaProblems.length,
    scenarios: cat.sdScenarios.length,
    projects: cat.projects.length,
    badges: 12,
    beginnerLessons: cat.lessons.filter((l) => l.tier === 1).length,
    source: cat.source,
  };
}

export async function searchCatalogFromDb(q: string) {
  const queryText = q.trim().toLowerCase();
  if (queryText.length < 2) return [];

  const cat = await getContentCatalog();

  const matchedTracks = cat.tracks
    .filter(
      (t) =>
        t.title.toLowerCase().includes(queryText) ||
        t.description.toLowerCase().includes(queryText) ||
        t.id.toLowerCase().includes(queryText)
    )
    .slice(0, 4)
    .map((t) => ({
      type: "track" as const,
      id: t.id,
      title: `Track ${t.code} — ${t.title}`,
      subtitle: t.description,
      href: `/tracks/${t.id}`,
    }));

  const matchedModules = cat.modules
    .filter((m) => m.title.toLowerCase().includes(queryText) || m.goal.toLowerCase().includes(queryText))
    .slice(0, 5)
    .map((m) => ({
      type: "module" as const,
      id: m.id,
      title: m.title,
      subtitle: m.goal,
      href: `/tracks/${m.trackId}`,
    }));

  const matchedLessons = cat.lessons
    .filter(
      (l) =>
        l.title.toLowerCase().includes(queryText) ||
        l.hook.toLowerCase().includes(queryText) ||
        l.tags.some((tag) => tag.toLowerCase().includes(queryText)) ||
        l.objectives.some((o) => o.toLowerCase().includes(queryText))
    )
    .slice(0, 8)
    .map((l) => ({
      type: "lesson" as const,
      id: l.id,
      title: l.title,
      subtitle: `Track ${l.track.toUpperCase()} • ${l.level} • ${l.estMinutes}m`,
      href: `/learn/${l.track}/${l.module}/${l.id}`,
    }));

  const matchedDsa = cat.dsaProblems
    .filter(
      (d) =>
        d.title.toLowerCase().includes(queryText) ||
        d.pattern.toLowerCase().includes(queryText) ||
        d.story.toLowerCase().includes(queryText)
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

export async function getDefaultSrsCardsFromDb() {
  const cat = await getContentCatalog();
  return cat.exercises
    .filter((e) => e.srs && e.kind === "mcq" && e.options && e.answer)
    .slice(0, 12)
    .map((e, idx) => {
      const correctOpt = e.options?.find((o) => o.id === e.answer);
      return {
        id: -(idx + 1),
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

export { getRecommendedPaths, getTrackVisualMeta };
