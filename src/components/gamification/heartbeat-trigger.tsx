"use client"

import { useEffect } from "react"
import { sendHeartbeat } from "@/lib/gamification/heartbeat"

interface Props {
  activityType: "lecture" | "quiz"
  lessonSlug?: string
}

export function HeartbeatTrigger({ activityType, lessonSlug }: Props) {
  useEffect(() => {
    sendHeartbeat(activityType)

    // Save lesson progress when viewing a lesson
    if (activityType === "lecture" && lessonSlug) {
      fetch("/api/progress/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug,
          status: "in_progress",
        }),
      }).catch(() => {})
    }
  }, [activityType, lessonSlug])

  return null
}