import type { ExerciseDefinition } from "@/types/exercise"

export function loadExercisesForLesson(lessonSlug: string): ExerciseDefinition[] {
  try {
    const fs = require("node:fs") as typeof import("node:fs")
    const path = require("node:path") as typeof import("node:path")
    const EXERCISES_ROOT = path.join(process.cwd(), "content", "exercises")
    const filePath = path.join(EXERCISES_ROOT, `${lessonSlug}.json`)
    if (!fs.existsSync(filePath)) {
      return []
    }
    const raw = fs.readFileSync(filePath, "utf-8")
    return JSON.parse(raw) as ExerciseDefinition[]
  } catch {
    return []
  }
}

export function loadExerciseById(exerciseId: string, lessonSlug: string): ExerciseDefinition | null {
  const exercises = loadExercisesForLesson(lessonSlug)
  return exercises.find((e) => e.id === exerciseId) ?? null
}