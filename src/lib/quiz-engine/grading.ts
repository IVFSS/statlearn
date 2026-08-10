import type { QuizQuestion, QuizResult } from "@/lib/quiz-engine/types"
import { NUMERICAL_TOLERANCE } from "@/lib/quiz-engine/types"

export function compareAnswers(userAnswer: string, correctAnswer: string | number, type: string): boolean {
  if (type === "numerical") {
    return Math.abs(parseFloat(userAnswer) - (correctAnswer as number)) < NUMERICAL_TOLERANCE
  }
  return userAnswer.toLowerCase() === String(correctAnswer).toLowerCase()
}

export function isQuestionAnswered(q: QuizQuestion, answers: Record<string, string>): boolean {
  if (q.type === "case-study" && q.subQuestions) {
    return q.subQuestions.every((sq) => !!answers[sq.id])
  }
  if (q.type === "equation" && q.steps) {
    return q.steps.every((_, i) => !!answers[`${q.id}-step${i}`])
  }
  if (q.type === "chart-interpret") {
    return !!answers[q.id]
  }
  return !!answers[q.id]
}

export function gradeQuestion(q: QuizQuestion, answers: Record<string, string>): QuizResult {
  const base = { questionId: q.id, topic: q.topic, difficulty: q.difficulty }

  if (q.type === "case-study" && q.subQuestions) {
    const allCorrect = q.subQuestions.every((sq) => compareAnswers(answers[sq.id] || "", sq.correctAnswer, sq.type))
    return { ...base, userAnswer: JSON.stringify(q.subQuestions.map((sq) => answers[sq.id] || "")), correct: allCorrect }
  }

  if (q.type === "equation" && q.steps) {
    const allCorrect = q.steps.every((step, i) => compareAnswers(answers[`${q.id}-step${i}`] || "", step.correctAnswer, "numerical"))
    return { ...base, userAnswer: JSON.stringify(q.steps.map((_, i) => answers[`${q.id}-step${i}`] || "")), correct: allCorrect }
  }

  if (q.type === "work-showing") {
    return { ...base, userAnswer: answers[q.id] || "", correct: false }
  }

  const a = answers[q.id] || ""

  if (q.type === "multi-select") {
    const correctSet = new Set(String(q.correctAnswer).split(",").map((s) => s.trim().toLowerCase()))
    const userSet = new Set(a.split(",").map((s) => s.trim().toLowerCase()))
    if (userSet.size === 0) return { ...base, userAnswer: a, correct: false }
    const overlap = [...correctSet].filter((v) => userSet.has(v)).length
    const overGuess = [...userSet].filter((v) => !correctSet.has(v)).length
    const partialScore = Math.max(0, overlap - overGuess) / correctSet.size
    return { ...base, userAnswer: a, correct: partialScore > 0, partialScore }
  }

  if (q.type === "true-false") {
    return { ...base, userAnswer: a, correct: compareAnswers(a, q.correctAnswer ?? "", "mcq") }
  }

  return { ...base, userAnswer: a, correct: compareAnswers(a, q.correctAnswer ?? "", q.type) }
}
