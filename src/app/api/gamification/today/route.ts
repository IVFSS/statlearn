import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const userId = session.user.id

    const exercises = await prisma.exerciseAttempt.count({
      where: {
        userId,
        createdAt: { gte: today, lt: tomorrow },
        correct: true,
      },
    })

    const quizzes = await prisma.quizResult.count({
      where: {
        userId,
        createdAt: { gte: today, lt: tomorrow },
      },
    })

    const lessons = await prisma.lessonProgress.count({
      where: {
        userId,
        completedAt: { gte: today, lt: tomorrow },
      },
    })

    const xp = exercises * 5 + quizzes * 5 + lessons * 10

    return NextResponse.json({ xp, exercises, quizzes, lessons })
  } catch {
    return NextResponse.json({ xp: 0, exercises: 0, quizzes: 0, lessons: 0 })
  }
}
