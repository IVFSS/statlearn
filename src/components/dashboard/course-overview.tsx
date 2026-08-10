"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import type { Course } from "@/types/course"
import { ArrowRight, Clock } from "lucide-react"
import { FadeIn } from "@/components/shared/fade-in"

interface Props {
  course: Course
}

export function CourseOverview({ course }: Props) {
  const [progress, setProgress] = useState<Record<string, { status: string; masteryPercent: number }>>({})

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (!data) return
        const pMap: Record<string, { status: string; masteryPercent: number }> = {}
        for (const l of data.lessons ?? []) {
          pMap[l.lessonSlug] = { status: l.status, masteryPercent: l.masteryPercent }
        }
        setProgress(pMap)
      })
      .catch(() => {})
  }, [])

  const totalLessons = course.units.reduce((sum, u) => sum + u.lessons.length, 0)
  const completedCount = Object.values(progress).filter((p) => p.status === "completed").length
  const overallPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <FadeIn>
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4">COMP1016</p>
      </FadeIn>
      <FadeIn delay={100}>
        <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold tracking-tight">
          {course.title}
        </h1>
      </FadeIn>
      <FadeIn delay={200}>
        <p className="mt-4 text-lg text-muted-foreground max-w-lg">{course.description}</p>
      </FadeIn>
      <FadeIn delay={300}>
        <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground uppercase tracking-widest">
          <span>{totalLessons} lessons</span>
          <span>·</span>
          <span>{course.units.length} units</span>
          <span>·</span>
          <span>{course.estimatedHours}h estimated</span>
        </div>
      </FadeIn>

      {completedCount > 0 && (
        <FadeIn delay={350}>
          <div className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Overall Progress</span>
              <span className="text-xs font-medium text-foreground">{completedCount}/{totalLessons} · {overallPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-border/50">
              <div className="h-full bg-foreground transition-all duration-500" style={{ width: `${overallPercent}%` }} />
            </div>
          </div>
        </FadeIn>
      )}

      <div className="mt-16 space-y-16">
        {course.units.map((unit, unitIdx) => {
          const unitLessons = unit.lessons
          const unitCompleted = unitLessons.filter((l) => progress[l.slug]?.status === "completed").length

          return (
            <FadeIn key={unit.id} delay={400 + unitIdx * 100}>
              <div>
                <div className="mb-2">
                  <span className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">
                    Unit {String(unitIdx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-bold mt-1">
                    {unit.title}
                  </h2>
                  {unit.description && (
                    <p className="text-sm text-muted-foreground mt-1 max-w-md">{unit.description}</p>
                  )}
                </div>

                {unitCompleted > 0 && (
                  <div className="flex items-center gap-2 mt-3 mb-4">
                    <div className="w-32 h-1 bg-border/50">
                      <div className="h-full bg-foreground/60 transition-all duration-500" style={{ width: `${Math.round((unitCompleted / unitLessons.length) * 100)}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{unitCompleted}/{unitLessons.length}</span>
                  </div>
                )}

                <div className="space-y-0 mt-4">
                  {unitLessons.map((lesson) => {
                    const lessonProgress = progress[lesson.slug]
                    const isCompleted = lessonProgress?.status === "completed"
                    const mastery = lessonProgress?.masteryPercent ?? 0

                    return (
                      <Link
                        key={lesson.slug}
                        href={`/learn/${course.id}/${lesson.slug}`}
                        className="group flex items-center justify-between py-4 border-b border-border/50 hover:pl-2 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          {isCompleted ? (
                            <span className="size-2 rounded-full bg-green-600 dark:bg-green-400 shrink-0" />
                          ) : (
                            <span className="text-xs font-mono text-muted-foreground w-2 text-center">{lesson.lectureNumber}</span>
                          )}
                          <div>
                            <span className="text-sm group-hover:text-foreground transition-colors">{lesson.title}</span>
                            {mastery > 0 && !isCompleted && (
                              <div className="flex items-center gap-2 mt-1">
                                <div className="w-16 h-0.5 bg-border/50">
                                  <div className="h-full bg-foreground/40" style={{ width: `${mastery}%` }} />
                                </div>
                                <span className="text-[9px] text-muted-foreground">{mastery}%</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Clock className="size-3" />
                            {lesson.estimatedMinutes}m
                          </span>
                          <ArrowRight className="size-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </FadeIn>
          )
        })}
      </div>
    </div>
  )
}
