import { loadLessonContent, loadCourseIndex, getNextLesson, getPrevLesson } from "@/lib/domain/content/loader"
import { loadExercisesForLesson } from "@/lib/domain/content/exercise-loader"
import { LessonRenderer } from "@/components/content/lesson-renderer"
import { LessonProgressTracker } from "@/components/content/lesson-progress-tracker"
import { ChatWidget } from "@/components/content/chat-widget-lazy"
import { HeartbeatTrigger } from "@/components/gamification/heartbeat-trigger"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { notFound } from "next/navigation"

interface Props {
  params: Promise<{ courseId: string; lessonSlug: string }>
}

async function saveLessonProgress(userId: string, lessonSlug: string) {
  try {
    await prisma.lessonProgress.upsert({
      where: { userId_lessonSlug: { userId, lessonSlug } },
      update: {
        status: "in_progress",
        lastAccessAt: new Date(),
      },
      create: {
        userId,
        lessonSlug,
        status: "in_progress",
        masteryPercent: 0,
        timeSpentMs: 0,
      },
    })
  } catch (err) {
    console.error("Failed to save lesson progress:", err)
  }
}

export default async function LessonPage({ params }: Props) {
  const { courseId, lessonSlug } = await params

  if (courseId !== "comp1016") {
    notFound()
  }

  let lesson
  try {
    lesson = loadLessonContent(lessonSlug, courseId)
  } catch {
    notFound()
  }

  const exercises = loadExercisesForLesson(lessonSlug)

  let course
  try {
    course = loadCourseIndex(courseId)
  } catch {
    notFound()
  }

  // Save lesson progress server-side
  const session = await auth()
  if (session?.user?.id) {
    await saveLessonProgress(session.user.id, lessonSlug)
  }

  const nextSlug = getNextLesson(course, lessonSlug)
  const prevSlug = getPrevLesson(course, lessonSlug)

  return (
    <>
      <HeartbeatTrigger activityType="lecture" lessonSlug={lessonSlug} />
      <LessonProgressTracker lessonSlug={lessonSlug} sectionCount={lesson.sections.length} />
      <LessonRenderer
        lesson={lesson}
        exercises={exercises}
        courseId={courseId}
        lessonSlug={lessonSlug}
        nextSlug={nextSlug}
        prevSlug={prevSlug}
      />
      <ChatWidget lessonContext={lesson.title} lessonSlug={lessonSlug} />
    </>
  )
}