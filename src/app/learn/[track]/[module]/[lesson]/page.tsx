import React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { LessonWorkspace } from "@/components/learn/LessonWorkspace";
import {
  getLessonDetail,
  getTrackDetail,
  getFirstLessonOfTrack,
} from "@/lib/content-store";
import { getCurrentUserProfile, getSession } from "@/lib/auth";
import { getUserLessonProgress } from "@/lib/user-data";

interface LessonPageProps {
  params: Promise<{
    track: string;
    module: string;
    lesson: string;
  }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { track: trackSlug, lesson: lessonSlug } = await params;

  const session = await getSession();
  const [user, progress] = session
    ? await Promise.all([
        getCurrentUserProfile(),
        getUserLessonProgress(session.profileId),
      ])
    : [null, await getUserLessonProgress(null)];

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

  const trackDetail = getTrackDetail(detail.track.id, progress.completedLessonIds);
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
                  completed: progress.completedLessonIds.has(detail.lesson.id),
                },
              ],
        }}
        lesson={detail.lesson}
        markdownBody={detail.markdownBody}
        exercises={detail.exercises}
        prereqLessons={detail.prereqLessons}
        prevLesson={detail.prevLesson}
        nextLesson={detail.nextLesson}
        initialCompleted={progress.completedLessonIds.has(detail.lesson.id)}
        initialNotes={progress.notesByLesson.get(detail.lesson.id) || ""}
      />
    </AppShell>
  );
}
