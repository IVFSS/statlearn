"use client"

import { useState } from "react"
import { useProgress } from "@/hooks/use-progress"
import { CheckCircle2, XCircle } from "lucide-react"

interface MiniExerciseProps {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  lessonSlug: string
  exerciseId: string
}

export function MiniExercise({
  question,
  options,
  correctIndex,
  explanation,
  lessonSlug,
  exerciseId,
}: MiniExerciseProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const { recordExerciseAttempt } = useProgress()

  const handleSubmit = async () => {
    if (selected === null) return
    setSubmitted(true)
    const correct = selected === correctIndex
    const xp = correct ? 10 : 0
    setXpEarned(xp)
    await recordExerciseAttempt(lessonSlug, exerciseId, 1, correct, String(selected), xp)
  }

  const isCorrect = selected === correctIndex

  return (
    <div className="my-8 border border-border/50 p-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Check your understanding</p>

      <p className="text-sm font-medium mb-5">{question}</p>

      <div className="space-y-2">
        {options.map((option, i) => (
          <button
            key={i}
            type="button"
            onClick={() => !submitted && setSelected(i)}
            disabled={submitted}
            className={`w-full text-left border border-border/50 px-4 py-3 text-sm transition-colors ${
              submitted
                ? i === correctIndex
                  ? "border-foreground bg-foreground text-background"
                  : i === selected && !isCorrect
                  ? "border-muted-foreground bg-muted text-muted-foreground"
                  : "bg-muted/30 text-muted-foreground"
                : selected === i
                ? "border-foreground bg-foreground text-background"
                : "hover:bg-muted/50"
            }`}
          >
            <span className="font-medium mr-2">{String.fromCharCode(65 + i)}.</span>
            {option}
            {submitted && i === correctIndex && <CheckCircle2 className="inline size-3.5 ml-2" />}
            {submitted && i === selected && !isCorrect && <XCircle className="inline size-3.5 ml-2" />}
          </button>
        ))}
      </div>

      {!submitted && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={selected === null}
          className="mt-5 bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-widest"
        >
          Check Answer
        </button>
      )}

      {submitted && (
        <div className={`mt-5 border border-border/50 p-4 text-sm ${
          isCorrect ? "bg-foreground/5" : "bg-muted/30"
        }`}>
          <p className="font-medium">{isCorrect ? "Correct." : "Not quite."}</p>
          <p className="mt-1 text-muted-foreground">{explanation}</p>
          {xpEarned > 0 && <p className="mt-2 text-xs text-muted-foreground uppercase tracking-widest">+{xpEarned} XP</p>}
        </div>
      )}
    </div>
  )
}
