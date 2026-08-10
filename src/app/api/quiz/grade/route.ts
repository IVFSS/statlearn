import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { getClient, getModel } from "@/lib/ai-client"

const MAX_BATCH_SIZE = 10
const MIN_ANSWER_LENGTH = 5

interface GradeRequest {
  question: string
  userAnswer: string
  questionId: string
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()

    const questions = Array.isArray(body.questions) ? body.questions : [{
      question: body.question || "",
      userAnswer: body.userAnswer || "",
      questionId: body.questionId || "",
    }]

    if (questions.length > MAX_BATCH_SIZE) {
      return NextResponse.json({ error: `Max ${MAX_BATCH_SIZE} questions per batch` }, { status: 400 })
    }

    let client
    try {
      client = getClient()
    } catch {
      return NextResponse.json({ error: "No API key configured" }, { status: 503 })
    }

    const grades = await Promise.all(questions.map(async (q: GradeRequest) => {
      if (!q.userAnswer || q.userAnswer.trim().length < MIN_ANSWER_LENGTH) {
        return { questionId: q.questionId, correct: false, feedback: "Answer is too short or empty." }
      }

      try {
        const prompt = `Grade this student answer for a statistics question. Determine if the answer demonstrates understanding of the correct concept.

Question: ${q.question}

Student Answer: ${q.userAnswer}

Respond with ONLY: {"correct": true/false, "feedback": "brief 1-2 sentence explanation"}`
        const completion = await client.chat.completions.create({
          model: getModel(),
          messages: [
            { role: "system", content: "Return ONLY valid JSON." },
            { role: "user", content: prompt },
          ],
          temperature: 0.3,
          max_tokens: 200,
        })
        const reply = completion.choices[0]?.message?.content ?? ""
        const cleaned = reply.replace(/```json?\s*/gi, "").replace(/```\s*/g, "").trim()
        const result = JSON.parse(cleaned)
        return { questionId: q.questionId, correct: Boolean(result.correct), feedback: String(result.feedback || "") }
      } catch {
        return { questionId: q.questionId, correct: false, feedback: "AI grading unavailable." }
      }
    }))

    return NextResponse.json({ grades })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
