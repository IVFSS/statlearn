"use client"

import { useState } from "react"
import type { ExerciseDefinition, ExerciseResult } from "@/types/exercise"
import { gradeExercise } from "@/lib/domain/exercises/grader"
import { ExerciseMCQ } from "./exercise-mcq"
import { ExerciseNumerical } from "./exercise-numerical"
import { ExerciseFormulaMatch } from "./exercise-formula-match"
import { ExerciseFillProcedure } from "./exercise-fill-procedure"
import type { MCQConfig, NumericalConfig, FormulaMatchConfig, FillProcedureConfig } from "@/types/exercise"

interface Props {
  exercise: ExerciseDefinition
  attemptNumber: number
  onResult: (result: ExerciseResult) => void
}

export function ExerciseContainer({ exercise, attemptNumber, onResult }: Props) {
  const [answered, setAnswered] = useState(false)
  const [lastResult, setLastResult] = useState<{ correct: boolean; feedback?: string } | null>(null)
  const [hintLevel, setHintLevel] = useState(0)

  const handleAnswer = (answer: string) => {
    const result = gradeExercise(exercise, answer)
    setAnswered(true)
    setLastResult(result)

    onResult({
      exerciseId: exercise.id,
      attempt: attemptNumber,
      correct: result.correct,
      answerGiven: answer,
      xpEarned: result.correct ? (attemptNumber === 1 ? 100 : attemptNumber === 2 ? 50 : 25) : 0,
    })
  }

  const handleTryAgain = () => {
    setAnswered(false)
    setLastResult(null)
  }

  const visibleHints = exercise.hints.filter((h) => h.level <= hintLevel)

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between">
        <h4 className="text-sm font-semibold">{exercise.questionText}</h4>
        <div className="flex gap-1">
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {exercise.difficulty === 1 ? "Easy" : exercise.difficulty === 2 ? "Medium" : "Hard"}
          </span>
        </div>
      </div>

      {exercise.topicTags.length > 0 && (
        <div className="mt-2 flex gap-1.5">
          {exercise.topicTags.map((tag) => (
            <span key={tag} className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4">
        {exercise.type === "mcq" && (
          <ExerciseMCQ
            config={exercise.config as MCQConfig}
            onAnswer={handleAnswer}
            disabled={answered}
          />
        )}
        {exercise.type === "numerical" && (
          <ExerciseNumerical
            config={exercise.config as NumericalConfig}
            onAnswer={handleAnswer}
            disabled={answered}
          />
        )}
        {exercise.type === "formula-match" && (
          <ExerciseFormulaMatch
            config={exercise.config as FormulaMatchConfig}
            onAnswer={handleAnswer}
            disabled={answered}
          />
        )}
        {exercise.type === "fill-procedure" && (
          <ExerciseFillProcedure
            config={exercise.config as FillProcedureConfig}
            onAnswer={handleAnswer}
            disabled={answered}
          />
        )}
        {!["mcq", "numerical", "formula-match", "fill-procedure"].includes(exercise.type) && (
          <p className="text-sm text-muted-foreground">This exercise type is not yet interactive.</p>
        )}
      </div>

      {lastResult && (
        <div className={`mt-4 rounded-lg p-3 text-sm ${lastResult.correct ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
          <p className="font-medium">{lastResult.correct ? "Correct!" : "Incorrect"}</p>
          {lastResult.feedback && <p className="mt-1 text-xs opacity-80">{lastResult.feedback}</p>}
          {lastResult.correct ? (
            <p className="mt-1 text-xs">{exercise.explanationCorrect}</p>
          ) : (
            exercise.explanationIncorrect && <p className="mt-1 text-xs">{exercise.explanationIncorrect}</p>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        {!answered && hintLevel < exercise.hints.length && (
          <button
            onClick={() => setHintLevel((l) => l + 1)}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            Hint ({hintLevel}/{exercise.hints.length})
          </button>
        )}
        {answered && !lastResult?.correct && (
          <button
            onClick={handleTryAgain}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            Try Again
          </button>
        )}
      </div>

      {visibleHints.length > 0 && (
        <div className="mt-3 space-y-1">
          {visibleHints.map((hint, i) => (
            <div key={i} className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              Hint {hint.level}: {hint.text}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
