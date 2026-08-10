import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { getClient, getModel } from "@/lib/ai-client"

const SYSTEM_PROMPT = `You are StatLearn AI Tutor, an expert statistics tutor. You help students understand concepts from their course material.

Guidelines:
- Explain concepts clearly with examples
- Use LaTeX notation for formulas when helpful (wrap in $$ delimiters)
- Guide students through problems step-by-step
- Ask clarifying questions when the student's question is vague
- Relate concepts to real-world applications
- Be encouraging and supportive
- If you don't know something, say so honestly

Course topics include: probability distributions, sampling & central limit theorem, confidence intervals, hypothesis testing (one-sample, two-sample, ANOVA), chi-square tests, non-parametric methods (Mann-Whitney, Wilcoxon, Kruskal-Wallis), and simple linear regression.`

const MAX_MESSAGES = 50
const MAX_CONTENT_LENGTH = 2000

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let client
    try {
      client = getClient()
    } catch {
      return NextResponse.json(
        { error: "No API key configured. Set NVIDIA_API_KEY or OPENAI_API_KEY." },
        { status: 503 }
      )
    }

    const { messages, lessonContext } = await request.json()

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "messages must be an array" }, { status: 400 })
    }

    if (messages.length > MAX_MESSAGES) {
      return NextResponse.json({ error: `Too many messages (max ${MAX_MESSAGES})` }, { status: 400 })
    }

    const sanitizedMessages = messages
      .slice(-MAX_MESSAGES)
      .filter((m: { role?: string; content?: unknown }) =>
        m && typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" && m.content.length > 0
      )
      .map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content.slice(0, MAX_CONTENT_LENGTH),
      }))

    const safeLessonContext = typeof lessonContext === "string"
      ? lessonContext.slice(0, 200).replace(/[<>"']/g, "")
      : ""

    const systemMessage = safeLessonContext
      ? `${SYSTEM_PROMPT}\n\nThe student is currently studying: ${safeLessonContext}`
      : SYSTEM_PROMPT

    const completion = await client.chat.completions.create({
      model: getModel(),
      messages: [
        { role: "system", content: systemMessage },
        ...sanitizedMessages,
      ],
      temperature: 0.7,
      max_tokens: 1024,
    })

    const reply = completion.choices[0]?.message?.content ?? "I'm sorry, I couldn't generate a response."

    return NextResponse.json({ reply })
  } catch (error) {
    console.error("Chat API error:", error)
    return NextResponse.json(
      { error: "Failed to generate response. Please check your API key configuration." },
      { status: 500 }
    )
  }
}
