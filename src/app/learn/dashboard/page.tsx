"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Flame, Star, BookOpen, Brain, Target, RefreshCw } from "lucide-react"
import { getAllLessons } from "@/lib/learning-path/prerequisites"
import { TOPIC_LABELS } from "@/lib/quiz-engine/config"
import { Skeleton } from "@/components/ui/skeleton"
import { TopicTrends } from "@/components/analytics/topic-trends"

interface LessonProgress {
  lessonSlug: string
  status: string
  masteryPercent: number
  lastAccessAt: string
}

interface QuizResult {
  id: string
  score: number
  total: number
  topics: string
  difficulty: number
  createdAt: string
}

interface Profile {
  totalXp: number
  streak: number
  accuracy: number
}

interface TodayData {
  xp: number
  exercises: number
}

interface ReviewStats {
  dueCount: number
  byTopic: Record<string, number>
}

interface ProgressResponse {
  lessons: LessonProgress[]
  quizResults: QuizResult[]
  profile: Profile
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function DashboardPage() {
  const [progress, setProgress] = useState<ProgressResponse | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [today, setToday] = useState<TodayData | null>(null)
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    Promise.allSettled([
      fetch("/api/progress", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/gamification/profile", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/gamification/today", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/review/stats", { cache: "no-store" }).then((r) => r.json()),
    ]).then((results) => {
      const getValue = (r: PromiseSettledResult<unknown>) =>
        r.status === "fulfilled" ? (r as { status: "fulfilled"; value: unknown }).value : null

      setProgress(getValue(results[0]) as ProgressResponse | null)
      setProfile(getValue(results[1]) as Profile | null)
      setToday(getValue(results[2]) as TodayData | null)
      setReviewStats(getValue(results[3]) as ReviewStats | null)
      setLoading(false)
    }).catch(() => {
      setError("Failed to load dashboard data")
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
        <div className="mb-8">
          <Skeleton className="h-8 w-32 mb-3" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-xl border border-border/40 bg-card p-4">
              <Skeleton className="h-4 w-16 mb-3" />
              <Skeleton className="h-8 w-12 mb-1" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  const lessons = progress?.lessons || []
  const quizzes = progress?.quizResults || []
  const completedCount = lessons.filter((l) => l.status === "completed").length
  const totalLessons = getAllLessons().length
  const avgMastery = lessons.length > 0
    ? Math.round(lessons.reduce((s, l) => s + (l.masteryPercent || 0), 0) / lessons.length)
    : 0

  const recentQuizzes = quizzes.slice(0, 5)

  // Next lesson logic
  const lessonOrder = ["l01-probability-distributions", "l02-sampling-clt", "l03-confidence-interval", "l04-hypothesis-testing-1", "l05-hypothesis-testing-2", "l06-anova", "l07-independence-test", "l08-non-parametric", "l09-linear-regression"]
  const completedSlugs = new Set(lessons.filter((l) => l.status === "completed").map((l) => l.lessonSlug))
  const sortedLessons = [...lessons].sort((a, b) => {
    const aTime = a.lastAccessAt ? new Date(a.lastAccessAt).getTime() : 0
    const bTime = b.lastAccessAt ? new Date(b.lastAccessAt).getTime() : 0
    return bTime - aTime
  })
  const mostRecentLesson = sortedLessons.find((l) => l.status !== "completed")
  let nextLessonSlug: string | null = null

  if (mostRecentLesson) {
    nextLessonSlug = mostRecentLesson.lessonSlug
  } else {
    for (const slug of lessonOrder) {
      if (!completedSlugs.has(slug)) {
        nextLessonSlug = slug
        break
      }
    }
  }

  const lessonTitle = getAllLessons().find((l) => l.slug === nextLessonSlug)?.title

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
      {error && (
        <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="mt-2 text-muted-foreground">Your learning overview at a glance.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard
          icon={<Flame className="size-5 text-orange-500" />}
          bg="bg-orange-500/10"
          label="Streak"
          value={profile?.streak || 0}
          sub={`${profile?.streak !== 1 ? "days" : "day"}`}
        />
        <StatCard
          icon={<Star className="size-5 text-yellow-500" />}
          bg="bg-yellow-500/10"
          label="XP"
          value={profile?.totalXp || 0}
          sub={`+${today?.xp || 0} today`}
        />
        <StatCard
          icon={<BookOpen className="size-5 text-primary" />}
          bg="bg-primary/10"
          label="Lessons"
          value={`${completedCount}/${totalLessons}`}
          sub={`${avgMastery}% mastery`}
        />
        <StatCard
          icon={<Brain className="size-5 text-violet-500" />}
          bg="bg-violet-500/10"
          label="Quizzes"
          value={quizzes.length}
          sub={`${profile?.accuracy || 0}% accuracy`}
        />
      </div>

      {/* Review reminder */}
       {reviewStats && reviewStats.dueCount > 0 && (
        <div className="rounded-xl border border-orange-500/30 bg-orange-500/[0.03] p-5 mb-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-orange-500/10">
                <RefreshCw className="size-5 text-orange-500" />
              </div>
              <div>
                <h2 className="font-medium">Review Due</h2>
                <p className="text-sm text-muted-foreground">
                  {reviewStats.dueCount} question{reviewStats.dueCount !== 1 ? "s" : ""} waiting for review
                </p>
              </div>
            </div>
            <Link
              href="/learn/quiz?mode=review"
              className="px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 transition-colors"
            >
              Review All
            </Link>
          </div>
          {reviewStats.byTopic && Object.keys(reviewStats.byTopic).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(reviewStats.byTopic).map(([topic, count]) => (
                <Link
                  key={topic}
                  href={`/learn/quiz?mode=review&topics=${encodeURIComponent(topic)}`}
                  className="text-xs px-3 py-1.5 rounded-lg bg-orange-500/10 text-orange-700 dark:text-orange-400 hover:bg-orange-500/20 transition-colors"
                >
                  {TOPIC_LABELS[topic] || topic}: {count}
                </Link>
              ))}
            </div>
          )}
        </div>
       )}

      {/* Two-column layout */}
      <div className="grid gap-6 md:gap-8 md:grid-cols-2">
        {/* Left column: Continue Learning + Topic Progress */}
        <div className="space-y-6">
          {nextLessonSlug && (
            <div className="rounded-xl border border-primary/20 bg-primary/[0.02] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="size-5 text-primary" />
                <h2 className="font-medium text-primary">Continue Learning</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Pick up where you left off or explore a new topic.
              </p>
              <Link
                href={`/learn/comp1016/${nextLessonSlug}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                {lessonTitle || nextLessonSlug}
              </Link>
            </div>
          )}

          {/* Topic Progress */}
          <TopicTrends limit={6} />
        </div>

        {/* Right column: Recent Quizzes */}
        <div className="rounded-xl border border-border/40 bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Recent Quizzes</h2>
          {recentQuizzes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground mb-4">No quizzes taken yet.</p>
              <Link
                href="/learn/quiz"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Start a Quiz
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentQuizzes.map((q) => {
                const score = Math.round((q.score / q.total) * 100)
                const scoreColor = score >= 80 ? "text-green-600 dark:text-green-400" : score >= 60 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"
                return (
                  <div key={q.id} className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{q.total} questions</p>
                      <p className="text-xs text-muted-foreground">{formatTimeAgo(q.createdAt)}</p>
                    </div>
                    <span className={`text-lg font-bold tabular-nums ${scoreColor}`}>
                      {score}%
                    </span>
                  </div>
                )
              })}
              {quizzes.length > 5 && (
                <Link href="/learn/quiz" className="block mt-3 text-xs font-medium text-primary hover:underline text-center">
                  View all quizzes
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  bg: string
  label: string
  value: string | number
  sub: string
}

function StatCard({ icon, bg, label, value, sub }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border/40 bg-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className={`flex items-center justify-center w-7 h-7 rounded-lg ${bg}`}>
          {icon}
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
    </div>
  )
}