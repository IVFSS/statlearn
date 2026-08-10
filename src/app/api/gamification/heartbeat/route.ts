import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { ACHIEVEMENTS } from "@/lib/gamification/achievements"

const VALID_ACTIVITY_TYPES = ["lecture", "quiz", "review", "ai-chat"] as const
type ValidActivityType = (typeof VALID_ACTIVITY_TYPES)[number]

function isToday(date: Date): boolean {
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

function isYesterday(date: Date): boolean {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  )
}

function xpForActivity(type: ValidActivityType): number {
  switch (type) {
    case "lecture": return 10
    case "quiz": return 5
    case "review": return 3
    case "ai-chat": return 2
  }
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const { activityType } = await request.json()

    if (!VALID_ACTIVITY_TYPES.includes(activityType)) {
      return NextResponse.json({ error: "Invalid activityType" }, { status: 400 })
    }

    const xpIncrement = xpForActivity(activityType)
    const now = new Date()

    const result = await prisma.$transaction(async (tx) => {
      const profile = await tx.userProfile.findUnique({ where: { userId } })

      let currentStreak = profile?.currentStreak ?? 0
      let longestStreak = profile?.longestStreak ?? 0
      const lastActiveAt = profile?.lastActiveAt

      if (!lastActiveAt || !isToday(lastActiveAt)) {
        if (lastActiveAt && isYesterday(lastActiveAt)) {
          currentStreak += 1
        } else {
          currentStreak = 1
        }
        if (currentStreak > longestStreak) {
          longestStreak = currentStreak
        }
      }

      const totalXp = (profile?.totalXp ?? 0) + xpIncrement

      await tx.userProfile.upsert({
        where: { userId },
        update: {
          totalXp,
          currentStreak,
          longestStreak,
          lastActiveAt: now,
        },
        create: {
          userId,
          totalXp,
          currentStreak,
          longestStreak,
          lastActiveAt: now,
        },
      })

      return { totalXp, currentStreak, longestStreak }
    })

    const existingAchievements = await prisma.userAchievement.findMany({
      where: { userId },
    })
    const unlockedIds = new Set(existingAchievements.map((a) => a.achievementId))

    const newAchievements: string[] = []

    for (const achievement of ACHIEVEMENTS) {
      if (unlockedIds.has(achievement.id)) continue

      let unlocked = false

      if (achievement.id === "first-lesson") {
        const completed = await prisma.lessonProgress.count({
          where: { userId, status: "completed" },
        })
        unlocked = completed >= 1
      } else if (achievement.id === "streak-7") {
        unlocked = result.currentStreak >= 7 || result.longestStreak >= 7
      } else if (achievement.id === "streak-30") {
        unlocked = result.currentStreak >= 30 || result.longestStreak >= 30
      } else if (achievement.id === "quiz-perfect") {
        const quizzes = await prisma.quizResult.findMany({ where: { userId } })
        unlocked = quizzes.some((q) => q.score === q.total)
      } else if (achievement.id === "correct-100") {
        const correctCount = await prisma.exerciseAttempt.count({
          where: { userId, correct: true },
        })
        unlocked = correctCount >= 100
      } else if (achievement.id === "visit-all") {
        const visited = await prisma.lessonProgress.findMany({
          where: { userId },
          select: { lessonSlug: true },
        })
        const uniqueSlugs = new Set(visited.map((v) => v.lessonSlug))
        unlocked = uniqueSlugs.size >= 9
      }

      if (unlocked) {
        await prisma.userAchievement.create({
          data: { userId, achievementId: achievement.id },
        })
        newAchievements.push(achievement.id)
      }
    }

    return NextResponse.json({
      streak: result.currentStreak,
      totalXp: result.totalXp,
      newAchievements,
    })
  } catch (error) {
    console.error("Heartbeat API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
