"use client"

import { useState } from "react"
import type { NumericalConfig } from "@/types/exercise"

interface Props {
  config: NumericalConfig
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function ExerciseNumerical({ config, onAnswer, disabled }: Props) {
  const [value, setValue] = useState("")

  const handleSubmit = () => {
    if (value.trim()) onAnswer(value.trim())
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          disabled={disabled}
          placeholder="Enter your answer"
          className="flex-1 rounded-lg border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        {config.unit && (
          <span className="text-sm text-muted-foreground">{config.unit}</span>
        )}
        {!disabled && (
          <button
            onClick={handleSubmit}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Submit
          </button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Tolerance: ±{config.tolerance}
      </p>
    </div>
  )
}
