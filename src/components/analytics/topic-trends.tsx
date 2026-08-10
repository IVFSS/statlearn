"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Minus, ArrowRight, CheckCircle, Clock, AlertCircle } from "lucide-react"
import Link from "next/link"
import { TOPICS } from "@/lib/quiz-engine/config"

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

interface Props {
  limit?: number
}

const masteryConfig = {
  mastered: {
    label: "Mastered",
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: CheckCircle,
  },
  learning: {
    label: "Learning",
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/30",
    icon: Clock,
  },
  "needs-practice": {
    label: "Needs Practice",
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
    icon: AlertCircle,
  },
}

export function TopicTrends({ limit = 6 }: Props) {
  const [trends, setTrends] = useState<TopicTrend[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/analytics/topic-trends", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          console.error("Topic trends API error:", data.error)
        }
        setTrends(data.trends || [])
        setLoading(false)
      })
      .catch((err) => {
        console.error("Topic trends fetch error:", err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="rounded-xl border border-border/40 bg-card p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-5 w-32 bg-muted rounded" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-14 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (trends.length === 0) {
    return (
      <div className="rounded-xl border border-border/40 bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <h2 className="text-sm font-semibold">Topic Progress</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          No quiz data yet. Take a quiz to see your topic progress.
        </p>
        <Link
          href="/learn/quiz"
          className="inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Start a Quiz
        </Link>
      </div>
    )
  }

  const displayTrends = trends.slice(0, limit)

  return (
    <div className="rounded-xl border border-border/40 bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <h2 className="text-sm font-semibold">Topic Progress</h2>
        </div>
        <Link href="/learn/quiz" className="text-xs text-primary hover:underline flex items-center gap-1">
          Practice <ArrowRight className="size-3" />
        </Link>
      </div>
      <div className="space-y-3">
        {displayTrends.map((trend) => {
          const topicInfo = TOPICS.find((t) => t.id === trend.topic)
          const TrendIcon = trend.trend === "improving" ? TrendingUp : trend.trend === "declining" ? TrendingDown : Minus
          const trendColor = trend.trend === "improving" ? "text-green-500" : trend.trend === "declining" ? "text-red-500" : "text-muted-foreground"
          const config = masteryConfig[trend.masteryLevel]
          const MasteryIcon = config.icon

          return (
            <div key={trend.topic} className={`rounded-lg border p-3 ${config.borderColor} ${config.bgColor}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{topicInfo?.label || trend.topic}</p>
                  <TrendIcon className={`size-3 ${trendColor}`} />
                </div>
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${config.color}`}>
                  <MasteryIcon className="size-3" />
                  {config.label}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span className="font-medium text-foreground">{trend.currentAccuracy}%</span>
                  <span>accuracy</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-medium text-foreground">{trend.practiceCount}</span>
                  <span>questions</span>
                </div>
                {trend.reviewPassRate > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-foreground">{trend.reviewPassRate}%</span>
                    <span>review pass</span>
                  </div>
                )}
              </div>

              <div className="mt-2 h-1.5 bg-muted/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    trend.masteryLevel === "mastered" ? "bg-green-500" :
                    trend.masteryLevel === "learning" ? "bg-yellow-500" : "bg-red-500"
                  }`}
                  style={{ width: `${trend.currentAccuracy}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}