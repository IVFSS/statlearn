"use client"

import { useState } from "react"
import type { MCQConfig } from "@/types/exercise"

interface Props {
  config: MCQConfig
  onAnswer: (answer: string) => void
  disabled?: boolean
}

export function ExerciseMCQ({ config, onAnswer, disabled }: Props) {
  const [selected, setSelected] = useState<number | null>(null)

  const handleSelect = (index: number) => {
    if (disabled) return
    setSelected(index)
    onAnswer(String(index))
  }

  return (
    <div className="space-y-2">
      {config.options.map((option, i) => (
        <button
          key={i}
          onClick={() => handleSelect(i)}
          disabled={disabled}
          className={`w-full rounded-lg border p-3 text-left text-sm transition-colors ${
            selected === i
              ? "border-primary bg-primary/10 text-foreground"
              : "border-border bg-card hover:border-primary/30 hover:bg-card/80"
          } ${disabled ? "cursor-default opacity-70" : "cursor-pointer"}`}
        >
          <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs font-medium">
            {String.fromCharCode(65 + i)}
          </span>
          {option}
        </button>
      ))}
    </div>
  )
}
