import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const now = new Date()

    const [dueCount, masteredCount, totalReviewed, byTopic] = await Promise.all([
      prisma.reviewItem.count({
        where: {
          userId,
          nextReviewAt: { lte: now },
          status: { not: "mastered" },
        },
      }),
      prisma.reviewItem.count({
        where: {
          userId,
          status: "mastered",
        },
      }),
      prisma.reviewItem.count({
        where: {
          userId,
          reviewCount: { gt: 0 },
        },
      }),
      prisma.reviewItem.groupBy({
        by: ["topic"],
        where: {
          userId,
          nextReviewAt: { lte: now },
          status: { not: "mastered" },
        },
        _count: { _all: true },
      }),
    ])

    return NextResponse.json({
      dueCount,
      masteredCount,
      totalReviewed,
      byTopic: byTopic.reduce<Record<string, number>>((acc, item) => {
        acc[item.topic] = item._count._all
        return acc
      }, {}),
    })
  } catch (error) {
    console.error("Review stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}