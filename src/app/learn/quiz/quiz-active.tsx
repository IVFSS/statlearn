"use client"

import { useState, useEffect, useCallback } from "react"
import { ChevronLeft, ChevronRight, Clock, ArrowRight, AlertTriangle, Lightbulb, BookOpen, SkipForward } from "lucide-react"
import { DIFFICULTIES, formatTime, type QuizQuestion } from "./quiz-config"
import { isQuestionAnswered } from "@/lib/quiz-engine/grading"
import { getFormulasForTopics } from "@/lib/quiz-engine/formula-reference"
import { CaseStudyQuestion } from "./case-study-question"
import { CaseStudyChart } from "./case-study-chart"
import { EquationStepQuestion } from "./equation-step-question"
import { WorkShowingQuestion } from "./work-showing-question"
import { generateHints } from "@/lib/content/hint-generator"
import { FormattedText } from "@/components/content/formatted-text"

function QuestionNavButton({ q, i, isCurrent, onNav, answers, shrink }: { q: QuizQuestion; i: number; isCurrent: boolean; onNav: (i: number) => void; answers: Record<string, string>; shrink?: boolean }) {
  const answered = isQuestionAnswered(q, answers)
  return (
    <button onClick={() => onNav(i)}
      aria-label={`Question ${i + 1}${answered ? " (answered)" : ""}`}
      aria-current={isCurrent ? "true" : undefined}
      className={`h-8 ${shrink ? "w-8" : ""} rounded-md text-[11px] font-medium transition-all duration-200 ${shrink ? "shrink-0" : ""} ${
        isCurrent ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 ring-2 ring-primary/20"
        : answered ? "bg-primary/10 text-primary hover:bg-primary/15"
        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}>
      {i + 1}
    </button>
  )
}

interface Props {
  questions: QuizQuestion[]
  answers: Record<string, string>
  currentIdx: number
  setCurrentIdx: (i: number) => void
  handleAnswer: (id: string, val: string) => void
  elapsed: number
  onQuit: () => void
  onSubmit: () => void
  unansweredCount: number
  onHintsUsed: (hints: Record<string, number>) => void
  selectedTopics: string[]
  consecutiveCorrect: number
  consecutiveWrong: number
}

export function QuizActive({
  questions, answers, currentIdx, setCurrentIdx,
  handleAnswer, elapsed, onQuit, onSubmit, unansweredCount,
  onHintsUsed, selectedTopics, consecutiveCorrect, consecutiveWrong,
}: Props) {
  const [showQuitConfirm, setShowQuitConfirm] = useState(false)
  const [hintsRevealed, setHintsRevealed] = useState<Record<string, number>>({})
  const [showFormulas, setShowFormulas] = useState(false)
  const currentQ = questions[currentIdx]
  const answeredCount = questions.length - unansweredCount
  const formulaGroups = getFormulasForTopics(selectedTopics)

  const goNext = useCallback(() => {
    if (currentIdx < questions.length - 1) setCurrentIdx(currentIdx + 1)
  }, [currentIdx, questions.length, setCurrentIdx])

  const goPrev = useCallback(() => {
    if (currentIdx > 0) setCurrentIdx(currentIdx - 1)
  }, [currentIdx, setCurrentIdx])

  const jumpToNextUnanswered = useCallback(() => {
    for (let i = 0; i < questions.length; i++) {
      if (!isQuestionAnswered(questions[i], answers)) {
        setCurrentIdx(i)
        return
      }
    }
  }, [questions, answers, setCurrentIdx])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return
      if (e.target instanceof HTMLElement && e.target.isContentEditable) return
      if (e.key === "ArrowRight" || e.key === "n") goNext()
      if (e.key === "ArrowLeft" || e.key === "p") goPrev()
      if (e.key >= "1" && e.key <= "9") {
        const idx = parseInt(e.key) - 1
        if (idx < questions.length) setCurrentIdx(idx)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [goNext, goPrev, questions.length, setCurrentIdx])

  if (!currentQ) return null

  const difficultyColor = currentQ.difficulty === 3
    ? "bg-red-500/10 text-red-600 dark:text-red-400"
    : currentQ.difficulty === 2
    ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
    : "bg-green-500/10 text-green-600 dark:text-green-400"

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      {showQuitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="rounded-2xl border border-border/60 bg-card p-6 max-w-sm mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-yellow-500/10">
                <AlertTriangle className="size-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <h3 className="font-semibold text-lg">Quit Quiz?</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">Your progress will be lost and you&apos;ll need to start over.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowQuitConfirm(false)}
                className="px-5 py-2.5 text-sm font-medium border border-border/60 rounded-xl hover:bg-muted/50 transition-colors">
                Keep Going
              </button>
              <button onClick={onQuit}
                className="px-5 py-2.5 text-sm font-medium bg-destructive text-destructive-foreground rounded-xl hover:bg-destructive/90 transition-colors shadow-lg shadow-destructive/20">
                Quit
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-5">
        <button onClick={() => setShowQuitConfirm(true)}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
          aria-label="Quit quiz">
          <ChevronLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" /> Quit
        </button>
        <div className="flex items-center gap-4 text-sm">
          {formulaGroups.length > 0 && (
            <button onClick={() => setShowFormulas(!showFormulas)}
              className={`flex items-center gap-1.5 transition-colors ${showFormulas ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              aria-label="Toggle formula reference">
              <BookOpen className="size-4" /> <span className="hidden sm:inline">Formulas</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/50 text-muted-foreground">
            <Clock className="size-3.5" />
            <span className="font-mono text-xs tabular-nums">{formatTime(elapsed)}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
            <span className="text-xs text-muted-foreground">Answered</span>
            <span className="font-semibold text-sm tabular-nums">{answeredCount}<span className="text-muted-foreground font-normal">/{questions.length}</span></span>
          </div>
        </div>
      </div>

      {showFormulas && formulaGroups.length > 0 && (
        <div className="mb-5 rounded-2xl border border-border/40 bg-gradient-to-br from-muted/30 to-muted/10 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-primary/60" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground/70">Formula Reference</h3>
            </div>
            <button onClick={() => setShowFormulas(false)} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Close</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {formulaGroups.map((group) => (
              <div key={group.topic} className="rounded-xl bg-background/60 border border-border/30 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary/70 mb-2">{group.label}</p>
                <div className="space-y-1.5">
                  {group.formulas.map((f) => (
                    <div key={f.name} className="text-xs leading-relaxed">
                      <span className="text-muted-foreground">{f.name}:</span>{" "}
                      <span className="font-mono text-foreground/80">{f.latex}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="h-1.5 bg-muted/50 rounded-full mb-5 overflow-hidden" role="progressbar" aria-valuenow={answeredCount} aria-valuemax={questions.length}>
        <div className="h-full bg-gradient-to-r from-primary/80 to-primary rounded-full transition-all duration-500 ease-out" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
      </div>

      {consecutiveCorrect >= 3 && (
        <div className="mb-4 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-green-500/5 border border-green-500/10">
          <span className="text-sm font-medium text-green-700 dark:text-green-400">On fire!</span>
          <span className="text-sm text-muted-foreground">{consecutiveCorrect} in a row.</span>
        </div>
      )}
      {consecutiveWrong >= 2 && (
        <div className="mb-4 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-yellow-500/5 border border-yellow-500/10">
          <Lightbulb className="size-4 text-yellow-600 dark:text-yellow-400" />
          <span className="text-sm text-muted-foreground">Try using the hints or formula reference.</span>
        </div>
      )}

      <div className="flex lg:hidden gap-1.5 mb-4 overflow-x-auto pb-1">
        {questions.map((q, i) => (
          <QuestionNavButton key={q.id} q={q} i={i} isCurrent={i === currentIdx} onNav={setCurrentIdx} answers={answers} shrink />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-4">
        <div className="hidden lg:block lg:col-span-1">
          <div className="rounded-2xl border border-border/40 bg-gradient-to-b from-muted/20 to-muted/5 p-4 sticky top-16 shadow-sm">
            <h3 className="text-[10px] font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Questions</h3>
            {unansweredCount > 0 && (
              <button onClick={jumpToNextUnanswered} className="w-full mb-3 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-border/40 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all">
                <SkipForward className="size-3" /> Jump to next
              </button>
            )}
            <div className="grid grid-cols-4 gap-1.5">
              {questions.map((q, i) => (
                <QuestionNavButton key={q.id} q={q} i={i} isCurrent={i === currentIdx} onNav={setCurrentIdx} answers={answers} />
              ))}
            </div>
            <button onClick={onSubmit} disabled={unansweredCount > 0}
              className="w-full mt-4 bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground rounded-xl hover:bg-primary/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-primary/20"
              aria-label={unansweredCount > 0 ? `Answer all questions first (${unansweredCount} remaining)` : "Submit quiz"}>
              {unansweredCount > 0 ? `Answer ${unansweredCount} more` : "Submit Quiz"}
            </button>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-border/40 bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2.5 mb-3 flex-wrap">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-semibold">
                {currentQ.topic}
              </span>
              <span className={`inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium ${difficultyColor}`}>
                {DIFFICULTIES.find((d) => d.value === currentQ.difficulty)?.label}
              </span>
              <span className="text-[11px] text-muted-foreground capitalize px-2 py-1 rounded-md bg-muted/40">
                {currentQ.type === "case-study" ? "Case Study" : currentQ.type === "equation" ? "Step-by-Step" : currentQ.type === "work-showing" ? "Show Work" : currentQ.type === "multi-select" ? "Multi-Select" : currentQ.type === "true-false" ? "True / False" : currentQ.type === "chart-interpret" ? "Chart Analysis" : currentQ.type}
              </span>
            </div>

            <FormattedText content={currentQ.question} className="text-[15px] font-medium leading-relaxed mb-5 text-foreground/90" />

            {!isQuestionAnswered(currentQ, answers) && (() => {
              const hints = generateHints(currentQ.topic)
              const revealed = hintsRevealed[currentQ.id] || 0
              const hintList = [hints.hint1, hints.hint2, hints.hint3]
              return (
                <div className="mb-5">
                  {hintList.slice(0, revealed).map((hint, i) => (
                    <div key={i} className="flex items-start gap-2.5 px-3.5 py-2.5 mb-2 rounded-xl bg-muted/30 border border-border/30">
                      <Lightbulb className="size-3.5 text-primary mt-0.5 shrink-0" />
                      <FormattedText content={`Hint ${i + 1}: ${hint}`} className="text-xs text-muted-foreground leading-relaxed" inline />
                    </div>
                  ))}
                  {revealed < 3 && (
                    <button
                      onClick={() => {
                        const next = revealed + 1
                        const updated = { ...hintsRevealed, [currentQ.id]: next }
                        setHintsRevealed(updated)
                        onHintsUsed(updated)
                      }}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mt-1"
                    >
                      <Lightbulb className="size-3.5" />
                      Need a hint? ({3 - revealed} remaining)
                    </button>
                  )}
                </div>
              )
            })()}

            {currentQ.chartConfig && currentQ.type !== "case-study" && currentQ.type !== "chart-interpret" && (
              <div className="mb-5">
                <CaseStudyChart config={currentQ.chartConfig} />
              </div>
            )}

            {currentQ.type === "case-study" && currentQ.subQuestions && (() => {
              const scenario = typeof currentQ.scenario === "string" ? currentQ.scenario : currentQ.scenario ? JSON.stringify(currentQ.scenario, null, 2) : ""
              const subs = currentQ.subQuestions.map((sq) => ({
                ...sq,
                id: String(sq.id),
                question: String(sq.question),
                type: (sq.type === "mcq" || sq.type === "numerical" || sq.type === "formula-match") ? sq.type : "mcq" as const,
                correctAnswer: (typeof sq.correctAnswer === "string" || typeof sq.correctAnswer === "number") ? sq.correctAnswer : String(sq.correctAnswer ?? ""),
                explanation: String(sq.explanation || ""),
                options: sq.options?.map(String),
              }))
              return (
                <CaseStudyQuestion
                  scenario={scenario}
                  subQuestions={subs}
                  answers={answers}
                  onAnswer={handleAnswer}
                  chartConfig={currentQ.chartConfig}
                />
              )
            })()}

            {currentQ.type === "equation" && currentQ.steps && (() => {
              const steps = currentQ.steps.map((s) => ({
                label: String(s.label || ""),
                hint: String(s.hint || ""),
                correctAnswer: typeof s.correctAnswer === "number" ? s.correctAnswer : parseFloat(String(s.correctAnswer)) || 0,
              }))
              return (
                <EquationStepQuestion
                  questionId={currentQ.id}
                  question={currentQ.question}
                  steps={steps}
                  answers={answers}
                  onAnswer={(stepIdx, val) => handleAnswer(`${currentQ.id}-step${stepIdx}`, val)}
                />
              )
            })()}

            {currentQ.type === "work-showing" && (
              <WorkShowingQuestion
                question={currentQ.question}
                value={answers[currentQ.id] || ""}
                onAnswer={(val) => handleAnswer(currentQ.id, val)}
              />
            )}

            {currentQ.type === "mcq" && currentQ.options && (
              <div className="space-y-2" role="radiogroup" aria-label="Answer options">
                {currentQ.options.map((opt, oi) => {
                  const isSelected = answers[currentQ.id] === opt
                  return (
                    <button key={oi} onClick={() => handleAnswer(currentQ.id, opt)}
                      role="radio"
                      aria-checked={isSelected}
                      className={`w-full border rounded-xl px-4 py-3 text-left text-sm transition-all duration-200 flex items-center gap-3 ${
                        isSelected
                          ? "border-primary bg-primary/5 text-foreground shadow-sm shadow-primary/10 ring-1 ring-primary/20"
                          : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                      }`}>
                      <span className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                        isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground'
                      }`}>
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <FormattedText content={opt} className="text-sm text-foreground/80" inline />
                    </button>
                  )
                })}
              </div>
            )}

            {currentQ.type === "numerical" && (
              <input type="text" inputMode="decimal" value={answers[currentQ.id] || ""}
                onChange={(e) => handleAnswer(currentQ.id, e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") goNext() }}
                placeholder="Type your answer..." autoFocus
                aria-label="Numerical answer"
                className="w-full border border-border/50 rounded-xl bg-muted/20 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 font-mono transition-all" />
            )}

            {currentQ.type === "formula-match" && currentQ.formulaOptions && (
              <div className="space-y-2" role="radiogroup" aria-label="Formula options">
                {currentQ.formulaOptions.map((fo) => {
                  const isSelected = answers[currentQ.id] === fo.id
                  return (
                    <button key={fo.id} onClick={() => handleAnswer(currentQ.id, fo.id)}
                      role="radio"
                      aria-checked={isSelected}
                      className={`w-full border rounded-xl px-4 py-3 text-left transition-all duration-200 flex items-center gap-3 ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm shadow-primary/10 ring-1 ring-primary/20"
                          : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                      }`}>
                      <span className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                        isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground'
                      }`}>
                        {fo.label}
                      </span>
                      <span className="font-mono text-xs">{fo.latex}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {currentQ.type === "multi-select" && currentQ.options && (() => {
              const selected = (answers[currentQ.id] || "").split(",").filter(Boolean)
              const toggle = (opt: string) => {
                const next = selected.includes(opt) ? selected.filter((s) => s !== opt) : [...selected, opt]
                handleAnswer(currentQ.id, next.join(","))
              }
              return (
                <div className="space-y-2" role="group" aria-label="Select all that apply">
                  <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded border border-dashed border-muted-foreground/30 text-[8px]">+</span>
                    Select all that apply
                  </p>
                  {currentQ.options.map((opt, oi) => {
                    const checked = selected.includes(opt.trim())
                    return (
                      <button key={oi} onClick={() => toggle(opt.trim())}
                        role="checkbox"
                        aria-checked={checked}
                        className={`w-full border rounded-xl px-4 py-3 text-left text-sm transition-all duration-200 flex items-center gap-3 ${
                          checked
                            ? "border-primary bg-primary/5 text-foreground shadow-sm shadow-primary/10 ring-1 ring-primary/20"
                            : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                        }`}>
                        <span className={`flex items-center justify-center w-7 h-7 rounded-lg border-2 transition-all ${
                          checked ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30 bg-muted/30'
                        }`}>
                          {checked && <span className="text-xs">✓</span>}
                        </span>
                        <FormattedText content={opt} className="text-sm text-foreground/80" inline />
                    </button>
                  )
                })}
              </div>
            )})()}

            {currentQ.type === "true-false" && (
              <div className="flex gap-3" role="radiogroup" aria-label="True or False">
                {["True", "False"].map((val) => {
                  const isSelected = answers[currentQ.id] === val
                  return (
                    <button key={val} onClick={() => handleAnswer(currentQ.id, val)}
                      role="radio"
                      aria-checked={isSelected}
                      className={`flex-1 border rounded-xl px-4 py-4 text-sm font-semibold transition-all duration-200 ${
                        isSelected
                          ? val === "True"
                            ? "border-green-500/50 bg-green-500/5 text-green-700 dark:text-green-400 shadow-sm shadow-green-500/10 ring-1 ring-green-500/20"
                            : "border-red-500/50 bg-red-500/5 text-red-700 dark:text-red-400 shadow-sm shadow-red-500/10 ring-1 ring-red-500/20"
                          : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                      }`}>
                      {val}
                    </button>
                  )
                })}
              </div>
            )}

            {currentQ.type === "chart-interpret" && (
              <>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="h-1 w-8 rounded-full bg-primary/40" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Analyze the chart below</span>
                </div>
                {currentQ.chartConfig && (
                  <div className="mb-5">
                    <CaseStudyChart config={currentQ.chartConfig} />
                  </div>
                )}
                {currentQ.options && (
                  <div className="space-y-2" role="radiogroup" aria-label="Answer options">
                    {currentQ.options.map((opt, oi) => {
                      const isSelected = answers[currentQ.id] === opt
                      return (
                        <button key={oi} onClick={() => handleAnswer(currentQ.id, opt)}
                          role="radio"
                          aria-checked={isSelected}
                          className={`w-full border rounded-xl px-4 py-3 text-left text-sm transition-all duration-200 flex items-center gap-3 ${
                            isSelected
                              ? "border-primary bg-primary/5 text-foreground shadow-sm shadow-primary/10 ring-1 ring-primary/20"
                              : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                          }`}>
                          <span className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                            isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground'
                          }`}>
                            {String.fromCharCode(65 + oi)}
                          </span>
                          <FormattedText content={opt} className="text-sm text-foreground/80" inline />
                        </button>
                      )
                    })}
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between mt-6 pt-4 border-t border-border/30">
              <button onClick={goPrev} disabled={currentIdx === 0}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Previous question">
                <ChevronLeft className="size-4" /> Prev
              </button>
              {currentIdx < questions.length - 1 ? (
                <button onClick={goNext}
                  className="flex items-center gap-1.5 bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
                  aria-label="Next question">
                  Next <ChevronRight className="size-4" />
                </button>
              ) : (
                <button onClick={onSubmit} disabled={unansweredCount > 0}
                  className="flex items-center gap-1.5 bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-sm shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label={unansweredCount > 0 ? `Answer ${unansweredCount} more questions` : "Submit quiz"}>
                  Submit Quiz <ArrowRight className="size-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
