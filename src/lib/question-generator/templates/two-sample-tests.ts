import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const twoSampleTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 3, generate: () => {
    const x1 = randInt(60, 90), x2 = randInt(55, 85), s1 = randInt(5, 15), s2 = randInt(5, 15)
    const n1 = randInt(20, 40), n2 = randInt(20, 40)
    const se = round2(Math.sqrt(s1*s1/n1 + s2*s2/n2))
    const t = round2((x1 - x2) / se)
    return {
      id: `gen-2s-tstat-${genId()}`, type: "numerical", topic: "two-sample-tests", difficulty: 3,
      question: `A: x̄₁=${x1}, s₁=${s1}, n₁=${n1}. B: x̄₂=${x2}, s₂=${s2}, n₂=${n2}. What is the t-statistic? (Round to 2 decimal places)`,
      correctAnswer: t,
      explanation: `t = (${x1}-${x2})/√(${s1}²/${n1}+${s2}²/${n2}) = ${t}.`,
    }
  }},
  { topic: "two-sample-tests", difficulty: 1, generate: () => {
    const contexts = [
      { scenario: "blood pressure before and after medication", correct: "Each subject is measured twice (before/after)" },
      { scenario: "test scores from two different classes", correct: "The two groups have different sample sizes" },
      { scenario: "reaction times of left hand vs right hand", correct: "Each subject is measured twice (before/after)" },
    ]
    const c = contexts[randInt(0, contexts.length - 1)]
    return {
      id: `gen-2s-what-${genId()}`, type: "mcq", topic: "two-sample-tests", difficulty: 1,
      question: `You want to compare ${c.scenario}. Which test is most appropriate?`,
      options: ["Paired t-test", "Independent two-sample t-test", "One-sample t-test", "ANOVA"],
      correctAnswer: c.correct,
      explanation: "Paired t-tests analyze the differences within matched pairs or repeated measures.",
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const twoSampleHardTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 3, generate: () => {
    const x1 = randInt(60, 90), x2 = randInt(50, 80)
    const s1 = randInt(5, 15), s2 = randInt(5, 15)
    const n1 = randInt(15, 30), n2 = randInt(15, 30)
    const t = round2((x1 - x2) / Math.sqrt(s1*s1/n1 + s2*s2/n2))
    return {
      id: `gen-2s-hard-${genId()}`, type: "numerical", topic: "two-sample-tests", difficulty: 3,
      question: `A: x̄₁=${x1}, s₁=${s1}, n₁=${n1}. B: x̄₂=${x2}, s₂=${s2}, n₂=${n2}. Unequal variances (Welch). What is t? (Round to 2 decimal places)`,
      correctAnswer: t,
      explanation: `t = (${x1}-${x2})/√(${s1}²/${n1}+${s2}²/${n2}) = ${t}.`,
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const twoSampleCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 2, generate: () => {
    const m1 = randInt(70, 85), m2 = randInt(70, 85)
    const s1 = randInt(8, 15), s2 = randInt(8, 15)
    const n1 = randInt(20, 40), n2 = randInt(20, 40)
    const diff = m1 - m2
    const se = round2(Math.sqrt(s1*s1/n1 + s2*s2/n2))
    const t = round2(diff / se)
    return {
      id: `gen-cs-2samp-${genId()}`, type: "case-study", topic: "two-sample-tests", difficulty: 2,
      question: "Compare test scores between two teaching methods.",
      explanation: "Two-sample t-test comparing group means.",
      scenario: `Method A: n₁=${n1}, x̄₁=${m1}, s₁=${s1}. Method B: n₂=${n2}, x̄₂=${m2}, s₂=${s2}. Difference = ${diff}, SE = ${se}, t-statistic = ${t}.`,
      subQuestions: [
        { id: "cs-2s1", question: "What is the difference in sample means?", type: "numerical",
          correctAnswer: diff, explanation: `x̄₁ - x̄₂ = ${m1} - ${m2} = ${diff}.` },
        { id: "cs-2s2", question: "What does the t-statistic tell us?", type: "mcq",
          options: [`The difference is ${Math.abs(t)} standard errors from 0`, "The p-value is 0.05", "The means are equal", "The sample sizes are too small"],
          correctAnswer: `The difference is ${Math.abs(t)} standard errors from 0`, explanation: `t = diff/SE measures how far the observed difference is from 0 in SE units.` },
        { id: "cs-2s3", question: "If |t| = 2.3 and critical value = 1.96, what do we conclude?", type: "mcq",
          options: ["Reject H₀ — methods differ significantly", "Fail to reject H₀", "The means are identical", "Need more data"],
          correctAnswer: "Reject H₀ — methods differ significantly", explanation: "|t| > critical value → reject H₀ at α = 0.05." },
      ],
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const twoSampleFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-2s-${genId()}`, type: "formula-match", topic: "two-sample-tests", difficulty: 2,
      question: "Which formula gives the standard error for Welch's two-sample t-test?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "SE = √(s₁²/n₁ + s₂²/n₂)" },
        { id: "fm2", label: "B", latex: "SE = √(s₁² + s₂²)" },
        { id: "fm3", label: "C", latex: "SE = (s₁ + s₂) / √(n₁ + n₂)" },
        { id: "fm4", label: "D", latex: "SE = s_p × √(1/n₁ + 1/n₂)" },
      ],
      correctAnswer: "fm1",
      explanation: "Welch's SE = √(s₁²/n₁ + s₂²/n₂) does not assume equal variances. Option D is for the pooled version.",
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const twoSampleEquationTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 2, generate: () => {
    const x1 = randInt(60, 90), x2 = randInt(50, 80)
    const s1 = randInt(5, 15), s2 = randInt(5, 15)
    const n1 = randInt(15, 30), n2 = randInt(15, 30)
    const se = round2(Math.sqrt(s1*s1/n1 + s2*s2/n2))
    const t = round2((x1 - x2) / se)
    return {
      id: `gen-eq-2s-${genId()}`, type: "equation", topic: "two-sample-tests", difficulty: 2,
      question: `A: x̄₁=${x1}, s₁=${s1}, n₁=${n1}. B: x̄₂=${x2}, s₂=${s2}, n₂=${n2}. Compute the t-statistic (Welch).`,
      explanation: "Step 1: Compute SE. Step 2: Compute t = (x̄₁ - x̄₂)/SE.",
      steps: [
        { label: "SE = √(s₁²/n₁ + s₂²/n₂)", hint: `SE = √(${s1}²/${n1} + ${s2}²/${n2})`, correctAnswer: se },
        { label: "t = (x̄₁ - x̄₂)/SE", hint: `t = (${x1} - ${x2}) / ${se}`, correctAnswer: t },
      ],
    }
  }},
]

// ─── Work Showing ──────────────────────────────────────────────────────
export const twoSampleWorkShowingTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 3, generate: () => {
    const x1 = randInt(60, 90), x2 = randInt(50, 80)
    const s1 = randInt(5, 15), s2 = randInt(5, 15)
    const n1 = randInt(15, 30), n2 = randInt(15, 30)
    const se = round2(Math.sqrt(s1*s1/n1 + s2*s2/n2))
    const t = round2((x1 - x2) / se)
    return {
      id: `gen-ws-2s-${genId()}`, type: "work-showing", topic: "two-sample-tests", difficulty: 3,
      question: `A: x̄₁=${x1}, s₁=${s1}, n₁=${n1}. B: x̄₂=${x2}, s₂=${s2}, n₂=${n2}. Perform Welch's t-test: compute SE, t, and interpret.`,
      correctAnswer: t,
      explanation: `SE = √(${s1}²/${n1} + ${s2}²/${n2}) = ${se}. t = (${x1}-${x2})/${se} = ${t}. Compare to critical t-value with Welch df.`,
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const twoSampleMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-2s-${genId()}`, type: "multi-select", topic: "two-sample-tests", difficulty: 2,
      question: "Which are assumptions of the independent two-sample t-test? (Select all that apply)",
      options: [
        "Independence within and between groups",
        "Normality in both populations",
        "Equal sample sizes",
        "Continuous outcome variable",
        "Equal variances (for pooled version)",
      ],
      correctAnswer: "Independence within and between groups, Normality in both populations, Continuous outcome variable",
      explanation: "Required: independence, normality, continuous data. Equal sample sizes are not required. Equal variances is only for the pooled version (not Welch's).",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const twoSampleTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 1, generate: () => {
    const statements = [
      { statement: "An independent two-sample t-test compares means from two unrelated groups.", answer: "True", explanation: "Independent samples come from different individuals with no pairing between groups." },
      { statement: "A paired t-test and an independent t-test use the same formula.", answer: "False", explanation: "Paired t-test analyzes differences within pairs (one-sample on differences). Independent t-test uses two-sample formula with pooled or Welch variance." },
      { statement: "Welch's t-test assumes equal variances between groups.", answer: "False", explanation: "Welch's t-test does NOT assume equal variances. It adjusts the degrees of freedom to account for unequal variances." },
      { statement: "If two samples have equal means, the t-statistic is zero.", answer: "True", explanation: "t = (x̄₁ - x̄₂) / SE. If x̄₁ = x̄₂, the numerator is zero, so t = 0." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-2s-${genId()}`, type: "true-false", topic: "two-sample-tests", difficulty: 1,
      question: s.statement, correctAnswer: s.answer, explanation: s.explanation,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const twoSampleChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "two-sample-tests", difficulty: 2, generate: () => {
    const x1 = randInt(60, 80), x2 = randInt(50, 70)
    return {
      id: genId("ci-2s"), type: "chart-interpret", topic: "two-sample-tests", difficulty: 2,
      question: "Two group means are shown with their 95% confidence intervals. If the intervals overlap, what can we conclude?",
      options: [
        "The difference may or may not be statistically significant",
        "The difference is definitely not significant",
        "The difference is definitely significant",
        "We need the exact p-value",
      ],
      correctAnswer: "The difference may or may not be statistically significant",
      explanation: "Overlapping CIs don't guarantee non-significance. The CI for the difference is narrower than individual CIs. A formal test is needed.",
      chartConfig: { type: "distribution", title: `Group A (μ=${x1}) vs Group B (μ=${x2})`, distribution: "normal", parameters: { mu: x1, sigma: 10 } },
    }
  }},
]
