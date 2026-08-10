"use client"

import { useState, useEffect } from "react"
import { Flame, Star } from "lucide-react"

interface StreakData {
  streak: number
  totalXp: number
}

export function StreakBar() {
  const [data, setData] = useState<StreakData | null>(null)

  useEffect(() => {
    fetch("/api/gamification/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.streak !== undefined) {
          setData({ streak: d.streak, totalXp: d.totalXp })
        }
      })
      .catch(() => {})
  }, [])

  if (!data) return null

  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="flex items-center gap-1" title={`${data.streak}-day streak`}>
        <Flame className="size-3.5 text-orange-500" /> {data.streak}
      </span>
      <span className="flex items-center gap-1" title={`${data.totalXp} total XP`}>
        <Star className="size-3.5 text-yellow-500" /> {data.totalXp}
      </span>
    </div>
  )
}
