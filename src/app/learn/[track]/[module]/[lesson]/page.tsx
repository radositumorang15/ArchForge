import React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { LessonWorkspace } from "@/components/learn/LessonWorkspace";
import {
  getLessonDetail,
  getTrackDetail,
  getFirstLessonOfTrack,
} from "@/lib/content-store";
import { getCurrentUserProfile } from "@/lib/auth";
import { getUserLearningSnapshot } from "@/lib/user-data";

interface LessonPageProps {
  params: Promise<{
    track: string;
    module: string;
    lesson: string;
  }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { track: trackSlug, lesson: lessonSlug } = await params;

  const [user, snapshot] = await Promise.all([
    getCurrentUserProfile(),
    getUserLearningSnapshot(),
  ]);

  let detail = getLessonDetail(lessonSlug);

  // Gracefully resolve legacy/placeholder URLs to the first lesson of that track
  if (!detail) {
    const first = getFirstLessonOfTrack(trackSlug);
    if (first) {
      detail = getLessonDetail(first.lesson);
    }
  }

  if (!detail || !detail.track || !detail.module) {
    notFound();
  }

  const trackDetail = getTrackDetail(detail.track.id, snapshot.completedLessonIds);
  const currentModule = trackDetail?.modules.find((m) => m.id === detail!.module!.id);

  return (
    <AppShell
      user={user}
      breadcrumbs={[
        { label: "ArchForge", href: "/dashboard" },
        { label: `Track ${detail.track.code}`, href: `/tracks/${detail.track.id}` },
        { label: detail.module.title },
        { label: detail.lesson.title },
      ]}
    >
      <LessonWorkspace
        track={{
          id: detail.track.id,
          slug: detail.track.id,
          title: `Track ${detail.track.code} — ${detail.track.title}`,
          levelRange: trackDetail?.levelRange || detail.lesson.level,
        }}
        module={{
          id: detail.module.id,
          title: detail.module.title,
          lessons: currentModule
            ? currentModule.lessons.map((l) => ({
                id: l.id,
                title: l.title,
                estMinutes: l.estMinutes,
                completed: l.completed,
              }))
            : [
                {
                  id: detail.lesson.id,
                  title: detail.lesson.title,
                  estMinutes: detail.lesson.estMinutes,
                  completed: snapshot.completedLessonIds.has(detail.lesson.id),
                },
              ],
        }}
        lesson={detail.lesson}
        markdownBody={detail.markdownBody}
        exercises={detail.exercises}
        prereqLessons={detail.prereqLessons}
        prevLesson={detail.prevLesson}
        nextLesson={detail.nextLesson}
        initialCompleted={snapshot.completedLessonIds.has(detail.lesson.id)}
        initialNotes={snapshot.notesByLesson.get(detail.lesson.id) || ""}
      />
    </AppShell>
  );
}
