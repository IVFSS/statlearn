import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const oneSampleTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 2, generate: () => {
    const mu0 = randInt(40, 100), xbar = mu0 + randInt(-10, 10), s = randInt(5, 20), n = randInt(16, 40)
    const t = round2((xbar - mu0) / (s / Math.sqrt(n)))
    return {
      id: `gen-1s-tstat-${genId()}`, type: "numerical", topic: "one-sample-tests", difficulty: 2,
      question: `x̄=${xbar}, s=${s}, n=${n}. H₀: μ=${mu0}. What is the t-statistic? (Round to 2 decimal places)`,
      correctAnswer: t,
      explanation: `t = (${xbar} - ${mu0}) / (${s}/√${n}) = ${t}.`,
    }
  }},
  { topic: "one-sample-tests", difficulty: 2, generate: () => {
    const scenarios = [
      { context: "testing a machine's calibration", sigma: "known" },
      { context: "estimating average blood pressure", sigma: "unknown" },
      { context: "checking if a coin is fair", sigma: "known" },
    ]
    const s = scenarios[randInt(0, scenarios.length - 1)]
    return {
      id: `gen-1s-when-${genId()}`, type: "mcq", topic: "one-sample-tests", difficulty: 2,
      question: `You are ${s.context} and σ is ${s.sigma}. Which test should you use?`,
      options: s.sigma === "unknown"
        ? ["One-sample t-test", "One-sample z-test", "Two-sample t-test", "Chi-square test"]
        : ["One-sample z-test", "One-sample t-test", "Two-sample t-test", "Chi-square test"],
      correctAnswer: s.sigma === "unknown" ? "One-sample t-test" : "One-sample z-test",
      explanation: `Use z-test when σ is known, t-test when σ is unknown.`,
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const oneSampleHardTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 3, generate: () => {
    const mu0 = randInt(50, 100), xbar = mu0 + randInt(-8, 8), s = randInt(5, 15), n = randInt(10, 25)
    const t = round2((xbar - mu0) / (s / Math.sqrt(n)))
    return {
      id: `gen-1s-hard-${genId()}`, type: "numerical", topic: "one-sample-tests", difficulty: 3,
      question: `x̄=${xbar}, s=${s}, n=${n}. H₀: μ=${mu0} (two-tailed, α=0.05). What is the t-statistic? (Round to 2 decimal places)`,
      correctAnswer: round2((xbar - mu0) / (s / Math.sqrt(n))),
      explanation: `t = (${xbar} - ${mu0}) / (${s}/√${n}) = ${t}. With df=${n-1}, compare to critical value.`,
    }
  }},
]

// ─── Expansion (difficulty: 1) ─────────────────────────────────────────
export const oneSampleExpansionTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 1, generate: () => {
    const contexts = [
      { desc: "whether the average reaction time differs from 250 ms", correct: "Two-tailed test (μ ≠ 250)" },
      { desc: "whether the mean weight is greater than 500 g", correct: "Right-tailed test (μ > 500)" },
      { desc: "whether the average score is less than 75", correct: "Left-tailed test (μ < 75)" },
    ]
    const c = contexts[randInt(0, contexts.length - 1)]
    return {
      id: `gen-1s-d1-${genId()}`, type: "mcq", topic: "one-sample-tests", difficulty: 1,
      question: `A researcher wants to test ${c.desc}. Which alternative hypothesis is correct?`,
      options: ["Two-tailed test (μ ≠ 250)", "Right-tailed test (μ > 500)", "Left-tailed test (μ < 75)", "Cannot determine"],
      correctAnswer: c.correct,
      explanation: "The alternative hypothesis reflects the research question: two-tailed for 'differs from', right-tailed for 'greater than', left-tailed for 'less than'.",
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const oneSampleEquationTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 2, generate: () => {
    const mu0 = randInt(40, 80), xbar = mu0 + randInt(-8, 8), s = randInt(5, 15), n = randInt(16, 40)
    const se = round2(s / Math.sqrt(n))
    const t = round2((xbar - mu0) / se)
    return {
      id: `gen-eq-1s-${genId()}`, type: "equation", topic: "one-sample-tests", difficulty: 2,
      question: `Test H₀: μ = ${mu0}. x̄ = ${xbar}, s = ${s}, n = ${n}. Calculate the t-statistic.`,
      explanation: "t = (x̄ - μ₀) / (s/√n).",
      steps: [
        { label: "Find SE = s/√n", hint: `SE = ${s}/√${n}`, correctAnswer: se },
        { label: "Calculate t = (x̄ - μ₀)/SE", hint: `t = (${xbar} - ${mu0}) / ${se}`, correctAnswer: t },
      ],
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const oneSampleFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-1s-${genId()}`, type: "formula-match", topic: "one-sample-tests", difficulty: 2,
      question: "Which formula gives the t-statistic for a one-sample test?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "t = (x̄ - μ₀) / (s/√n)" },
        { id: "fm2", label: "B", latex: "t = (x̄ - μ₀) × s/√n" },
        { id: "fm3", label: "C", latex: "t = (μ₀ - x̄) / (s × √n)" },
        { id: "fm4", label: "D", latex: "t = x̄ / (s/√n)" },
      ],
      correctAnswer: "fm1",
      explanation: "t = (x̄ - μ₀) / (s/√n). The numerator is the deviation from H₀, the denominator is the standard error.",
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const oneSampleMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-1s-${genId()}`, type: "multi-select", topic: "one-sample-tests", difficulty: 2,
      question: "Which are valid reasons to use a t-test instead of a z-test? (Select all that apply)",
      options: [
        "Population standard deviation is unknown",
        "Sample size is small",
        "Population is not normally distributed",
        "Sample is random",
        "Data is continuous",
      ],
      correctAnswer: "Population standard deviation is unknown, Sample size is small",
      explanation: "t-test is used when σ is unknown (we estimate with s) and/or n is small. Non-normality is a problem for both tests; randomness and continuous data are general assumptions.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const oneSampleTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 1, generate: () => {
    const statements = [
      { statement: "A one-sample t-test is used when the population standard deviation is unknown.", answer: "True", explanation: "When σ is unknown, we use s (sample std dev) and the t-distribution instead of z." },
      { statement: "The t-statistic follows a normal distribution.", answer: "False", explanation: "The t-statistic follows a t-distribution with n-1 degrees of freedom, which has heavier tails than normal." },
      { statement: "A larger p-value provides stronger evidence against the null hypothesis.", answer: "False", explanation: "A smaller p-value provides stronger evidence against H₀. Large p-values suggest the data is consistent with H₀." },
      { statement: "Increasing the significance level α makes it harder to reject H₀.", answer: "False", explanation: "Larger α means we reject H₀ more easily (lower threshold for p-value)." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-1s-${genId()}`, type: "true-false", topic: "one-sample-tests", difficulty: 1,
      question: s.statement, correctAnswer: s.answer, explanation: s.explanation,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const oneSampleChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "one-sample-tests", difficulty: 2, generate: () => {
    return {
      id: genId("ci-1s"), type: "chart-interpret", topic: "one-sample-tests", difficulty: 2,
      question: "A t-distribution and standard normal distribution are plotted together. At what df does the t-distribution closely approximate the normal?",
      options: [
        "df > 30",
        "df = 1",
        "df = 5",
        "df = 10",
      ],
      correctAnswer: "df > 30",
      explanation: "As df increases, the t-distribution approaches the standard normal. For df > 30, they are nearly indistinguishable.",
      chartConfig: { type: "distribution", title: "t vs Normal", distribution: "normal", parameters: { mu: 0, sigma: 1 } },
    }
  }},
]
