"use client"

import { CheckCircle2, Circle } from "lucide-react"
import type { EquationStep } from "./quiz-config"
import { FormattedText } from "@/components/content/formatted-text"

interface Props {
  questionId: string
  question: string
  steps: EquationStep[]
  answers: Record<string, string>
  onAnswer: (stepIdx: number, val: string) => void
}

export function EquationStepQuestion({ questionId, question, steps, answers, onAnswer }: Props) {
  const getStepAnswer = (i: number) => answers[`${questionId}-step${i}`] || ""
  const isStepDone = (i: number) => !!answers[`${questionId}-step${i}`]
  const answeredCount = steps.filter((_, i) => isStepDone(i)).length

  return (
    <div className="space-y-5">
      <FormattedText content={question} className="text-sm leading-relaxed text-foreground/85" />

      {/* Step progress */}
      <div className="flex items-center gap-1.5">
        {steps.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${isStepDone(i) ? "bg-primary" : "bg-muted"}`} />
        ))}
        <span className="ml-2 text-xs text-muted-foreground">{answeredCount}/{steps.length}</span>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((step, i) => {
          const done = isStepDone(i)
          return (
            <div key={i} className={`rounded-xl border p-4 transition-colors ${done ? "border-primary/30 bg-primary/5" : "bg-card"}`}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  {done ? (
                    <CheckCircle2 className="size-5 text-primary" />
                  ) : (
                    <Circle className="size-5 text-muted-foreground/40" />
                  )}
                </div>
                <div className="flex-1">
                  <FormattedText content={step.label} className="text-sm font-semibold text-foreground" inline />
                  <FormattedText content={step.hint} className="text-xs text-muted-foreground mt-1 mb-3" inline />
                  <label htmlFor={`eq-step-${questionId}-${i}`} className="sr-only">{step.label}</label>
                  <input id={`eq-step-${questionId}-${i}`} type="text" inputMode="decimal" placeholder="Enter your answer"
                    value={getStepAnswer(i)}
                    onChange={(e) => onAnswer(i, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const next = document.querySelector(`[data-step="${i + 1}"]`) as HTMLInputElement
                        if (next) next.focus()
                      }
                    }}
                    data-step={i}
                    className="w-full max-w-xs rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
