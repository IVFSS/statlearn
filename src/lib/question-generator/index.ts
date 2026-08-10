import { getTemplatesForTopics, type QuestionTemplate } from "./templates/index"
import { randChoice, shuffleArray } from "./math-helpers"
import { getClient, getModel } from "@/lib/ai-client"
import { getFilteredQuestions, type BankQuestion } from "../../../content/quiz/question-bank"
import { TOPICS } from "@/lib/quiz-engine/config"
import type { QuizQuestion } from "@/lib/quiz-engine/types"
import { extractJSON } from "@/lib/json-extractor"

interface GenerateOptions {
  topics: string[]
  difficulty: 1 | 2 | 3
  numQuestions: number
  seenIds?: Set<string>
  seenTexts?: Set<string>
}

const TOPIC_DESCRIPTIONS: Record<string, string> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t.description])
)

function bankToQuiz(q: BankQuestion): QuizQuestion {
  return {
    id: q.id,
    type: q.type,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    topic: q.topic,
    difficulty: q.difficulty,
    formulaOptions: q.formulaOptions,
    scenario: q.scenario,
    subQuestions: q.subQuestions,
    steps: q.steps,
    chartConfig: q.chartConfig,
  }
}

function generateFromTemplates(opts: GenerateOptions): QuizQuestion[] {
  const templates = getTemplatesForTopics(opts.topics).filter((t) => t.difficulty === opts.difficulty)
  if (templates.length === 0) return []

  const questions: QuizQuestion[] = []
  const usedIds = new Set<string>()
  const usedTexts = new Set<string>()
  const maxAttempts = opts.numQuestions * 5
  let attempts = 0

  while (questions.length < opts.numQuestions && attempts < maxAttempts) {
    attempts++
    const template = randChoice(templates)
    try {
      const q = template.generate()
      q.difficulty = opts.difficulty
      const sanitized = sanitizeQuestion(q)
      const text = sanitized?.question?.toLowerCase().trim() ?? ""
      if (
        sanitized &&
        !usedIds.has(sanitized.id) &&
        !usedTexts.has(text) &&
        !opts.seenIds?.has(sanitized.id) &&
        !opts.seenTexts?.has(text)
      ) {
        usedIds.add(sanitized.id)
        usedTexts.add(text)
        questions.push(bankToQuiz(sanitized as BankQuestion))
      }
    } catch {
      continue
    }
  }

  return questions
}

function coerceString(val: unknown): string {
  if (typeof val === "string") return val
  if (val === null || val === undefined) return ""
  if (typeof val === "object") return JSON.stringify(val)
  return String(val)
}

function normalizeScenario(raw: unknown): string {
  if (typeof raw === "object" && raw !== null) {
    const obj = raw as Record<string, unknown>
    return scenarioObjectToText(obj)
  }

  if (typeof raw !== "string" || !raw.trim()) return ""

  let parsed: Record<string, unknown> | null = null
  try {
    parsed = JSON.parse(raw)
  } catch {
    const match = raw.match(/\{[\s\S]*"context"[\s\S]*\}/)
    if (match) {
      try { parsed = JSON.parse(match[0]) } catch { /* ignore */ }
    }
  }

  if (parsed && typeof parsed === "object" && ("context" in parsed || "data" in parsed)) {
    return scenarioObjectToText(parsed)
  }

  // If it still looks like raw JSON, provide a fallback
  if (raw.trim().startsWith("{") || raw.trim().startsWith("[")) {
    return "Scenario data is available for analysis."
  }

  return raw
}

function scenarioObjectToText(obj: Record<string, unknown>): string {
  const parts: string[] = []

  if (typeof obj.context === "string") {
    parts.push(obj.context)
  } else if (obj.context) {
    parts.push(String(obj.context))
  }

  if (obj.data && typeof obj.data === "object") {
    const data = obj.data as Record<string, unknown>
    for (const [key, val] of Object.entries(data)) {
      const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      if (Array.isArray(val)) {
        if (val.length <= 6) {
          parts.push(`${label}: ${val.join(", ")}`)
        } else {
          parts.push(`${label}: ${val.slice(0, 5).join(", ")} ... (${val.length} values)`)
        }
      } else {
        parts.push(`${label}: ${val}`)
      }
    }
  }

  return parts.join("\n\n")
}

function sanitizeQuestion(q: QuizQuestion): QuizQuestion | null {
  if (!q || typeof q !== "object") return null
  if (!q.id || !q.type || !q.question) return null

  q.id = coerceString(q.id)
  q.question = coerceString(q.question)
  q.explanation = coerceString(q.explanation)
  q.topic = coerceString(q.topic)
  q.difficulty = (Number(q.difficulty) || 2) as 1 | 2 | 3

  if (q.difficulty < 1 || q.difficulty > 3) q.difficulty = 2

  if (q.explanation.includes("[object Object]") || q.topic.includes("[object Object]")) {
    q.explanation = q.explanation.replace(/\[object Object\]/g, "").trim() || "N/A"
    q.topic = q.topic.replace(/\[object Object\]/g, "").trim() || "distributions"
  }

  if (q.type === "case-study") {
    q.scenario = normalizeScenario(q.scenario)

    if (!Array.isArray(q.subQuestions) || q.subQuestions.length === 0) return null
    q.subQuestions = q.subQuestions.map((sq, sqIdx) => {
      const fixed: Record<string, unknown> = {
        id: coerceString(sq.id || `sq-${q.id}-${sqIdx}`),
        question: coerceString(sq.question),
        type: (sq.type === "mcq" || sq.type === "numerical" || sq.type === "formula-match") ? sq.type : "mcq",
        correctAnswer: (typeof sq.correctAnswer === "string" || typeof sq.correctAnswer === "number") ? sq.correctAnswer : coerceString(sq.correctAnswer),
        explanation: coerceString(sq.explanation),
      }
      if (fixed.type === "mcq") {
        if (Array.isArray(sq.options) && sq.options.length >= 2) {
          fixed.options = sq.options.map(coerceString)
        } else {
          fixed.options = [String(fixed.correctAnswer), "Option B", "Option C", "Option D"]
        }
      }
      return fixed as QuizQuestion["subQuestions"] extends (infer T)[] ? T : never
    })
  }

  if (q.type === "equation") {
    if (!Array.isArray(q.steps) || q.steps.length === 0) return null
    q.steps = q.steps.map((s) => ({
      label: coerceString(s.label),
      hint: coerceString(s.hint),
      correctAnswer: typeof s.correctAnswer === "number" ? s.correctAnswer : parseFloat(coerceString(s.correctAnswer)) || 0,
    }))
  }

  if (q.type === "mcq") {
    if (!Array.isArray(q.options) || q.options.length < 2) return null
    q.options = q.options.map(coerceString)
    q.correctAnswer = coerceString(q.correctAnswer)
  }

  if (q.type === "numerical") {
    const num = parseFloat(coerceString(q.correctAnswer))
    if (isNaN(num)) return null
    q.correctAnswer = num
  }

  if (q.type === "multi-select") {
    if (!Array.isArray(q.options) || q.options.length < 2) return null
    q.options = q.options.map(coerceString)
    q.correctAnswer = coerceString(q.correctAnswer)
  }

  if (q.type === "true-false") {
    const val = coerceString(q.correctAnswer).toLowerCase()
    if (val !== "true" && val !== "false") return null
    q.correctAnswer = val === "true" ? "True" : "False"
  }

  return q
}

const ACCEPTED_AI_TYPES = new Set(["case-study", "work-showing", "mcq", "numerical", "multi-select", "true-false", "chart-interpret"])

function validateQuestion(q: QuizQuestion): boolean {
  const fullText = `${q.question || ""} ${q.explanation || ""}`
    .toLowerCase()
    .replace(/\s+/g, " ")

  // Block: AI claims "n > 30" but scenario has n < 30
  if (fullText.includes("n > 30") || fullText.includes("n>=30")) {
    const match = fullText.match(/sample(?:\s*size)?\s*(?:of\s*)?n\s*[:=]?\s*(\d+)/) ||
                  fullText.match(/\bn\s*[:=]\s*(\d+)/)
    if (match) {
      const n = parseInt(match[1], 10)
      if (!isNaN(n) && n < 30) return false
    }
  }

  // Block: "chi-square test of normality" when the question is about ANOVA
  if (fullText.includes("chi-square") && fullText.includes("anova") &&
      fullText.includes("normality")) {
    // Chi-square test of normality is NOT the same as ANOVA's F-test
    return false
  }

  // Block: variance of binomial stated as np instead of np(1-p)
  if (fullText.includes("variance") && fullText.includes("binomial") &&
      fullText.includes("np)") && !fullText.includes("np(1-p)") &&
      !fullText.includes("np(1")) {
    // Variance = np(1-p), not np
    return false
  }

  // Block: CLT claim without adequate sample size
  if (fullText.includes("central limit theorem") &&
      (fullText.includes("n = 1") || fullText.includes("n=1"))) {
    // CLT requires sufficient sample size
    return false
  }

  // Block: expected value formula mismatch for binomial
  if (fullText.includes("e(x)") && fullText.includes("binomial") &&
      fullText.includes("n(1-p)") && !fullText.includes("np")) {
    // E(X) = np, not n(1-p)
    return false
  }

  return true
}

async function generateWithAI(opts: GenerateOptions): Promise<QuizQuestion[]> {
  let client
  try {
    client = getClient()
  } catch {
    return []
  }

  const topicList = opts.topics
    .map((t) => `- ${t}: ${TOPIC_DESCRIPTIONS[t] || t}`)
    .join("\n")

  const seenContext = opts.seenTexts && opts.seenTexts.size > 0
    ? `\n\nIMPORTANT: Avoid these previously used questions (generate DIFFERENT questions):\n${[...opts.seenTexts].slice(0, 20).map((t) => `- "${t}"`).join("\n")}`
    : ""

  const prompt = `Generate ${opts.numQuestions} quiz questions for a statistics course.

Topics: ${topicList}
Difficulty: ${opts.difficulty === 1 ? "Easy" : opts.difficulty === 2 ? "Medium" : "Hard"}
${seenContext}
Mix of question types:
- 40% "case-study": realistic scenario with 3-4 sub-questions (mcq/numerical)
- 25% "mcq": multiple choice with 4 options
- 15% "numerical": calculation with a numeric answer
- 10% "multi-select": multiple choice where 2-4 options are correct (comma-separated correctAnswer like "A,B,D")
- 10% "true-false": statement that is either True or False

Requirements:
- Each question must be UNIQUE and test a DIFFERENT concept
- Use varied contexts (clinical trials, manufacturing, business, social science, etc.)
- Vary the specific numbers and scenarios
- Do NOT repeat questions that look similar with minor number changes

Return a JSON object with a "questions" key containing an array. Each item:
- "id": unique string like "ai-q-001"
- "type": "case-study", "mcq", "numerical", "multi-select", or "true-false"
- "question": the question text
- "explanation": explanation of the correct answer
- "topic": one of: ${opts.topics.join(", ")}
- "difficulty": ${opts.difficulty}
- For case-study: "scenario" (detailed context with data), "subQuestions" (array with "id", "question", "type", "options", "correctAnswer", "explanation")
- For mcq: "options" (4 strings), "correctAnswer" (the correct option string)
- For numerical: "correctAnswer" (the numeric answer)
- For multi-select: "options" (4 strings), "correctAnswer" (comma-separated correct option letters like "A,B,D")
- For true-false: "correctAnswer" ("True" or "False")

Use specific numbers. Return ONLY valid JSON. Ensure all explanations and correct answers are statistically accurate. For case-study sub-questions, make sure the explanation references the specific data or formulas relevant to that sub-question.`

  const maxAttempts = 2
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const completion = await client.chat.completions.create({
        model: getModel(),
        messages: [
          {
            role: "system",
            content: "Return ONLY valid JSON. No markdown, no code fences, no extra text, no comments.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      })

      const choice = completion.choices[0]
      const reply = choice?.message?.content ?? ""

      if (choice?.finish_reason === "length") {
        console.warn("AI response truncated (finish_reason=length)")
      }

      if (!reply || reply.length < 10) {
        console.error("AI returned empty response. Full completion:", JSON.stringify(completion).substring(0, 500))
        if (attempt < maxAttempts - 1) continue
        return []
      }

      const parsed = extractJSON<Record<string, unknown>>(reply)
      if (!parsed) {
        console.error("AI JSON parse failed. Response (first 500 chars):", reply.substring(0, 500))
        if (attempt < maxAttempts - 1) continue
        return []
      }

      const raw = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.questions) ? parsed.questions : [])

      const results = (raw as Record<string, unknown>[])
        .filter((q) => q && typeof q === "object" && ACCEPTED_AI_TYPES.has(q.type as string))
        .map((q) => {
          q.difficulty = opts.difficulty
          return sanitizeQuestion(q as unknown as QuizQuestion)
        })
        .filter((q): q is QuizQuestion => q !== null)
        .filter((q) => !opts.seenTexts?.has(q.question.toLowerCase().trim()))

      if (results.length > 0 || attempt === maxAttempts - 1) {
        return results
      }
    } catch (err) {
      console.error("AI generation failed:", err instanceof Error ? err.message : String(err))
      if (attempt < maxAttempts - 1) continue
      return []
    }
  }

  return []
}

export interface GenerateResult {
  questions: QuizQuestion[]
  warning?: string
}

function ensureChartInterpret(
  questions: QuizQuestion[],
  opts: GenerateOptions
): QuizQuestion[] {
  const hasChart = questions.some((q) => q.type === "chart-interpret")
  if (hasChart) return questions

  const existingTexts = new Set(questions.map((q) => q.question.toLowerCase().trim()))

  // Try exact difficulty first
  const exactTemplates = getTemplatesForTopics(opts.topics).filter(
    (t) => t.difficulty === opts.difficulty
  )
  for (const template of exactTemplates) {
    try {
      const q = template.generate()
      if (q.type !== "chart-interpret") continue
      q.difficulty = opts.difficulty
      const sanitized = sanitizeQuestion(q)
      if (sanitized && !existingTexts.has(sanitized.question.toLowerCase().trim())) {
        questions[questions.length - 1] = bankToQuiz(sanitized as BankQuestion)
        return questions
      }
    } catch {
      continue
    }
  }

  // Try adjacent difficulties
  const altDiffs: (1 | 2 | 3)[] = opts.difficulty === 1 ? [2, 3] : opts.difficulty === 3 ? [2, 1] : [1, 3]
  for (const altDiff of altDiffs) {
    const altTemplates = getTemplatesForTopics(opts.topics).filter(
      (t) => t.difficulty === altDiff
    )
    for (const template of altTemplates) {
      try {
        const q = template.generate()
        if (q.type !== "chart-interpret") continue
        q.difficulty = opts.difficulty
        const sanitized = sanitizeQuestion(q)
        if (sanitized && !existingTexts.has(sanitized.question.toLowerCase().trim())) {
          questions[questions.length - 1] = bankToQuiz(sanitized as BankQuestion)
          return questions
        }
      } catch {
        continue
      }
    }
  }

  // Fallback: bank with exact difficulty
  const bankChart = getFilteredQuestions(opts.topics, opts.difficulty, 20)
    .map(bankToQuiz)
    .filter((q) => q.type === "chart-interpret" && !existingTexts.has(q.question.toLowerCase().trim()))

  if (bankChart.length > 0) {
    questions[questions.length - 1] = bankChart[0]
  }

  return questions
}

export async function generateQuestions(opts: GenerateOptions): Promise<GenerateResult> {
  // Count available templates for these topics at this difficulty
  const availableTemplates = getTemplatesForTopics(opts.topics).filter(
    (t: QuestionTemplate) => t.difficulty === opts.difficulty
  )
  const maxTemplateQuestions = Math.min(opts.numQuestions, availableTemplates.length)

  // Allocate: up to 80% from templates (verified), rest from AI
  const templateCount = Math.min(
    opts.numQuestions,
    Math.ceil(opts.numQuestions * 0.8),
    maxTemplateQuestions
  )
  const aiCount = opts.numQuestions - templateCount

  const templateQuestions = generateFromTemplates({ ...opts, numQuestions: templateCount })

    let aiQuestions: QuizQuestion[] = []
  if (aiCount > 0) {
    const rawAI = await generateWithAI({ ...opts, numQuestions: aiCount })
    aiQuestions = rawAI.filter(validateQuestion)
    if (rawAI.length !== aiQuestions.length) {
      console.warn(`Filtered ${rawAI.length - aiQuestions.length} AI questions with validation errors`)
    }
  }

  let all = [...templateQuestions, ...aiQuestions]
  const shuffled = shuffleArray(all)

  if (shuffled.length >= opts.numQuestions) {
    const result = shuffled.slice(0, opts.numQuestions)
    return { questions: ensureChartInterpret(result, opts) }
  }

  // Fill remaining from bank (with fallback to nearby difficulties)
  const bankNeeded = opts.numQuestions - shuffled.length
  const bankQuestions = getFilteredQuestions(opts.topics, opts.difficulty, bankNeeded)

  // Dedup against already-selected questions
  const existingTexts = new Set(shuffled.map((q) => q.question.toLowerCase().trim()))
  const uniqueBank = bankQuestions
    .map(bankToQuiz)
    .filter((q) => !existingTexts.has(q.question.toLowerCase().trim()))

  all = [...shuffled, ...uniqueBank]

  // If still not enough, try adjacent difficulties
  let usedRelaxed = false
  if (all.length < opts.numQuestions) {
    const relaxedNeeded = opts.numQuestions - all.length
    const altDiffs: (1 | 2 | 3)[] = opts.difficulty === 1 ? [2, 3] : opts.difficulty === 3 ? [2, 1] : [1, 3]
    for (const altDiff of altDiffs) {
      if (all.length >= opts.numQuestions) break
      const relaxed = getFilteredQuestions(opts.topics, altDiff, relaxedNeeded + 5)
        .map(bankToQuiz)
        .filter((q) => !existingTexts.has(q.question.toLowerCase().trim()))
        .slice(0, relaxedNeeded - (all.length - shuffled.length - (opts.numQuestions - relaxedNeeded)))
      const needed = opts.numQuestions - all.length
      all.push(...relaxed.slice(0, needed))
      if (relaxed.length > 0) usedRelaxed = true
    }
  }

  const warning = usedRelaxed
    ? `Some questions use different difficulty levels due to limited availability for the selected topics.`
    : undefined

  const result = all.slice(0, opts.numQuestions)
  return { questions: ensureChartInterpret(result, opts), warning }
}
