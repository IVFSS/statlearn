export interface FormulaGroup {
  topic: string
  label: string
  formulas: { name: string; latex: string }[]
}

export const FORMULA_REFERENCE: FormulaGroup[] = [
  {
    topic: "probability-basics",
    label: "Probability",
    formulas: [
      { name: "Addition rule", latex: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)" },
      { name: "Multiplication (independent)", latex: "P(A ∩ B) = P(A) · P(B)" },
      { name: "Conditional", latex: "P(A|B) = P(A ∩ B) / P(B)" },
      { name: "Bayes' theorem", latex: "P(A|B) = P(B|A) · P(A) / P(B)" },
      { name: "Complement", latex: "P(A') = 1 − P(A)" },
    ],
  },
  {
    topic: "distributions",
    label: "Distributions",
    formulas: [
      { name: "Binomial", latex: "P(X = k) = C(n,k) · p^k · (1−p)^(n−k)" },
      { name: "Binomial mean / var", latex: "μ = np, σ² = np(1−p)" },
      { name: "Normal z-score", latex: "z = (x − μ) / σ" },
      { name: "Poisson", latex: "P(X = k) = e^(−λ) · λ^k / k!" },
    ],
  },
  {
    topic: "sampling",
    label: "Sampling & CLT",
    formulas: [
      { name: "Standard error", latex: "SE = σ / √n" },
      { name: "CLT", latex: "x̄ ~ N(μ, σ/√n) for large n" },
    ],
  },
  {
    topic: "confidence-intervals",
    label: "Confidence Intervals",
    formulas: [
      { name: "CI (σ known)", latex: "x̄ ± z* · σ/√n" },
      { name: "CI (σ unknown)", latex: "x̄ ± t* · s/√n" },
      { name: "Margin of error", latex: "E = z* · σ/√n" },
      { name: "Sample size", latex: "n = (z* · σ / E)²" },
    ],
  },
  {
    topic: "hypothesis-testing",
    label: "Hypothesis Testing",
    formulas: [
      { name: "z-test statistic", latex: "z = (x̄ − μ₀) / (σ/√n)" },
      { name: "t-test statistic", latex: "t = (x̄ − μ₀) / (s/√n)" },
      { name: "Power", latex: "Power = 1 − β" },
    ],
  },
  {
    topic: "one-sample-tests",
    label: "One-Sample Tests",
    formulas: [
      { name: "t-statistic", latex: "t = (x̄ − μ₀) / (s/√n)" },
      { name: "df", latex: "df = n − 1" },
    ],
  },
  {
    topic: "two-sample-tests",
    label: "Two-Sample Tests",
    formulas: [
      { name: "t-statistic (independent)", latex: "t = (x̄₁ − x̄₂) / √(s₁²/n₁ + s₂²/n₂)" },
      { name: "df (Welch)", latex: "df ≈ (s₁²/n₁ + s₂²/n₂)² / [(s₁²/n₁)²/(n₁−1) + (s₂²/n₂)²/(n₂−1)]" },
      { name: "Paired t-test", latex: "t = d̄ / (s_d / √n)" },
    ],
  },
  {
    topic: "anova",
    label: "ANOVA",
    formulas: [
      { name: "F-statistic", latex: "F = MSB / MSW" },
      { name: "MSB", latex: "MSB = SSB / (k − 1)" },
      { name: "MSW", latex: "MSW = SSW / (N − k)" },
      { name: "SS total", latex: "SST = SSB + SSW" },
    ],
  },
  {
    topic: "chi-square",
    label: "Chi-Square",
    formulas: [
      { name: "Expected count", latex: "E = (row total × column total) / grand total" },
      { name: "χ² statistic", latex: "χ² = Σ (O − E)² / E" },
      { name: "df (independence)", latex: "df = (r − 1)(c − 1)" },
    ],
  },
  {
    topic: "correlation",
    label: "Correlation",
    formulas: [
      { name: "Pearson r", latex: "r = Σ(xᵢ − x̄)(yᵢ − ȳ) / √[Σ(xᵢ − x̄)² · Σ(yᵢ − ȳ)²]" },
      { name: "R²", latex: "R² = r²" },
    ],
  },
  {
    topic: "simple-regression",
    label: "Simple Regression",
    formulas: [
      { name: "Regression line", latex: "ŷ = β̂₀ + β̂₁x" },
      { name: "Slope", latex: "β̂₁ = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)²" },
      { name: "Intercept", latex: "β̂₀ = ȳ − β̂₁x̄" },
      { name: "R²", latex: "R² = 1 − SSE/SST" },
    ],
  },
  {
    topic: "multiple-regression",
    label: "Multiple Regression",
    formulas: [
      { name: "Model", latex: "ŷ = β₀ + β₁x₁ + β₂x₂ + ... + βₖxₖ" },
      { name: "Adjusted R²", latex: "R²_adj = 1 − [(1 − R²)(n − 1) / (n − k − 1)]" },
    ],
  },
]

export function getFormulasForTopics(topics: string[]): FormulaGroup[] {
  return FORMULA_REFERENCE.filter((g) => topics.includes(g.topic))
}
