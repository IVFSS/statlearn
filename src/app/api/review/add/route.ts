import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { getInitialSRS } from "@/lib/srs/algorithm"

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const { questionId, questionType, questionData, topic, difficulty } = await request.json()

    if (!questionId || !questionData || !topic) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const srs = getInitialSRS()

    const item = await prisma.reviewItem.upsert({
      where: { userId_questionId: { userId, questionId } },
      update: {
        questionData: JSON.stringify(questionData),
        topic,
        difficulty: difficulty || 2,
        nextReviewAt: srs.nextReviewAt,
        status: "pending",
      },
      create: {
        userId,
        questionId,
        questionType: questionType || "quiz",
        questionData: JSON.stringify(questionData),
        topic,
        difficulty: difficulty || 2,
        nextReviewAt: srs.nextReviewAt,
        easeFactor: srs.easeFactor,
        intervalDays: srs.intervalDays,
        status: srs.status,
      },
    })

    return NextResponse.json({ success: true, itemId: item.id })
  } catch (error) {
    console.error("Add to review queue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}