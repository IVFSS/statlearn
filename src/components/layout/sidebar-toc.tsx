"use client"

import { cn } from "@/lib/utils"
import Link from "next/link"
import type { CourseUnit } from "@/types/course"

interface Props {
  courseId: string
  units: CourseUnit[]
  currentSlug?: string
  completedSlugs?: string[]
  className?: string
}

export function SidebarTOC({ courseId, units, currentSlug, completedSlugs = [], className }: Props) {
  return (
    <nav className={cn("flex flex-col gap-0.5 p-3", className)} aria-label="Course outline">
      <Link
        href={`/learn/${courseId}`}
        className="mb-2 text-xs font-semibold text-foreground hover:text-primary transition-colors"
      >
        Overview
      </Link>
      {units.map((unit) => (
        <div key={unit.id} className="mb-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-1">
            {unit.title}
          </p>
          <div className="space-y-0">
            {unit.lessons.map((lesson) => {
              const isCurrent = lesson.slug === currentSlug
              const isCompleted = completedSlugs.includes(lesson.slug)
              return (
                <Link
                  key={lesson.slug}
                  href={`/learn/${courseId}/${lesson.slug}`}
                  className={cn(
                    "group flex items-center gap-2 px-2 py-1 text-xs transition-colors",
                    isCurrent
                      ? "text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <StatusIcon completed={isCompleted} current={isCurrent} />
                  <span className="truncate">{lesson.title}</span>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}

function StatusIcon({ completed, current }: { completed: boolean; current: boolean }) {
  if (completed) {
    return (
      <svg className="size-3 shrink-0 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M5 13l4 4L19 7" />
      </svg>
    )
  }
  if (current) {
    return <span className="size-1.5 shrink-0 rounded-full bg-primary" />
  }
  return <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/30" />
}
