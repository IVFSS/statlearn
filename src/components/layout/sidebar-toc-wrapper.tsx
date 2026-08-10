"use client"

import { useState, useEffect } from "react"
import { SidebarTOC } from "./sidebar-toc"
import type { CourseUnit } from "@/types/course"

interface Props {
  courseId: string
  units: CourseUnit[]
  currentSlug?: string
}

export function SidebarTOCWrapper({ courseId, units, currentSlug }: Props) {
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([])

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (!data) return
        const completed = (data.lessons ?? [])
          .filter((l: { status: string }) => l.status === "completed")
          .map((l: { lessonSlug: string }) => l.lessonSlug)
        setCompletedSlugs(completed)
      })
      .catch(() => {})
  }, [])

  return (
    <SidebarTOC
      courseId={courseId}
      units={units}
      currentSlug={currentSlug}
      completedSlugs={completedSlugs}
    />
  )
}
