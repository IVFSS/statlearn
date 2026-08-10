import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"

interface TopicTrend {
  topic: string
  history: {
    date: string
    accuracy: number
    total: number
    correct: number
  }[]
  currentAccuracy: number
  previousAccuracy: number
  trend: "improving" | "declining" | "stable"
  practiceCount: number
  reviewPassRate: number
  masteryLevel: "mastered" | "learning" | "needs-practice"
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id

    const [quizResults, reviewItems] = await Promise.all([
      prisma.quizResult.findMany({
        where: { userId },
        orderBy: { createdAt: "asc" },
      }),
      prisma.reviewItem.findMany({
        where: { userId },
      }),
    ])

    const topicMap: Record<string, { date: string; correct: number; total: number }[]> = {}
    const topicPracticeCount: Record<string, number> = {}
    const topicCorrectCount: Record<string, number> = {}

    for (const quiz of quizResults) {
      try {
        const results = JSON.parse(quiz.results || "[]")
        const date = quiz.createdAt.toISOString().split("T")[0]

        for (const r of results) {
          if (r.topic) {
            if (!topicMap[r.topic]) topicMap[r.topic] = []
            
            const existing = topicMap[r.topic].find((h) => h.date === date)
            if (existing) {
              existing.total++
              if (r.correct) existing.correct++
            } else {
              topicMap[r.topic].push({
                date,
                correct: r.correct ? 1 : 0,
                total: 1,
              })
            }

            topicPracticeCount[r.topic] = (topicPracticeCount[r.topic] || 0) + 1
            if (r.correct) {
              topicCorrectCount[r.topic] = (topicCorrectCount[r.topic] || 0) + 1
            }
          }
        }
      } catch {
        // Skip invalid results
      }
    }

    // Calculate review pass rate per topic
    const topicReviewStats: Record<string, { total: number; passed: number }> = {}
    for (const item of reviewItems) {
      if (!topicReviewStats[item.topic]) {
        topicReviewStats[item.topic] = { total: 0, passed: 0 }
      }
      topicReviewStats[item.topic].total++
      if (item.reviewCount > 0 && item.status === "mastered") {
        topicReviewStats[item.topic].passed++
      }
    }

    const trends: TopicTrend[] = Object.entries(topicMap).map(([topic, history]) => {
      const processedHistory = history.map((h) => ({
        ...h,
        accuracy: h.total > 0 ? Math.round((h.correct / h.total) * 100) : 0,
      }))

      const currentAccuracy = processedHistory.length > 0
        ? processedHistory[processedHistory.length - 1].accuracy
        : 0

      const previousAccuracy = processedHistory.length > 1
        ? processedHistory[processedHistory.length - 2].accuracy
        : currentAccuracy

      let trend: "improving" | "declining" | "stable" = "stable"
      if (currentAccuracy > previousAccuracy + 5) trend = "improving"
      else if (currentAccuracy < previousAccuracy - 5) trend = "declining"

      const practiceCount = topicPracticeCount[topic] || 0
      const reviewStats = topicReviewStats[topic] || { total: 0, passed: 0 }
      const reviewPassRate = reviewStats.total > 0
        ? Math.round((reviewStats.passed / reviewStats.total) * 100)
        : 0

      // Calculate mastery level
      let masteryLevel: "mastered" | "learning" | "needs-practice" = "needs-practice"
      
      const accuracyScore = currentAccuracy >= 80 ? 1 : currentAccuracy >= 60 ? 0.5 : 0
      const practiceScore = practiceCount >= 5 ? 1 : practiceCount >= 3 ? 0.5 : 0
      const reviewScore = reviewPassRate >= 80 ? 1 : reviewPassRate >= 60 ? 0.5 : 0
      
      const combinedScore = accuracyScore * 0.4 + practiceScore * 0.3 + reviewScore * 0.3
      
      if (combinedScore >= 0.7) masteryLevel = "mastered"
      else if (combinedScore >= 0.4) masteryLevel = "learning"

      return {
        topic,
        history: processedHistory,
        currentAccuracy,
        previousAccuracy,
        trend,
        practiceCount,
        reviewPassRate,
        masteryLevel,
      }
    })

    trends.sort((a, b) => {
      const order = { "needs-practice": 0, "learning": 1, "mastered": 2 }
      return order[a.masteryLevel] - order[b.masteryLevel]
    })

    return NextResponse.json({ trends })
  } catch (error) {
    console.error("Topic trends error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}