"use client"

import { useState, useEffect, useRef, useCallback, useMemo, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import type { QuizQuestion, QuizResult, Phase, GradingResult } from "./quiz-config"
import { TOPICS, DEFAULT_NUM_QUESTIONS } from "./quiz-config"
import { isQuestionAnswered, gradeQuestion } from "@/lib/quiz-engine/grading"
import { QuizSetup } from "./quiz-setup"
import { sendHeartbeat } from "@/lib/gamification/heartbeat"
import dynamic from "next/dynamic"
import Link from "next/link"

const QuizActive = dynamic(() => import("./quiz-active").then((m) => ({ default: m.QuizActive })), {
  loading: () => <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">Loading quiz...</div>,
})
const QuizResults = dynamic(() => import("./quiz-results").then((m) => ({ default: m.QuizResults })), {
  loading: () => <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">Loading results...</div>,
})

function QuizContent() {
  const searchParams = useSearchParams()
  const topicsParam = searchParams.get("topics")
  const modeParam = searchParams.get("mode")
  const isReviewMode = modeParam === "review"
  const [phase, setPhase] = useState<Phase>("setup")
  const [selectedTopics, setSelectedTopics] = useState<string[]>(topicsParam ? topicsParam.split(",") : [])
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(2)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [results, setResults] = useState<QuizResult[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [elapsed, setElapsed] = useState(0)
  const [gradingResults, setGradingResults] = useState<GradingResult[]>([])
  const [isGrading, setIsGrading] = useState(false)
  const [hintsUsed, setHintsUsed] = useState<Record<string, number>>({})
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0)
  const [consecutiveWrong, setConsecutiveWrong] = useState(0)
  const [reviewItemIds, setReviewItemIds] = useState<Record<string, string>>({})
  const confirmQuitRef = useRef(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const phaseRef = useRef<Phase>(phase)

  useEffect(() => { phaseRef.current = phase }, [phase])

  useEffect(() => {
    if (phase === "quiz") {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [phase])

  useEffect(() => {
    if (isReviewMode && phase === "setup") {
      generateQuestions()
    }
  }, [isReviewMode, phase]) // eslint-disable-line react-hooks/exhaustive-deps

  const prevIdxRef = useRef(currentIdx)
  useEffect(() => {
    if (phase !== "quiz") return
    const prevQ = questions[prevIdxRef.current]
    prevIdxRef.current = currentIdx
    if (!prevQ) return
    const prevAnswer = answers[prevQ.id]
    if (prevAnswer === undefined) return
    const isCorrect = gradeQuestion(prevQ, { [prevQ.id]: prevAnswer }).correct
    if (isCorrect) {
      setConsecutiveCorrect((c) => c + 1)
      setConsecutiveWrong(0)
    } else {
      setConsecutiveWrong((c) => c + 1)
      setConsecutiveCorrect(0)
    }
  }, [currentIdx, phase, questions, answers])

  useEffect(() => {
    if (phase !== "quiz") return
    const handler = (e: BeforeUnloadEvent) => {
      if (confirmQuitRef.current) return
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [phase])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && phaseRef.current === "quiz") {
        if (timerRef.current) clearInterval(timerRef.current)
      } else if (!document.hidden && phaseRef.current === "quiz") {
        timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)
    return () => document.removeEventListener("visibilitychange", handleVisibility)
  }, [])

  const toggleTopic = (id: string) =>
    setSelectedTopics((p) => (p.includes(id) ? p.filter((t) => t !== id) : [...p, id]))

  const toggleCategory = (cat: string) => {
    const ids = TOPICS.filter((t) => t.category === cat).map((t) => t.id)
    const allSel = ids.every((t) => selectedTopics.includes(t))
    setSelectedTopics((p) => (allSel ? p.filter((t) => !ids.includes(t)) : [...new Set([...p, ...ids])]))
  }

  const generateQuestions = async () => {
    if (!isReviewMode && selectedTopics.length === 0) { setError("Select at least one topic"); return }
    setLoading(true); setError(""); setAnswers({}); setResults([]); setCurrentIdx(0); setElapsed(0); setHintsUsed({})

    try {
      if (isReviewMode) {
        // Load from review queue (optionally filtered by selected topics)
        const topicsParam = selectedTopics.length > 0 ? `?topics=${selectedTopics.join(",")}` : ""
        const res = await fetch(`/api/review/queue${topicsParam}`)
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Failed to load review queue")
        if (!data.items || data.items.length === 0) throw new Error("No items due for review")

        const reviewQuestions: QuizQuestion[] = data.items.map((item: { id: string; questionId: string; questionData: Record<string, unknown>; topic: string; difficulty: number }) => ({
          id: item.questionId,
          type: item.questionData.type as QuizQuestion["type"],
          question: item.questionData.question as string,
          options: item.questionData.options as string[],
          correctAnswer: item.questionData.correctAnswer as string | number,
          explanation: item.questionData.explanation as string,
          topic: item.topic,
          difficulty: item.difficulty as 1 | 2 | 3,
        }))

        // Safety: verify mapping integrity
        const idMap: Record<string, string> = {}
        data.items.forEach((item: { id: string; questionId: string }) => {
          idMap[item.questionId] = item.id
        })
        if (Object.keys(idMap).length !== data.items.length) {
          console.warn("Review item ID mapping incomplete")
        }
        setReviewItemIds(idMap)

        // Supplement with new questions if review items are insufficient
        if (reviewQuestions.length < DEFAULT_NUM_QUESTIONS) {
          const topics = [...new Set(reviewQuestions.map(q => q.topic))]
          if (topics.length > 0) {
            try {
              const supplementRes = await fetch("/api/quiz", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  topics,
                  difficulty: 2,
                  numQuestions: DEFAULT_NUM_QUESTIONS - reviewQuestions.length,
                }),
              })
              if (supplementRes.ok) {
                const supplementData = await supplementRes.json()
                if (supplementData.questions?.length > 0) {
                  reviewQuestions.push(...supplementData.questions)
                }
              }
            } catch (err) {
              console.warn("Failed to supplement review questions:", err)
            }
          }
        }

        setQuestions(reviewQuestions)
        setPhase("quiz")
      } else {
        // Generate new questions
        const res = await fetch("/api/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topics: selectedTopics, difficulty, numQuestions: DEFAULT_NUM_QUESTIONS }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Failed to generate questions")
        if (!data.questions || data.questions.length === 0) throw new Error("No questions generated. Try different topics.")
        if (data.warning) {
          setError("Warning: " + data.warning)
        } else if (data.questions.length < DEFAULT_NUM_QUESTIONS) {
          setError(`Only ${data.questions.length} questions available for these topics.`)
        }
        setQuestions(data.questions)
        setPhase("quiz")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate questions")
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = useCallback((id: string, val: string) => {
    setAnswers((p) => ({ ...p, [id]: val }))
  }, [])

  const unansweredQuestions = useMemo(() => {
    return questions.filter((q) => !isQuestionAnswered(q, answers)).map((q) => q.id)
  }, [questions, answers])

  const gradeWorkShowing = useCallback(async (qs: QuizQuestion[], ans: Record<string, string>) => {
    const workShowingQs = qs.filter((q) => q.type === "work-showing")
    if (workShowingQs.length === 0) return

    setIsGrading(true)
    try {
      const res = await fetch("/api/quiz/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions: workShowingQs.map((q) => ({
            questionId: q.id,
            question: q.question,
            userAnswer: ans[q.id] || "",
            correctAnswer: String(q.correctAnswer || ""),
            explanation: q.explanation,
          })),
        }),
      })
      const data = await res.json()
      if (data.grades) setGradingResults(data.grades)
    } catch {
      setGradingResults(workShowingQs.map((q) => ({ questionId: q.id, correct: false, feedback: "AI grading unavailable." })))
    } finally {
      setIsGrading(false)
    }
  }, [])

  const submitQuiz = useCallback(async () => {
    if (unansweredQuestions.length > 0) return

    const qs = questions
    if (timerRef.current) clearInterval(timerRef.current)

    setPhase("grading")

    await gradeWorkShowing(qs, answers)

    const r: QuizResult[] = qs.map((q) => gradeQuestion(q, answers))
    setResults(r)

    const totalHints = Object.values(hintsUsed).reduce((sum, n) => sum + n, 0)
    sendHeartbeat("quiz", { hintsUsed: totalHints })

    const score = r.filter((q) => q.correct).length

    if (isReviewMode) {
      // Update review items
      for (const result of r) {
        const reviewItemId = reviewItemIds[result.questionId]
        if (reviewItemId) {
          fetch("/api/review/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ itemId: reviewItemId, correct: result.correct }),
          }).catch((err) => {
            console.warn("Failed to mark review item complete:", err)
          })
        }
      }
    } else {
      // Normal quiz - save progress and add wrong answers to review queue
      fetch("/api/progress/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topics: selectedTopics,
          difficulty,
          score,
          total: qs.length,
          timeSpentMs: elapsed * 1000,
          questions: qs,
          results: r,
        }),
      }).catch((err) => {
        console.warn("Failed to save quiz progress:", err)
      })

      const wrongResults = r.filter((q) => !q.correct)
      for (const wrong of wrongResults) {
        const question = qs.find((q) => q.id === wrong.questionId)
        if (question) {
          fetch("/api/review/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              questionId: question.id,
              questionType: question.type,
              questionData: {
                question: question.question,
                options: question.options,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation,
                type: question.type,
              },
              topic: question.topic,
              difficulty: question.difficulty,
            }),
          }).catch((err) => {
            console.warn("Failed to add question to review queue:", err)
          })
        }
      }
    }

    setPhase("results")
  }, [answers, unansweredQuestions, gradeWorkShowing, hintsUsed, selectedTopics, difficulty, elapsed, isReviewMode, reviewItemIds])

  const resetQuiz = useCallback(() => {
    confirmQuitRef.current = true
    if (isReviewMode) {
      window.location.href = "/learn/dashboard"
      return
    }
    setPhase("setup"); setQuestions([]); setAnswers({}); setResults([]); setGradingResults([]); setCurrentIdx(0); setElapsed(0); setIsGrading(false); setHintsUsed({}); setReviewItemIds({})
  }, [isReviewMode])

  const retryWrong = useCallback(async () => {
    const wrongIds = new Set(results.filter((r) => !r.correct).map((r) => r.questionId))
    const wrongQs = questions.filter((q) => wrongIds.has(q.id))
    const weakTopics = [...new Set(wrongQs.map((q) => q.topic))]

    if (weakTopics.length === 0) {
      resetQuiz()
      return
    }

    setPhase("setup")
    setSelectedTopics(weakTopics)
    setQuestions([])
    setAnswers({})
    setResults([])
    setGradingResults([])
    setCurrentIdx(0)
    setElapsed(0)
    setIsGrading(false)
    setHintsUsed({})
    setConsecutiveCorrect(0)
    setConsecutiveWrong(0)
  }, [results, questions])

  if (phase === "setup") {
    if (isReviewMode) {
      if (error) {
        return (
          <div className="mx-auto max-w-3xl px-6 py-24 text-center">
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Link href="/learn/dashboard" className="text-primary hover:underline text-sm font-medium">
              Back to Dashboard
            </Link>
          </div>
        )
      }
      return (
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading review questions...</p>
        </div>
      )
    }
    return (
      <QuizSetup
        selectedTopics={selectedTopics}
        toggleTopic={toggleTopic}
        toggleCategory={toggleCategory}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        loading={loading}
        error={error}
        onGenerate={generateQuestions}
      />
    )
  }

  if (phase === "quiz") {
    return (
      <QuizActive
        questions={questions}
        answers={answers}
        currentIdx={currentIdx}
        setCurrentIdx={setCurrentIdx}
        handleAnswer={handleAnswer}
        elapsed={elapsed}
        onQuit={resetQuiz}
        onSubmit={submitQuiz}
        unansweredCount={unansweredQuestions.length}
        onHintsUsed={setHintsUsed}
        selectedTopics={selectedTopics}
        consecutiveCorrect={consecutiveCorrect}
        consecutiveWrong={consecutiveWrong}
      />
    )
  }

  return (
    <QuizResults
      questions={questions}
      results={results}
      gradingResults={gradingResults}
      isGrading={isGrading}
      elapsed={elapsed}
      onReset={resetQuiz}
      onRetryWrong={retryWrong}
    />
  )
}

export default function QuizPage() {
  return (
    <Suspense>
      <QuizContent />
    </Suspense>
  )
}
