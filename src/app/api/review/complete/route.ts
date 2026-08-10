import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { calculateNextReview } from "@/lib/srs/algorithm"

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = session.user.id
    const { itemId, correct } = await request.json()

    if (!itemId || typeof correct !== "boolean") {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const item = await prisma.reviewItem.findFirst({
      where: { id: itemId, userId },
    })

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }

    const newSRS = calculateNextReview(
      correct,
      item.easeFactor,
      item.intervalDays,
      item.reviewCount
    )

    const updated = await prisma.reviewItem.update({
      where: { id: itemId },
      data: {
        easeFactor: newSRS.easeFactor,
        intervalDays: newSRS.intervalDays,
        nextReviewAt: newSRS.nextReviewAt,
        status: newSRS.status,
        reviewCount: item.reviewCount + 1,
        lastReviewedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      nextReviewAt: updated.nextReviewAt,
      intervalDays: updated.intervalDays,
      status: updated.status,
    })
  } catch (error) {
    console.error("Complete review error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}