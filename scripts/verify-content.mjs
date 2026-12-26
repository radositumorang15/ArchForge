#!/usr/bin/env node
/**
 * Permanent build-time content integrity gate for ArchForge.
 * Fails `npm run build` if any of these invariants break:
 *   1. Every lesson in lessons.json has a non-empty guide (>= 500 chars)
 *   2. Every key in guides-*.ts & RUST_CYBER_DEEP_ADDENDA matches a real lesson_id (0 orphans)
 *   3. Every lesson has exact 8 exercises in exercises.json (0 under/over-assessed, 0 orphans)
 *   4. Every lesson's estMinutes is sane (10..45m, never inflated vs content length)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const lessons = JSON.parse(fs.readFileSync(path.join(ROOT, "public/archforge-content/lessons.json"), "utf8"));
const exercises = JSON.parse(fs.readFileSync(path.join(ROOT, "public/archforge-content/exercises.json"), "utf8"));

function extractMaps(filePath) {
  let src = fs.readFileSync(filePath, "utf8");
  src = src.replace(/import\s+[\s\S]*?from\s+["'][^"']+["'];?/g, "");
  src = src.replace(/export\s+const\s+(\w+)\s*:\s*Record<[^>]+>\s*=/g, "result.$1 =");
  src = src.replace(/export\s+const\s+(\w+)\s*=/g, "result.$1 =");
  const result = {};
  new Function("result", src)(result);
  return result;
}

const dataDir = path.join(ROOT, "src/data");
const guideFiles = fs
  .readdirSync(dataDir)
  .filter((f) => f.startsWith("guides-") && f.endsWith(".ts") && f !== "guides-rust-cyber-deep.ts");

const baseGuides = {};
for (const f of guideFiles) {
  const maps = extractMaps(path.join(dataDir, f));
  for (const val of Object.values(maps)) {
    if (val && typeof val === "object") Object.assign(baseGuides, val);
  }
}

// Inline guides defined directly in beginner-guides.ts
const bgSrc = fs.readFileSync(path.join(dataDir, "beginner-guides.ts"), "utf8");
for (const m of bgSrc.matchAll(/"([a-z0-9-]+)"\s*:\s*`([\s\S]*?)`,\r?\n/g)) {
  baseGuides[m[1]] = m[2];
}

const addendaMaps = extractMaps(path.join(dataDir, "guides-rust-cyber-deep.ts"));
const addenda = addendaMaps.RUST_CYBER_DEEP_ADDENDA || {};

const mergedGuides = { ...baseGuides };
for (const [k, v] of Object.entries(addenda)) {
  if (mergedGuides[k]) mergedGuides[k] = mergedGuides[k] + v;
}

const lessonIds = new Set(lessons.map((l) => l.id));
const errors = [];

// 1. Check missing / too-short guides
const missingGuides = [];
const shortGuides = [];
for (const l of lessons) {
  const md = mergedGuides[l.id];
  if (!md) missingGuides.push(l.id);
  else if (md.length < 500) shortGuides.push(`${l.id} (${md.length}ch)`);
}
if (missingGuides.length) errors.push(`Missing guides (${missingGuides.length}): ${missingGuides.slice(0, 10).join(", ")}`);
if (shortGuides.length) errors.push(`Guides under 500 chars (${shortGuides.length}): ${shortGuides.slice(0, 10).join(", ")}`);

// 2. Check orphan guide keys & orphan addenda keys
const orphanBase = Object.keys(baseGuides).filter((k) => !lessonIds.has(k));
const orphanAddenda = Object.keys(addenda).filter((k) => !lessonIds.has(k));
if (orphanBase.length) errors.push(`Orphan guide keys (${orphanBase.length}): ${orphanBase.slice(0, 10).join(", ")}`);
if (orphanAddenda.length) errors.push(`Orphan RUST_CYBER_DEEP_ADDENDA keys (${orphanAddenda.length}): ${orphanAddenda.join(", ")}`);

// 3. Check exercises: exact 8 per lesson & 0 orphans
const exByLesson = new Map();
const orphanExercises = [];
for (const ex of exercises) {
  if (!lessonIds.has(ex.lessonId)) {
    orphanExercises.push(`${ex.id}->${ex.lessonId}`);
    continue;
  }
  exByLesson.set(ex.lessonId, (exByLesson.get(ex.lessonId) || 0) + 1);
}
if (orphanExercises.length) errors.push(`Orphan exercises (${orphanExercises.length}): ${orphanExercises.slice(0, 10).join(", ")}`);

const wrongExCount = [];
for (const l of lessons) {
  const count = exByLesson.get(l.id) || 0;
  if (count !== 8) wrongExCount.push(`${l.id}=${count}`);
}
if (wrongExCount.length) errors.push(`Lessons without exact 8 exercises (${wrongExCount.length}): ${wrongExCount.slice(0, 10).join(", ")}`);

// 4. Sanity check estMinutes vs content length (dynamic ceiling so future [X] deepening >= 4500ch is allowed up to 45m)
const inflatedEst = [];
for (const l of lessons) {
  const chars = (mergedGuides[l.id] || "").length;
  const est = Number(l.estMinutes || 0);
  const maxAllowed = chars >= 4500 ? 45 : 35;
  if (est < 10 || est > maxAllowed) {
    inflatedEst.push(`${l.id} (${est}m > ${maxAllowed}m max for ${chars}ch)`);
  }
}
if (inflatedEst.length) {
  errors.push(`Unrealistic estMinutes (${inflatedEst.length}): ${inflatedEst.slice(0, 10).join(", ")}`);
}

// 5. Template-question regression gate:
//    - 0 generic template questions allowed in all 13 deepened/upgraded lessons
//    - Global ratchet ceiling prevents anyone from adding new template questions anywhere
const TEMPLATE_RE = /^\[(Fundamental|Konsep|Praktik|Analisis|Debugging|Sintesis|Arsitektur)\s*[•-]/i;
const STRICT_NON_TEMPLATE_LESSONS = new Set([...Object.keys(addenda), "rust-closure-iterator-01"]);
const MAX_GLOBAL_TEMPLATE_EXERCISES = 1336;

const regressedDeepened = [];
let globalTemplateCount = 0;
for (const ex of exercises) {
  if (TEMPLATE_RE.test(ex.prompt || "")) {
    globalTemplateCount++;
    if (STRICT_NON_TEMPLATE_LESSONS.has(ex.lessonId)) {
      regressedDeepened.push(`${ex.id} (${ex.lessonId})`);
    }
  }
}
if (regressedDeepened.length) {
  errors.push(`Template question regression in deepened lessons (${regressedDeepened.length}): ${regressedDeepened.slice(0, 10).join(", ")}`);
}
if (globalTemplateCount > MAX_GLOBAL_TEMPLATE_EXERCISES) {
  errors.push(`Global template question ratchet exceeded: ${globalTemplateCount} > ${MAX_GLOBAL_TEMPLATE_EXERCISES}`);
}

// 6. Topic-cohesion check for relocated Smart Pointers (prevent orphan questions)
const closureSmartPtrs = exercises.filter(
  (e) => e.lessonId === "rust-closure-iterator-01" && /RefCell|Cell<|Box<|Rc<|Deref/i.test(e.prompt || "")
);
const arcSmartPtrs = exercises.filter(
  (e) => e.lessonId === "rust-arc-mutex-send-sync-01" && /RefCell|Cell<|Box<|Rc<|Drop|Deref/i.test(e.prompt || "")
);
if (closureSmartPtrs.length > 0) {
  errors.push(`Orphan Smart Pointer questions found in rust-closure-iterator-01 (${closureSmartPtrs.length})`);
}
if (arcSmartPtrs.length < 4) {
  errors.push(`Expected >= 4 Smart Pointer questions in rust-arc-mutex-send-sync-01, found ${arcSmartPtrs.length}`);
}

// Print tier length & estMinutes summary
const tierLabels = { 1: "P", 2: "M", 3: "A", 4: "X" };
console.log("=== ArchForge Content Verification Gate ===");
console.log(`Lessons: ${lessons.length} | Guides: ${Object.keys(mergedGuides).length} | Addenda: ${Object.keys(addenda).length} | Exercises: ${exercises.length} | GlobalTemplate: ${globalTemplateCount}/${MAX_GLOBAL_TEMPLATE_EXERCISES}`);
for (const tier of [1, 2, 3, 4]) {
  const tierLessons = lessons.filter((l) => l.tier === tier);
  const arr = tierLessons.map((l) => (mergedGuides[l.id] || "").length).sort((a, b) => a - b);
  const mins = tierLessons.map((l) => l.estMinutes);
  if (!arr.length) continue;
  const med = arr[Math.floor(arr.length / 2)];
  const avg = Math.round(arr.reduce((s, x) => s + x, 0) / arr.length);
  const avgMin = (mins.reduce((s, x) => s + x, 0) / mins.length).toFixed(1);
  console.log(`  Tier [${tierLabels[tier]}] (${arr.length}): body ${arr[0]}..${arr[arr.length - 1]}ch (med ${med}ch, avg ${avg}ch) | est ${Math.min(...mins)}..${Math.max(...mins)}m (avg ${avgMin}m)`);
}

if (errors.length > 0) {
  console.error("\n[CONTENT GATE FAILED]");
  for (const err of errors) console.error("  x", err);
  process.exit(1);
}

console.log("\n[CONTENT GATE PASSED] All 300 lessons, guides, addenda, 2400 exercises, and estMinutes verified.");
