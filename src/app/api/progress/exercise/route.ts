import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { addXp } from "@/lib/progress/report-data"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const { exerciseId, lessonSlug, attempt, correct, answerGiven } = await req.json()

    if (!exerciseId || !lessonSlug || typeof attempt !== "number" || typeof correct !== "boolean") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const xp = correct ? 10 : 0

    const exercise = await prisma.exerciseAttempt.create({
      data: { userId, exerciseId, lessonSlug, attempt, correct, answerGiven: typeof answerGiven === "string" ? answerGiven : null, xpEarned: xp },
    })

    await addXp(userId, xp)

    const allAttempts = await prisma.exerciseAttempt.findMany({ where: { userId, lessonSlug } })
    const correctCount = allAttempts.filter((ea) => ea.correct).length
    const mastery = Math.round((correctCount / allAttempts.length) * 100)

    await prisma.lessonProgress.upsert({
      where: { userId_lessonSlug: { userId, lessonSlug } },
      update: { masteryPercent: mastery, status: mastery >= 80 ? "completed" : "in_progress", ...(mastery >= 80 ? { completedAt: new Date() } : {}) },
      create: { userId, lessonSlug, status: mastery >= 80 ? "completed" : "in_progress", masteryPercent: mastery },
    })

    return NextResponse.json({ exercise, mastery })
  } catch (error) {
    console.error("Exercise API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
