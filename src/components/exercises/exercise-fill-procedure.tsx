"use client"

import { useState } from "react"
import type { FillProcedureConfig } from "@/types/exercise"

interface Props {
  config: FillProcedureConfig
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function ExerciseFillProcedure({ config, onAnswer, disabled }: Props) {
  const [answers, setAnswers] = useState<string[]>(new Array(config.steps.length).fill(""))

  const handleChange = (index: number, value: string) => {
    const next = [...answers]
    next[index] = value
    setAnswers(next)
  }

  const handleSubmit = () => {
    onAnswer(JSON.stringify(answers))
  }

  return (
    <div className="space-y-4">
      {config.steps.map((step, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-muted text-xs font-medium">
            {step.order}
          </span>
          <span className="flex-1 text-sm text-muted-foreground">{step.label}</span>
          <input
            type="text"
            value={answers[i]}
            onChange={(e) => handleChange(i, e.target.value)}
            disabled={disabled}
            placeholder="..."
            className="w-48 rounded-lg border bg-card px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      ))}
      {!disabled && (
        <button
          onClick={handleSubmit}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Check Steps
        </button>
      )}
    </div>
  )
}
