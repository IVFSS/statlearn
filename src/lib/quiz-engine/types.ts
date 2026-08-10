export interface ChartConfig {
  type: "scatter" | "bar" | "distribution" | "box-plot" | "histogram"
  title?: string
  points?: { x: number; y: number }[]
  xLabel?: string
  yLabel?: string
  trendLine?: { slope: number; intercept: number }
  bars?: { label: string; value: number; color?: string }[]
  distribution?: "normal" | "t" | "chi-square" | "f"
  parameters?: Record<string, number>
  shadedRegion?: { from: number; to: number }
  data?: number[]
  datasets?: { label: string; data: number[]; color?: string }[]
}

export interface SubQuestion {
  id: string
  question: string
  type: "mcq" | "numerical" | "formula-match"
  options?: string[]
  correctAnswer: string | number
  explanation: string
  formulaOptions?: { id: string; label: string; latex: string }[]
}

export interface EquationStep {
  label: string
  hint: string
  correctAnswer: string | number
}

export type QuestionType = "mcq" | "numerical" | "formula-match" | "case-study" | "equation" | "work-showing" | "multi-select" | "true-false" | "chart-interpret"

export interface QuizQuestion {
  id: string
  type: QuestionType
  question: string
  options?: string[]
  correctAnswer?: string | number
  explanation: string
  topic: string
  difficulty: 1 | 2 | 3
  formulaOptions?: { id: string; label: string; latex: string }[]
  scenario?: string
  subQuestions?: SubQuestion[]
  steps?: EquationStep[]
  chartConfig?: ChartConfig
}

export interface QuizResult {
  questionId: string
  userAnswer: string
  correct: boolean
  partialScore?: number
  pending?: boolean
  topic?: string
  difficulty?: number
}

export const NUMERICAL_TOLERANCE = 0.05

export type Phase = "setup" | "quiz" | "grading" | "results"

export interface GradingResult {
  questionId: string
  correct: boolean
  feedback: string
}
