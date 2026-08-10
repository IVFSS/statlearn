"use client"

import { useState, useMemo } from "react"
import { CheckCircle2, XCircle, ChevronRight, RotateCcw, Trophy, Target, BookOpen, Lightbulb } from "lucide-react"
import { formatTime, TOPIC_LABELS, type QuizQuestion, type QuizResult, type GradingResult } from "./quiz-config"
import { compareAnswers } from "@/lib/quiz-engine/grading"
import Link from "next/link"
import { FormattedText } from "@/components/content/formatted-text"

interface Props {
  questions: QuizQuestion[]
  results: QuizResult[]
  gradingResults: GradingResult[]
  isGrading: boolean
  elapsed: number
  onReset: () => void
  onRetryWrong: () => void
}

export function QuizResults({ questions, results, gradingResults, isGrading, elapsed, onReset, onRetryWrong }: Props) {
  const getEffectiveResult = (r: QuizResult, q: QuizQuestion) => {
    const grade = gradingResults.find((g) => g.questionId === r.questionId)
    if (grade) return { ...r, correct: grade.correct }
    if (q.type === "work-showing" && isGrading) return { ...r, correct: true, pending: true }
    return r
  }

  const effectiveResults = results.map((r, i) => getEffectiveResult(r, questions[i] ?? ({} as QuizQuestion)))
  const score = effectiveResults.filter((r) => r.correct).length
  const total = effectiveResults.length
  const pct = total > 0 ? Math.round((score / total) * 100) : 0
  const [showExplanations, setShowExplanations] = useState(pct < 80)

  const topicStats = useMemo(() => Object.entries(
    effectiveResults.reduce<Record<string, { correct: number; total: number }>>((acc, r) => {
      const q = questions.find((q) => q.id === r.questionId)
      if (!q) return acc
      if (!acc[q.topic]) acc[q.topic] = { correct: 0, total: 0 }
      acc[q.topic].total++
      if (r.correct) acc[q.topic].correct++
      return acc
    }, {})
  ), [effectiveResults, questions])

  const getReview = (q: QuizQuestion, r: QuizResult | undefined) => {
    if (q.type === "case-study" && q.subQuestions && r?.userAnswer) {
      let userAnswers: string[] = []
      try { userAnswers = JSON.parse(r.userAnswer) } catch { /* empty */ }
      return q.subQuestions.map((sq, si) => {
        const ua = userAnswers[si] || ""
        return { question: sq.question, userAnswer: ua, correct: compareAnswers(ua, sq.correctAnswer, sq.type), expected: String(sq.correctAnswer), explanation: sq.explanation }
      })
    }
    if (q.type === "equation" && q.steps && r?.userAnswer) {
      let userAnswers: string[] = []
      try { userAnswers = JSON.parse(r.userAnswer) } catch { /* empty */ }
      return q.steps.map((step, si) => {
        const ua = userAnswers[si] || ""
        return { question: step.label, userAnswer: ua, correct: compareAnswers(ua, step.correctAnswer, "numerical"), expected: String(step.correctAnswer), explanation: step.hint }
      })
    }
    return null
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
      <div className="text-center mb-12">
        <div className="flex justify-center mb-6">
          <div className={`flex h-16 w-16 items-center justify-center ${
            pct >= 80 ? "text-foreground" : "text-muted-foreground"
          }`}>
            <Trophy className="size-10" />
          </div>
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold tracking-tight">
          {pct >= 80 ? "Well done." : pct >= 50 ? "Getting there." : "Keep at it."}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          <span className="font-semibold text-foreground">{score}/{total}</span> correct · {pct}% · {formatTime(elapsed)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-8 mb-12">
        <div className="text-center">
          <div className="font-[family-name:var(--font-display)] text-3xl font-bold">{score}/{total}</div>
          <div className="text-xs text-muted-foreground mt-2 uppercase tracking-widest">Correct</div>
        </div>
        <div className="text-center">
          <div className="font-[family-name:var(--font-display)] text-3xl font-bold">{formatTime(elapsed)}</div>
          <div className="text-xs text-muted-foreground mt-2 uppercase tracking-widest">Time</div>
        </div>
        <div className="text-center">
          <div className="font-[family-name:var(--font-display)] text-3xl font-bold">{pct}%</div>
          <div className="text-xs text-muted-foreground mt-2 uppercase tracking-widest">Accuracy</div>
        </div>
      </div>

      {topicStats.length > 0 && (
        <div className="border border-border/50 p-6 mb-12">
          <h3 className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4 flex items-center gap-2"><Target className="size-3.5" /> By Topic</h3>
          <div className="space-y-3">
            {topicStats.map(([topic, s]) => {
              const tpct = Math.round((s.correct / s.total) * 100)
              const isWeak = tpct < 50
              return (
                <div key={topic} className="flex items-center gap-4">
                  <span className="text-sm flex-1 truncate">{TOPIC_LABELS[topic] || topic}</span>
                  <div className="h-1 w-32 bg-muted overflow-hidden">
                    <div className={`h-full ${isWeak ? "bg-red-500" : "bg-foreground"}`} style={{ width: `${tpct}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right">{s.correct}/{s.total}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Weak topic recommendations */}
      {(() => {
        const weakTopics = topicStats.filter(([, s]) => (s.correct / s.total) < 0.5)
        if (weakTopics.length === 0) return null
        return (
          <div className="border border-yellow-500/30 bg-yellow-500/5 p-6 mb-12">
            <h3 className="text-xs font-medium tracking-widest uppercase text-yellow-700 dark:text-yellow-400 mb-3 flex items-center gap-2">
              <Lightbulb className="size-3.5" /> Focus on these topics
            </h3>
            <ul className="space-y-1.5">
              {weakTopics.map(([topic, s]) => (
                <li key={topic} className="flex items-center gap-2 text-sm">
                  <span className="text-xs text-muted-foreground">{s.correct}/{s.total}</span>
                  <span className="text-yellow-700 dark:text-yellow-400 font-medium">{TOPIC_LABELS[topic] || topic}</span>
                  <Link href={`/learn/quiz?topics=${topic}`} className="ml-auto text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">
                    Practice →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )
      })()}

      <button onClick={() => setShowExplanations(!showExplanations)}
        className="w-full border border-border/50 p-4 flex items-center justify-between hover:bg-muted/30 transition-colors mb-6">
        <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest">
          <BookOpen className="size-3.5" />
          {showExplanations ? "Hide" : "Show"} Review
        </span>
        <ChevronRight className={`size-4 transition-transform ${showExplanations ? "rotate-90" : ""}`} />
      </button>

      {showExplanations && (
        <div className="space-y-4 mb-12">
          {questions.map((q, i) => {
            const r = results.find((r) => r.questionId === q.id)
            const er = effectiveResults.find((r) => r.questionId === q.id)
            const grade = gradingResults.find((g) => g.questionId === q.id)
            const subReview = getReview(q, r)
            return (
              <div key={q.id} className={`border p-5 ${
                er?.correct ? "border-green-500/30 bg-green-500/5" : "border-red-500/30 bg-red-500/5"
              }`}>
                <div className="flex items-start gap-4">
                  {er?.correct
                    ? <CheckCircle2 className="size-4 text-foreground mt-0.5 shrink-0" />
                    : <XCircle className="size-4 text-muted-foreground mt-0.5 shrink-0" />}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-mono text-muted-foreground">Q{i + 1}</span>
                      <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{TOPIC_LABELS[q.topic] || q.topic}</span>
                    </div>
                    <FormattedText content={q.question} className="font-medium text-sm" />

                    {q.type === "mcq" && q.options && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {q.options.map((o, oi) => (
                          <span key={oi} className={`px-2.5 py-1 text-xs ${
                            o === String(q.correctAnswer) ? "bg-foreground text-background"
                            : r?.userAnswer === o ? "bg-muted text-foreground"
                            : "bg-muted text-muted-foreground"
                          }`}>{String.fromCharCode(65 + oi)}. <FormattedText content={o} inline /></span>
                        ))}
                      </div>
                    )}

                    {q.type === "chart-interpret" && q.options && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {q.options.map((o, oi) => (
                          <span key={oi} className={`px-2.5 py-1 text-xs ${
                            o === String(q.correctAnswer) ? "bg-foreground text-background"
                            : r?.userAnswer === o ? "bg-muted text-foreground"
                            : "bg-muted text-muted-foreground"
                          }`}>{String.fromCharCode(65 + oi)}. <FormattedText content={o} inline /></span>
                        ))}
                      </div>
                    )}

                    {q.type === "numerical" && (
                      <div className="mt-2 text-xs">
                        <span className="text-muted-foreground">Your answer: </span>
                        <span className={r?.correct ? "text-foreground font-medium" : "text-muted-foreground"}><FormattedText content={r?.userAnswer || "—"} inline /></span>
                        {!r?.correct && <span className="text-muted-foreground"> → <FormattedText content={String(q.correctAnswer)} inline /></span>}
                      </div>
                    )}

                    {q.type === "true-false" && (
                      <div className="mt-2 text-xs">
                        <span className="text-muted-foreground">Your answer: </span>
                        <span className={r?.correct ? "text-foreground font-medium" : "text-muted-foreground"}><FormattedText content={r?.userAnswer || "—"} inline /></span>
                        {!r?.correct && <span className="text-muted-foreground"> → <FormattedText content={String(q.correctAnswer)} inline /></span>}
                      </div>
                    )}

                    {q.type === "formula-match" && (
                      <div className="mt-2 text-xs">
                        <span className="text-muted-foreground">Your answer: </span>
                        <span className={r?.correct ? "text-foreground font-medium" : "text-muted-foreground"}>
                          {q.formulaOptions?.find((fo) => fo.id === r?.userAnswer)?.label || r?.userAnswer || "—"}
                        </span>
                        {!r?.correct && <span className="text-muted-foreground"> → {q.formulaOptions?.find((fo) => fo.id === String(q.correctAnswer))?.label || String(q.correctAnswer)}</span>}
                      </div>
                    )}

                    {q.type === "multi-select" && q.options && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {q.options.map((o, oi) => {
                          const optText = o.trim().toLowerCase()
                          const correctSet = new Set(String(q.correctAnswer).split(",").map((s) => s.trim().toLowerCase()))
                          const isCorrectOption = correctSet.has(optText)
                          const userSelected = (r?.userAnswer || "").split(",").some((s) => s.trim().toLowerCase() === optText)
                          return (
                            <span key={oi} className={`px-2.5 py-1 text-xs ${
                              isCorrectOption ? "bg-foreground text-background"
                              : userSelected ? "bg-muted text-foreground"
                              : "bg-muted text-muted-foreground"
                            }`}>{String.fromCharCode(65 + oi)}. <FormattedText content={o} inline /></span>
                          )
                        })}
                      </div>
                    )}

                    {q.type === "work-showing" && (
                      <div className="mt-3">
                        <div className="border border-border/50 p-4">
                          <p className="text-xs font-medium mb-2 text-muted-foreground uppercase tracking-widest">Your solution:</p>
                          <pre className="text-xs whitespace-pre-wrap font-mono text-foreground/80 bg-muted/30 p-3">{r?.userAnswer || "No work shown"}</pre>
                          {grade ? (
                            <div className={`mt-3 text-xs p-3 ${grade.correct ? "bg-foreground/5 text-foreground" : "bg-muted text-muted-foreground"}`}>
                              <span className="font-medium">Grading: {grade.correct ? "Correct" : "Needs improvement"}</span>
                              {grade.feedback && <FormattedText content={grade.feedback} className="mt-1 opacity-80" inline />}
                            </div>
                          ) : isGrading ? (
                            <div className="mt-2 text-xs text-muted-foreground animate-pulse">Grading...</div>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {subReview && (
                      <div className="mt-4 space-y-3">
                        {q.scenario && (
                          <FormattedText content={q.scenario} className="bg-muted/30 border border-border/50 p-4 text-xs whitespace-pre-line text-foreground/80 mb-3" />
                        )}
                        {subReview.map((sr, si) => (
                          <div key={si} className="border border-border/50 p-4">
                            <p className="text-xs font-medium mb-2">Part {si + 1}: <FormattedText content={sr.question} inline /></p>
                            <div className="text-xs">
                              <span className="text-muted-foreground">Your answer: </span>
                              <span className={sr.correct ? "text-foreground font-medium" : "text-muted-foreground"}><FormattedText content={sr.userAnswer || "—"} inline /></span>
                              {!sr.correct && <span className="text-muted-foreground"> → <FormattedText content={sr.expected} inline /></span>}
                            </div>
                            <div className="mt-2 text-xs text-muted-foreground"><span className="font-medium text-foreground">Explanation: </span><FormattedText content={sr.explanation} inline /></div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 bg-muted/30 p-3 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Explanation: </span><FormattedText content={q.explanation} inline /></div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
)}

      <div className="flex gap-3">
        <button onClick={onReset}
          className="flex-1 bg-foreground px-6 py-4 text-sm font-medium text-background hover:opacity-90 transition-opacity flex items-center justify-center gap-2 uppercase tracking-widest">
          <RotateCcw className="size-4" /> New Quiz
        </button>
        {(() => {
          const wrongCount = effectiveResults.filter((r) => !r.correct).length
          if (wrongCount === 0) return null
          return (
            <button onClick={onRetryWrong}
              className="flex-1 border border-primary/20 px-6 py-4 text-sm font-medium hover:bg-muted transition-colors flex items-center justify-center gap-2 uppercase tracking-widest">
              <Lightbulb className="size-4" /> Retry {wrongCount} wrong
            </button>
          )
        })()}
      </div>
    </div>
  )
}
