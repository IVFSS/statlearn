import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const { lessonSlug, status, masteryPercent, timeSpentMs } = await req.json()

    if (!lessonSlug || typeof lessonSlug !== "string") {
      return NextResponse.json({ error: "lessonSlug is required" }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}

    if (status === "completed") {
      updateData.status = "completed"
      updateData.masteryPercent = 100
      updateData.completedAt = new Date()
    } else if (status === "in_progress") {
      updateData.status = "in_progress"
      if (typeof masteryPercent === "number") {
        updateData.masteryPercent = masteryPercent
      }
    }

    if (typeof timeSpentMs === "number") {
      updateData.timeSpentMs = { increment: timeSpentMs }
    }

    const lesson = await prisma.lessonProgress.upsert({
      where: { userId_lessonSlug: { userId, lessonSlug } },
      update: {
        ...updateData,
        lastAccessAt: new Date(),
      },
      create: {
        userId,
        lessonSlug,
        status: (status as string) || "in_progress",
        masteryPercent: (masteryPercent as number) || 0,
        timeSpentMs: (timeSpentMs as number) || 0,
      },
    })

    return NextResponse.json({ lesson })
  } catch (error) {
    console.error("Lesson API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
