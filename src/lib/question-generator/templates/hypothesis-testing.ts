import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const hypothesisTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 2, generate: () => {
    const pval = round2(0.001 * randInt(1, 99))
    return {
      id: `gen-ht-pval-${genId()}`, type: "mcq", topic: "hypothesis-testing", difficulty: 2,
      question: `p-value = ${pval}, α = 0.05. What is the decision?`,
      options: ["Reject the null hypothesis", "Fail to reject the null hypothesis", "Accept the null hypothesis", "Cannot determine"],
      correctAnswer: pval < 0.05 ? "Reject the null hypothesis" : "Fail to reject the null hypothesis",
      explanation: `p = ${pval} ${pval < 0.05 ? "<" : "≥"} 0.05, so ${pval < 0.05 ? "reject" : "fail to reject"} H₀.`,
    }
  }},
  { topic: "hypothesis-testing", difficulty: 2, generate: () => {
    const alpha1 = round2(0.01 * randInt(1, 5)), alpha2 = round2(alpha1 * randInt(2, 5))
    return {
      id: `gen-ht-alpha-${genId()}`, type: "mcq", topic: "hypothesis-testing", difficulty: 2,
      question: `If you increase the significance level from α = ${alpha1} to α = ${alpha2}, what happens to Type I and Type II errors?`,
      options: ["Type I increases, Type II decreases", "Type I decreases, Type II increases", "Both increase", "Both decrease"],
      correctAnswer: "Type I increases, Type II decreases",
      explanation: `Larger α (${alpha2} > ${alpha1}) makes it easier to reject H₀, increasing false positives (Type I) but reducing false negatives (Type II).`,
    }
  }},
  { topic: "hypothesis-testing", difficulty: 1, generate: () => {
    const contexts = [
      { context: "a new drug", parameter: "mean recovery time" },
      { context: "a teaching method", parameter: "average test score" },
      { context: "a manufacturing process", parameter: "mean defect rate" },
    ]
    const c = contexts[randInt(0, contexts.length - 1)]
    return {
      id: `gen-ht-def-${genId()}`, type: "mcq", topic: "hypothesis-testing", difficulty: 1,
      question: `A researcher tests whether ${c.context} affects ${c.parameter}. What is the null hypothesis?`,
      options: ["H₀: The treatment has no effect on the parameter", "H₀: The treatment has a positive effect", "H₀: The treatment has a negative effect", "H₀: The parameter is zero"],
      correctAnswer: "H₀: The treatment has no effect on the parameter",
      explanation: "H₀ always states no effect or no difference — the default assumption.",
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const hypothesisHardTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 3, generate: () => {
    const n = randInt(5, 10)
    return {
      id: `gen-ht-hard-power-${genId()}`, type: "mcq", topic: "hypothesis-testing", difficulty: 3,
      question: `A study has n=${n} per group, α=0.05. Increasing sample size to 4n will:`,
      options: [
        "Decrease Type I error",
        "Decrease Type II error (increase power)",
        "Increase Type I error",
        "No effect on errors",
      ],
      correctAnswer: "Decrease Type II error (increase power)",
      explanation: "Larger n increases power (decreases Type II error) while keeping α constant.",
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const hypothesisCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 2, generate: () => {
    const mu = randInt(95, 105)
    const sigma = randInt(5, 15)
    const lo = mu - 3 * sigma, hi = mu + 3 * sigma
    return {
      id: `gen-cs-hyp-${genId()}`, type: "case-study", topic: "hypothesis-testing", difficulty: 2,
      question: "Interpret the hypothesis test results for the manufacturing process.",
      explanation: "Interpreting a two-tailed z-test using a null distribution chart.",
      scenario: `A factory claims their light bulbs last ${mu} hours on average (σ = ${sigma}). A quality inspector tests H₀: μ = ${mu} vs H₁: μ ≠ ${mu} and obtains a test statistic. The distribution below shows the null distribution.`,
      subQuestions: [
        { id: "cs-h1", question: "What type of test is this?", type: "mcq",
          options: ["Two-tailed z-test", "Left-tailed z-test", "Right-tailed t-test", "Two-tailed t-test"],
          correctAnswer: "Two-tailed z-test", explanation: "H₁ uses ≠, so it's two-tailed. Known σ means z-test." },
        { id: "cs-h2", question: "At α = 0.05, what are the critical values?", type: "mcq",
          options: ["±1.96", "±1.645", "±2.576", "±2.33"],
          correctAnswer: "±1.96", explanation: "For a two-tailed z-test at α = 0.05, critical values are ±1.96." },
        { id: "cs-h3", question: "If the test statistic is 2.15, what is the decision?", type: "mcq",
          options: ["Reject H₀", "Fail to reject H₀", "Accept H₀", "Cannot determine"],
          correctAnswer: "Reject H₀", explanation: "|2.15| > 1.96, so we reject H₀." },
      ],
      chartConfig: {
        type: "distribution", title: "Null Distribution N(μ₀, σ)",
        parameters: { mu, sigma },
        shadedRegion: { from: mu - 2 * sigma, to: mu - 1.96 * sigma },
      },
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const hypothesisFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-ht-${genId()}`, type: "formula-match", topic: "hypothesis-testing", difficulty: 2,
      question: "Which formula gives the z-test statistic for a population mean (σ known)?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "z = (x̄ - μ₀) / (σ/√n)" },
        { id: "fm2", label: "B", latex: "z = (x̄ - μ₀) / (s/√n)" },
        { id: "fm3", label: "C", latex: "z = (x̄ - μ₀) × σ/√n" },
        { id: "fm4", label: "D", latex: "z = (μ₀ - x̄) / σ" },
      ],
      correctAnswer: "fm1",
      explanation: "z = (x̄ - μ₀) / (σ/√n) when σ is known.",
    }
  }},
]

// ─── Work Showing ──────────────────────────────────────────────────────
export const hypothesisWorkShowingTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 3, generate: () => {
    const mu0 = randInt(40, 80), xbar = mu0 + randInt(-10, 10), s = randInt(5, 20), n = randInt(20, 40)
    const t = round2((xbar - mu0) / (s / Math.sqrt(n)))
    return {
      id: `gen-ws-ht-${genId()}`, type: "work-showing", topic: "hypothesis-testing", difficulty: 3,
      question: `Test H₀: μ = ${mu0} vs Hₐ: μ ≠ ${mu0}. x̄ = ${xbar}, s = ${s}, n = ${n}, α = 0.05. Show your work and state the conclusion.`,
      correctAnswer: t,
      explanation: `t = (${xbar} - ${mu0}) / (${s}/√${n}) = ${t}. Compare to critical value ±2.045 (df=${n-1}).`,
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const hypothesisMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-ht-${genId()}`, type: "multi-select", topic: "hypothesis-testing", difficulty: 2,
      question: "Which factors increase the power of a hypothesis test? (Select all that apply)",
      options: [
        "Larger sample size",
        "Larger significance level α",
        "Larger effect size",
        "Smaller sample size",
        "Smaller α",
      ],
      correctAnswer: "Larger sample size, Larger significance level α, Larger effect size",
      explanation: "Power increases with larger n, larger α, and larger effect size.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const hypothesisTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "hypothesis-testing", difficulty: 1, generate: () => {
    const statements = [
      { statement: "The null hypothesis usually states there is no effect or no difference.", answer: "True", explanation: "H₀ is the default assumption of no effect. We test against it." },
      { statement: "A Type I error is failing to reject a false null hypothesis.", answer: "False", explanation: "Type I error = rejecting H₀ when it's true (false positive). Type II error = failing to reject a false H₀ (false negative)." },
      { statement: "Increasing α increases the probability of Type I error.", answer: "True", explanation: "α is the probability of Type I error. Larger α means more frequent false rejections." },
      { statement: "The p-value is the probability that H₀ is true.", answer: "False", explanation: "The p-value is P(data | H₀), not P(H₀ | data). It measures how extreme the data is assuming H₀ is true." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-ht-${genId()}`, type: "true-false", topic: "hypothesis-testing", difficulty: 1,
      question: s.statement,
      correctAnswer: s.answer,
      explanation: s.explanation,
    }
  }},
]
