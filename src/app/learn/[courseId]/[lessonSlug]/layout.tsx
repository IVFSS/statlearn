import { loadCourseIndex } from "@/lib/domain/content/loader"
import { ThreeColumnShell } from "@/components/layout/page-shell"
import { SidebarTOCWrapper } from "@/components/layout/sidebar-toc-wrapper"
import type { ReactNode } from "react"

interface Props {
  children: ReactNode
  params: Promise<{ courseId: string; lessonSlug: string }>
}

export default async function LessonLayout({ children, params }: Props) {
  const { courseId, lessonSlug } = await params
  const course = loadCourseIndex(courseId)

  return (
    <ThreeColumnShell
      sidebar={
        <SidebarTOCWrapper
          courseId={courseId}
          units={course.units}
          currentSlug={lessonSlug}
        />
      }
    >
      {children}
    </ThreeColumnShell>
  )
}
