import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { generateQuestions } from "@/lib/question-generator"

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { topics, difficulty, numQuestions } = await request.json()

    if (!topics || topics.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one topic" },
        { status: 400 }
      )
    }

    if (difficulty !== undefined && (difficulty < 1 || difficulty > 3)) {
      return NextResponse.json({ error: "Difficulty must be 1, 2, or 3" }, { status: 400 })
    }

    if (numQuestions !== undefined && (numQuestions < 1 || numQuestions > 20)) {
      return NextResponse.json({ error: "Number of questions must be between 1 and 20" }, { status: 400 })
    }

    const recentQuizzes = await prisma.quizResult.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { questions: true },
    })

    const seenIds = new Set<string>()
    const seenTexts = new Set<string>()
    for (const quiz of recentQuizzes) {
      try {
        const qs = JSON.parse(quiz.questions || "[]") as { id?: string; question?: string }[]
        for (const q of qs) {
          if (q.id) seenIds.add(q.id)
          if (q.question) seenTexts.add(q.question.toLowerCase().trim())
        }
      } catch { /* skip malformed */ }
    }

    const result = await generateQuestions({
      topics,
      difficulty,
      numQuestions: numQuestions || 10,
      seenIds,
      seenTexts,
    })

    if (result.questions.length === 0) {
      return NextResponse.json(
        { error: "Could not generate questions for the selected topics. Try different topics or difficulty." },
        { status: 404 }
      )
    }

    return NextResponse.json({ questions: result.questions, warning: result.warning })
  } catch (error) {
    console.error("Quiz API error:", error)
    return NextResponse.json(
      { error: "Failed to generate questions" },
      { status: 500 }
    )
  }
}
