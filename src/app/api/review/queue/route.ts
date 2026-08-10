import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const now = new Date()
    const url = new URL(request.url)
    const topicsParam = url.searchParams.get("topics")
    const topics = topicsParam ? topicsParam.split(",").filter(Boolean) : null

    const baseWhere = {
      userId,
      nextReviewAt: { lte: now },
      status: { not: "mastered" },
      ...(topics && topics.length > 0 ? { topic: { in: topics } } : {}),
    }

    const items = await prisma.reviewItem.findMany({
      where: baseWhere,
      orderBy: { nextReviewAt: "asc" },
      take: 20,
    })

    const totalCount = await prisma.reviewItem.count({
      where: baseWhere,
    })

    return NextResponse.json({
      items: items.map((item) => ({
        id: item.id,
        questionId: item.questionId,
        questionType: item.questionType,
        questionData: JSON.parse(item.questionData),
        topic: item.topic,
        difficulty: item.difficulty,
        nextReviewAt: item.nextReviewAt,
        reviewCount: item.reviewCount,
        easeFactor: item.easeFactor,
        intervalDays: item.intervalDays,
        status: item.status,
      })),
      totalCount,
    })
  } catch (error) {
    console.error("Review queue error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}