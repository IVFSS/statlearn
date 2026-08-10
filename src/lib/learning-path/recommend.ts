import { getAllLessons, getLessonStatus, type LessonNode, type LessonStatus } from "./prerequisites"

export interface TopicPerformance {
  topic: string
  correct: number
  total: number
  accuracy: number
}

export interface Recommendation {
  lesson: LessonNode
  reason: string
  priority: number
  status: LessonStatus
}

export function analyzeTopicPerformance(
  quizResults: { topics: string; score: number; total: number; results: string }[]
): TopicPerformance[] {
  const topicMap: Record<string, { correct: number; total: number }> = {}

  for (const result of quizResults) {
    let parsed: { topic?: string; correct?: boolean }[]
    try {
      parsed = JSON.parse(result.results)
    } catch {
      continue
    }

    for (const q of parsed) {
      if (!q.topic) continue
      if (!topicMap[q.topic]) topicMap[q.topic] = { correct: 0, total: 0 }
      topicMap[q.topic].total++
      if (q.correct) topicMap[q.topic].correct++
    }
  }

  return Object.entries(topicMap).map(([topic, stats]) => ({
    topic,
    correct: stats.correct,
    total: stats.total,
    accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
  }))
}

export function generateRecommendations(
  progressMap: Record<string, { status: string; masteryPercent: number }>,
  topicPerformance: TopicPerformance[]
): Recommendation[] {
  const lessons = getAllLessons()
  const recommendations: Recommendation[] = []

  const weakTopics = new Set(
    topicPerformance.filter((t) => t.accuracy < 60 && t.total >= 3).map((t) => t.topic)
  )

  for (const lesson of lessons) {
    const status = getLessonStatus(lesson.slug, progressMap)
    const mastery = progressMap[lesson.slug]?.masteryPercent ?? 0

    if (status === "completed" && mastery >= 80) continue

    if (status === "locked") continue

    let reason = ""
    let priority = 0

    if (status === "available") {
      reason = "Ready to start — all prerequisites complete"
      priority = 50
    }

    if (status === "in_progress") {
      reason = mastery > 0 ? `Continue learning (${mastery}% mastery)` : "Already started"
      priority = 70
    }

    if (status === "completed" && mastery < 80) {
      reason = `Review needed (${mastery}% mastery, aim for 80%)`
      priority = 60
    }

    const hasWeakTopic = lesson.topicTags.some((t) => weakTopics.has(t))
    if (hasWeakTopic) {
      priority += 20
      reason += " — covers a weak topic"
    }

recommendations.push({ lesson, reason, priority, status })
  }

  recommendations.sort((a, b) => b.priority - a.priority)
  return recommendations.slice(0, 20)
}

export function getNextLesson(
  progressMap: Record<string, { status: string }>
): LessonNode | null {
  const lessons = getAllLessons()

  for (const lesson of lessons) {
    const status = getLessonStatus(lesson.slug, progressMap)
    if (status === "in_progress" || status === "available") {
      return lesson
    }
  }

  return null
}

export function getCourseProgress(
  progressMap: Record<string, { status: string; masteryPercent: number }>
): {
  totalLessons: number
  completedLessons: number
  averageMastery: number
  percentComplete: number
  currentUnit: string | null
  nextLesson: LessonNode | null
} {
  const lessons = getAllLessons()
  const totalLessons = lessons.length
  const completed = lessons.filter((l) => progressMap[l.slug]?.status === "completed").length
  const totalMastery = lessons.reduce((sum, l) => sum + (progressMap[l.slug]?.masteryPercent ?? 0), 0)
  const avgMastery = totalLessons > 0 ? Math.round(totalMastery / totalLessons) : 0

  const nextLesson = getNextLesson(progressMap)
  const currentUnit = nextLesson?.unitTitle ?? null

  return {
    totalLessons: lessons.length,
    completedLessons: completed,
    averageMastery: avgMastery,
    percentComplete: Math.round((completed / lessons.length) * 100),
    currentUnit,
    nextLesson,
  }
}
