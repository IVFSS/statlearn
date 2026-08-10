import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { loadCourseIndex } from "@/lib/domain/content/loader"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id

    const [lessons, exercises, quizResults, profile] = await Promise.all([
      prisma.lessonProgress.findMany({ where: { userId }, orderBy: { lastAccessAt: "desc" } }),
      prisma.exerciseAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
      prisma.quizResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.userProfile.findUnique({ where: { userId } }),
    ])

    const totalCorrect = exercises.filter((ex) => ex.correct).length
    const totalXp = profile?.totalXp ?? 0

    const course = loadCourseIndex("comp1016")
    const totalLessons = course.units.flatMap((u) => u.lessons).length

    return NextResponse.json({
      lessons,
      exercises,
      quizResults,
      profile: {
        totalXp,
        currentStreak: profile?.currentStreak ?? 0,
        longestStreak: profile?.longestStreak ?? 0,
        totalExercises: exercises.length,
        correctExercises: totalCorrect,
        accuracy: exercises.length > 0 ? Math.round((totalCorrect / exercises.length) * 100) : 0,
        completedLessons: lessons.filter((lp) => lp.status === "completed").length,
        totalLessons,
      },
    }, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    })
  } catch (error) {
    console.error("Progress API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
