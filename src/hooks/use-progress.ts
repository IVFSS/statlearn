"use client"

import { useState, useEffect, useCallback } from "react"
import { sendHeartbeat } from "@/lib/gamification/heartbeat"

interface OverallStats {
  totalXp: number
  currentStreak: number
}

export function useProgress() {
  const recordExerciseAttempt = useCallback(
    async (lessonSlug: string, exerciseId: string, attempt: number, correct: boolean, answerGiven: string, xpEarned: number) => {
      try {
        const res = await fetch("/api/progress/exercise", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ exerciseId, lessonSlug, attempt, correct, answerGiven, xpEarned }),
        })
        if (!res.ok) return null
        const data = await res.json()
        sendHeartbeat("lecture").catch(() => {})
        return data
      } catch {
        return null
      }
    },
    []
  )

  const getOverallStats = useCallback(async (): Promise<OverallStats> => {
    try {
      const res = await fetch("/api/gamification/profile")
      if (!res.ok) return { totalXp: 0, currentStreak: 0 }
      const data = await res.json()
      return { totalXp: data.totalXp ?? 0, currentStreak: data.streak ?? 0 }
    } catch {
      return { totalXp: 0, currentStreak: 0 }
    }
  }, [])

  return { recordExerciseAttempt, getOverallStats }
}
