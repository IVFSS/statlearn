"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"

interface Props {
  lessonSlug: string
  sectionCount: number
}

export function LessonProgressTracker({ lessonSlug, sectionCount }: Props) {
  const hasTriggered = useRef(false)
  const router = useRouter()

  useEffect(() => {
    if (!sectionCount || hasTriggered.current) return

    const handleScroll = throttle(() => {
      const scrollY = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const scrollPercent = docHeight > 0 ? (scrollY / docHeight) * 100 : 0

      if (scrollPercent > 75 && !hasTriggered.current) {
        hasTriggered.current = true
        // Mark lesson as completed
        fetch(`/api/progress/lesson`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonSlug,
            status: "completed",
            masteryPercent: 100,
          }),
        }).catch((err) => console.warn("Failed to save completion:", err))
        // Refresh the dashboard data
        router.refresh()
      }
    }, 1000)

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lessonSlug, sectionCount, router])

  return null
}

function throttle<T extends (...args: unknown[]) => void>(fn: T, delay: number) {
  let last = 0
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - last >= delay) {
      last = now
      fn(...args)
    }
  }
}
