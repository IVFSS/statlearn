import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { ACHIEVEMENTS } from "@/lib/gamification/achievements"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userId = session.user.id

  try {
    const [profile, userAchievements, exerciseStats, quizResults, visitedLessons] =
      await Promise.all([
        prisma.userProfile.findUnique({ where: { userId } }),
        prisma.userAchievement.findMany({ where: { userId } }),
        prisma.exerciseAttempt.aggregate({
          where: { userId },
          _count: { id: true },
        }),
        prisma.quizResult.findMany({
          where: { userId },
          select: { score: true, total: true },
        }),
        prisma.lessonProgress.findMany({
          where: { userId },
          select: { lessonSlug: true },
        }),
      ])

    const unlockedMap = new Set(userAchievements.map((a) => a.achievementId))

    const achievements = ACHIEVEMENTS.map((a) => {
      let progress = 0
      let target = a.threshold

      if (a.id === "first-lesson") {
        const completed = userAchievements.some((ua) => ua.achievementId === "first-lesson")
        progress = completed ? 1 : 0
        target = 1
      } else if (a.id === "streak-7") {
        progress = profile?.currentStreak ?? 0
        target = 7
      } else if (a.id === "streak-30") {
        progress = profile?.currentStreak ?? 0
        target = 30
      } else if (a.id === "quiz-perfect") {
        const hasPerfect = quizResults.some((q) => q.score === q.total)
        progress = hasPerfect ? 1 : 0
        target = 1
      } else if (a.id === "correct-100") {
        progress = exerciseStats._count.id
        target = 100
      } else if (a.id === "visit-all") {
        progress = new Set(visitedLessons.map((v) => v.lessonSlug)).size
        target = 9
      }

      return {
        ...a,
        unlocked: unlockedMap.has(a.id),
        unlockedAt: userAchievements.find((ua) => ua.achievementId === a.id)?.unlockedAt ?? null,
        progress: Math.min(progress, target),
        target,
      }
    })

    return NextResponse.json({
      streak: profile?.currentStreak ?? 0,
      longestStreak: profile?.longestStreak ?? 0,
      totalXp: profile?.totalXp ?? 0,
      achievements,
    })
  } catch (error) {
    console.error("Profile API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
