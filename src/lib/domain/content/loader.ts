import fs from "node:fs"
import path from "node:path"
import type { LessonContent } from "@/types/content"
import type { Course } from "@/types/course"

const CONTENT_ROOT = path.join(process.cwd(), "content")

function loadJSON<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf-8")
  return JSON.parse(raw) as T
}

export function loadLessonContent(slug: string, courseId = "comp1016"): LessonContent {
  return loadJSON<LessonContent>(
    path.join(CONTENT_ROOT, "courses", courseId, `${slug}.json`)
  )
}

export function loadCourseIndex(courseId = "comp1016"): Course {
  return loadJSON<Course>(
    path.join(CONTENT_ROOT, "courses", courseId, "index.json")
  )
}

export function getNextLesson(course: Course, currentSlug: string): string | null {
  const flat = course.units.flatMap(u => u.lessons)
  const idx = flat.findIndex(l => l.slug === currentSlug)
  if (idx < 0 || idx >= flat.length - 1) return null
  return flat[idx + 1].slug
}

export function getPrevLesson(course: Course, currentSlug: string): string | null {
  const flat = course.units.flatMap(u => u.lessons)
  const idx = flat.findIndex(l => l.slug === currentSlug)
  if (idx <= 0) return null
  return flat[idx - 1].slug
}