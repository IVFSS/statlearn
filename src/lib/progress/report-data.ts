import { prisma } from "@/lib/db/prisma"
import { ACHIEVEMENTS } from "@/lib/gamification/achievements"
import { loadCourseIndex } from "@/lib/domain/content/loader"

export interface ReportData {
  student: { name: string; email: string; joinDate: string }
  overall: {
    totalXp: number; currentStreak: number; longestStreak: number
    completedLessons: number; totalLessons: number; totalExercises: number
    overallAccuracy: number; totalTimeSpentMs: number
  }
  lessons: { slug: string; status: string; masteryPercent: number; timeSpentMs: number }[]
  topicAccuracy: { topic: string; correct: number; total: number; accuracy: number }[]
  achievements: { id: string; name: string; description: string; icon: string; unlocked: boolean; unlockedAt: Date | null }[]
  recentActivity: { exerciseId: string; lessonSlug: string; correct: boolean; xpEarned: number; createdAt: string }[]
  user: { name: string | null; email: string | null; createdAt: Date | null }
  profile: { totalXp: number; currentStreak: number; longestStreak: number } | null
}

export async function getReportData(userId: string): Promise<ReportData> {
  const [user, lessons, exercises, quizResults, profile, userAchievements, totalExercises, totalCorrect] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, createdAt: true } }),
      prisma.lessonProgress.findMany({ where: { userId } }),
      prisma.exerciseAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10 }),
      prisma.quizResult.findMany({ where: { userId } }),
      prisma.userProfile.findUnique({ where: { userId } }),
      prisma.userAchievement.findMany({ where: { userId } }),
      prisma.exerciseAttempt.aggregate({ where: { userId }, _count: { id: true } }).then((r) => r._count.id),
      prisma.exerciseAttempt.count({ where: { userId, correct: true } }),
    ])

  const course = loadCourseIndex("comp1016")
  const allLessonSlugs = course.units.flatMap((u) => u.lessons.map((l) => l.slug))
  const totalLessons = allLessonSlugs.length
  const completedLessons = lessons.filter((lp) => lp.status === "completed").length
  const overallAccuracy = totalExercises > 0 ? Math.round((totalCorrect / totalExercises) * 100) : 0
  const totalTimeSpentMs = lessons.reduce((sum, l) => sum + l.timeSpentMs, 0)

  const topicAccuracy = computeTopicAccuracy(quizResults)

  const unlockedAchievements = ACHIEVEMENTS.map((a) => {
    const ua = userAchievements.find((u) => u.achievementId === a.id)
    return { id: a.id, name: a.name, description: a.description, icon: a.icon, unlocked: !!ua, unlockedAt: ua?.unlockedAt ?? null }
  })

  const lessonDetails = allLessonSlugs.map((slug) => {
    const lp = lessons.find((l) => l.lessonSlug === slug)
    return { slug, status: lp?.status ?? "not_started", masteryPercent: lp?.masteryPercent ?? 0, timeSpentMs: lp?.timeSpentMs ?? 0 }
  })

  return {
    student: { name: user?.name ?? "Unknown", email: user?.email ?? "Unknown", joinDate: user?.createdAt?.toISOString() ?? new Date().toISOString() },
    overall: { totalXp: profile?.totalXp ?? 0, currentStreak: profile?.currentStreak ?? 0, longestStreak: profile?.longestStreak ?? 0, completedLessons, totalLessons, totalExercises, overallAccuracy, totalTimeSpentMs },
    lessons: lessonDetails,
    topicAccuracy,
    achievements: unlockedAchievements,
    recentActivity: exercises.map((e) => ({ exerciseId: e.exerciseId, lessonSlug: e.lessonSlug, correct: e.correct, xpEarned: e.xpEarned, createdAt: e.createdAt.toISOString() })),
    user: { name: user?.name ?? null, email: user?.email ?? null, createdAt: user?.createdAt ?? null },
    profile: profile ? { totalXp: profile.totalXp, currentStreak: profile.currentStreak, longestStreak: profile.longestStreak } : null,
  }
}

export function computeTopicAccuracy(
  quizResults: { results: string }[]
): { topic: string; correct: number; total: number; accuracy: number }[] {
  return Object.entries(computeTopicStats(quizResults)).map(([topic, stats]) => ({
    topic,
    correct: stats.correct,
    total: stats.total,
    accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
  }))
}

export function computeTopicStats(
  quizResults: { results: string }[]
): Record<string, { correct: number; total: number }> {
  const topicStats: Record<string, { correct: number; total: number }> = {}
  for (const qr of quizResults) {
    let results: { topic?: string; correct?: boolean }[] = []
    try { results = JSON.parse(qr.results || "[]") } catch { /* skip */ }
    for (const r of results) {
      if (!r.topic) continue
      if (!topicStats[r.topic]) topicStats[r.topic] = { correct: 0, total: 0 }
      topicStats[r.topic].total++
      if (r.correct) topicStats[r.topic].correct++
    }
  }
  return topicStats
}

export async function addXp(userId: string, xp: number): Promise<void> {
  await prisma.userProfile.upsert({
    where: { userId },
    update: { totalXp: { increment: xp }, lastActiveAt: new Date() },
    create: { userId, totalXp: xp, lastActiveAt: new Date() },
  })
}
