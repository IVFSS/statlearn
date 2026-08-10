import type {
  ExerciseDefinition,
  MCQConfig,
  NumericalConfig,
  ParameterTuneConfig,
  FormulaMatchConfig,
  FillProcedureConfig,
} from "@/types/exercise"

export interface GradeResult {
  correct: boolean
  feedback?: string
}

export function gradeExercise(
  exercise: ExerciseDefinition,
  answer: string
): GradeResult {
  switch (exercise.type) {
    case "mcq":
      return gradeMCQ(exercise.config as MCQConfig, answer)
    case "numerical":
      return gradeNumerical(exercise.config as NumericalConfig, answer)
    case "formula-match":
      return gradeFormulaMatch(exercise.config as FormulaMatchConfig, answer)
    case "fill-procedure":
      return gradeFillProcedure(exercise.config as FillProcedureConfig, answer)
    case "parameter-tune":
      return gradeParameterTune(exercise.config as ParameterTuneConfig, answer)
    default:
      return { correct: false, feedback: "This exercise type is not yet supported." }
  }
}

function gradeMCQ(config: MCQConfig, answer: string): GradeResult {
  const choiceIdx = parseInt(answer, 10)
  if (isNaN(choiceIdx) || choiceIdx < 0 || choiceIdx >= config.options.length) {
    return { correct: false, feedback: "Invalid choice." }
  }
  const correct = choiceIdx === config.correctIndex
  const feedback = correct
    ? "Correct!"
    : config.distractorExplanations?.[choiceIdx] ?? "Incorrect."
  return { correct, feedback }
}

function gradeNumerical(config: NumericalConfig, answer: string): GradeResult {
  const trimmed = answer.replace(/\s/g, "")
  const parsed = parseFloat(trimmed)
  if (isNaN(parsed)) {
    return { correct: false, feedback: "Please enter a valid number." }
  }
  const diff = Math.abs(parsed - config.correctValue)
  const tol = config.tolerance ?? 0.001
  if (diff <= tol) {
    return { correct: true, feedback: "Correct!" }
  }
  return { correct: false, feedback: `Expected ${config.correctValue} (within ±${tol}).` }
}

function gradeFormulaMatch(config: FormulaMatchConfig, answer: string): GradeResult {
  const correct = answer === config.correctId
  return {
    correct,
    feedback: correct ? "Correct formula!" : "That's not the right formula for this scenario."
  }
}

function gradeFillProcedure(config: FillProcedureConfig, answer: string): GradeResult {
  try {
    const answers: string[] = JSON.parse(answer)
    const correctCount = config.steps.filter((step, i) => {
      const accepted = step.acceptedAnswers ?? [step.correctAnswer]
      return accepted.some(a =>
        a.toLowerCase().trim() === (answers[i] ?? "").toLowerCase().trim()
      )
    }).length
    const total = config.steps.length
    if (correctCount === total) {
      return { correct: true, feedback: "All steps correct!" }
    }
    return {
      correct: false,
      feedback: `${correctCount}/${total} steps correct. Review the remaining steps.`
    }
  } catch {
    return { correct: false, feedback: "Invalid answer format." }
  }
}

function gradeParameterTune(config: ParameterTuneConfig, answer: string): GradeResult {
  try {
    const values: Record<string, number> = JSON.parse(answer)
    if (!/^[\d\s+\-*/().,%<>=!&|?:eE]+$/.test(config.validationExpression.replace(/p\.\w+/g, "").replace(/Math\.\w+/g, ""))) {
      return { correct: false, feedback: "Invalid expression." }
    }
    const fn = new Function("p", `return ${config.validationExpression}`)
    const valid = fn(values)
    return {
      correct: !!valid,
      feedback: valid ? "Parameters match the target!" : "Adjust the parameters — you're close."
    }
  } catch {
    return { correct: false, feedback: "Invalid parameter values." }
  }
}

