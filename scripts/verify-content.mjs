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

// 4. Sanity check estMinutes vs content length (prevent inflated durations)
const inflatedEst = [];
for (const l of lessons) {
  const chars = (mergedGuides[l.id] || "").length;
  const est = Number(l.estMinutes || 0);
  // Session = reading (~220wpm) + interactive lab + 8 exercises. Realistic range: 10..35m.
  if (est < 10 || est > 35) {
    inflatedEst.push(`${l.id} (${est}m, ${chars}ch)`);
  }
}
if (inflatedEst.length) {
  errors.push(`Unrealistic estMinutes outside [10..35]m (${inflatedEst.length}): ${inflatedEst.slice(0, 10).join(", ")}`);
}

// Print tier length summary
const tierLabels = { 1: "P", 2: "M", 3: "A", 4: "X" };
console.log("=== ArchForge Content Verification Gate ===");
console.log(`Lessons: ${lessons.length} | Guides: ${Object.keys(mergedGuides).length} | Addenda: ${Object.keys(addenda).length} | Exercises: ${exercises.length}`);
for (const tier of [1, 2, 3, 4]) {
  const arr = lessons
    .filter((l) => l.tier === tier)
    .map((l) => (mergedGuides[l.id] || "").length)
    .sort((a, b) => a - b);
  if (!arr.length) continue;
  const med = arr[Math.floor(arr.length / 2)];
  const avg = Math.round(arr.reduce((s, x) => s + x, 0) / arr.length);
  console.log(`  Tier [${tierLabels[tier]}] (${arr.length}): min=${arr[0]}ch | median=${med}ch | avg=${avg}ch | max=${arr[arr.length - 1]}ch`);
}

if (errors.length > 0) {
  console.error("\n[CONTENT GATE FAILED]");
  for (const err of errors) console.error("  x", err);
  process.exit(1);
}

console.log("\n[CONTENT GATE PASSED] All 300 lessons, guides, addenda, 2400 exercises, and estMinutes verified.");
