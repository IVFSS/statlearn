"use client"

import { useState } from "react"
import type { FormulaMatchConfig } from "@/types/exercise"

interface Props {
  config: FormulaMatchConfig
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function ExerciseFormulaMatch({ config, onAnswer, disabled }: Props) {
  const [selected, setSelected] = useState<string | null>(null)

  const handleSelect = (id: string) => {
    if (disabled) return
    setSelected(id)
    onAnswer(id)
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground mb-3">{config.scenario}</p>
      {config.options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => handleSelect(opt.id)}
          disabled={disabled}
          className={`w-full rounded-lg border p-4 text-left transition-colors ${
            selected === opt.id
              ? "border-primary bg-primary/10"
              : "border-border bg-card hover:border-primary/30 hover:bg-card/80"
          } ${disabled ? "cursor-default opacity-70" : "cursor-pointer"}`}
        >
          <span className="mr-3 text-xs font-medium text-muted-foreground">{opt.label}</span>
          <span className="font-mono text-sm">{opt.latex}</span>
        </button>
      ))}
    </div>
  )
}
