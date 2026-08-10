import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { computeTopicStats, addXp } from "@/lib/progress/report-data"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const { topics, difficulty, score, total, timeSpentMs, questions, results } = await req.json()

    if (!Array.isArray(topics) || typeof score !== "number" || typeof total !== "number" || score < 0 || total < 1 || score > total) {
      return NextResponse.json({ error: "Invalid score/total" }, { status: 400 })
    }

    const safeScore = Math.max(0, Math.min(Math.round(score), Math.round(total)))

    const quizResult = await prisma.quizResult.create({
      data: {
        userId,
        topics: JSON.stringify(topics),
        difficulty: difficulty || 2,
        score: safeScore,
        total: Math.round(total),
        timeSpentMs: typeof timeSpentMs === "number" ? timeSpentMs : 0,
        questions: typeof questions === "string" ? questions : JSON.stringify(questions ?? []),
        results: typeof results === "string" ? results : JSON.stringify(results ?? []),
      },
    })

    const xp = Math.round((safeScore / Math.max(Math.round(total), 1)) * 50)
    await addXp(userId, xp)

    return NextResponse.json({ quizResult })
  } catch (error) {
    console.error("Quiz progress API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
