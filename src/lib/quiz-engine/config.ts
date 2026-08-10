export type { ChartConfig, SubQuestion, EquationStep, QuestionType, QuizQuestion, QuizResult, Phase, GradingResult } from "./types"
export { NUMERICAL_TOLERANCE } from "./types"

export const DEFAULT_NUM_QUESTIONS = 10
export const MIN_NUM_QUESTIONS = 1
export const MAX_NUM_QUESTIONS = 20

export const TOPICS = [
  { id: "distributions", label: "Distributions", category: "Probability", description: "Normal, t, chi-square, F, binomial distributions" },
  { id: "sampling", label: "Sampling & CLT", category: "Inference", description: "Sampling distributions, central limit theorem, standard error" },
  { id: "confidence-intervals", label: "Confidence Intervals", category: "Inference", description: "CI for means and proportions, margin of error" },
  { id: "hypothesis-testing", label: "Hypothesis Testing", category: "Inference", description: "Null/alternative hypotheses, p-values, Type I/II errors" },
  { id: "one-sample-tests", label: "One-Sample Tests", category: "Inference", description: "One-sample z-test and t-test" },
  { id: "two-sample-tests", label: "Two-Sample Tests", category: "Inference", description: "Two-sample t-test, paired t-test" },
  { id: "anova", label: "ANOVA", category: "Inference", description: "One-way ANOVA, F-test, post-hoc tests" },
  { id: "chi-square", label: "Chi-Square", category: "Inference", description: "Chi-square tests for independence and goodness of fit" },
  { id: "non-parametric", label: "Non-Parametric", category: "Inference", description: "Mann-Whitney, Wilcoxon, Kruskal-Wallis tests" },
  { id: "simple-regression", label: "Simple Regression", category: "Regression", description: "Simple linear regression, OLS, R-squared" },
]

export const DIFFICULTIES = [
  { value: 1, label: "Easy" },
  { value: 2, label: "Medium" },
  { value: 3, label: "Hard" },
]

export const TOPIC_LABELS: Record<string, string> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t.label])
)

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}
