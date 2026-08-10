"use client"

import type { ExerciseDefinition, ExerciseResult } from "@/types/exercise"
import { ExerciseContainer } from "@/components/exercises/exercise-container"
import { sendHeartbeat } from "@/lib/gamification/heartbeat"

interface Props {
  exerciseId: string
  prompt: string
  exercises: ExerciseDefinition[]
  lessonSlug: string
}

export function ExerciseSection({ exerciseId, prompt, exercises, lessonSlug }: Props) {
  const exercise = exercises.find((e) => e.id === exerciseId)

  if (!exercise) {
    return (
      <div className="my-6 rounded-xl border bg-card/50 p-5 text-center text-sm text-muted-foreground">
        [Exercise: {exerciseId}] — {prompt}
      </div>
    )
  }

  const handleResult = async (result: ExerciseResult) => {
    await sendHeartbeat("quiz")
    await fetch("/api/progress/exercise", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId: result.exerciseId,
        result: result.correct ? "correct" : "wrong",
        lessonSlug,
      }),
    })
  }

  return (
    <div className="my-6">
      <ExerciseContainer
        exercise={exercise}
        attemptNumber={1}
        onResult={handleResult}
      />
    </div>
  )
}