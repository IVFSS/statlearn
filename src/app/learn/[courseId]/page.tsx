import { loadCourseIndex } from "@/lib/domain/content/loader"
import { CourseOverview } from "@/components/dashboard/course-overview"
import { notFound } from "next/navigation"

interface Props {
  params: Promise<{ courseId: string }>
}

const VALID_COURSES = ["comp1016"]

export default async function CoursePage({ params }: Props) {
  const { courseId } = await params

  if (!VALID_COURSES.includes(courseId)) {
    notFound()
  }

  let course
  try {
    course = loadCourseIndex(courseId)
  } catch {
    notFound()
  }

  return <CourseOverview course={course} />
}