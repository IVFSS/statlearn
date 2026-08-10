import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const ciTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    const sigma = randInt(5, 20), n = randInt(16, 64), xbar = randInt(40, 100)
    const se = sigma / Math.sqrt(n)
    const me = round2(1.96 * se)
    const lower = round2(xbar - me)
    return {
      id: `gen-ci-lower-${genId()}`, type: "numerical", topic: "confidence-intervals", difficulty: 2,
      question: `95% CI: x̄=${xbar}, σ=${sigma}, n=${n}. What is the lower bound? (Round to 2 decimal places)`,
      correctAnswer: lower,
      explanation: `ME = 1.96 × ${sigma}/√${n} = ${me}. Lower = ${xbar} - ${me} = ${lower}.`,
    }
  }},
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    const sigma = randInt(5, 20), m = randInt(2, 8)
    const n = Math.ceil(Math.pow(1.96 * sigma / m, 2))
    return {
      id: `gen-ci-n-${genId()}`, type: "numerical", topic: "confidence-intervals", difficulty: 2,
      question: `For 95% CI with σ=${sigma} and margin of error ≤ ${m}, what is the minimum n? (Round up to nearest whole number)`,
      correctAnswer: n,
      explanation: `n = (1.96 × ${sigma} / ${m})² = ${n}.`,
    }
  }},
  { topic: "confidence-intervals", difficulty: 1, generate: () => {
    const xbar = randInt(80, 120), sigma = randInt(5, 15), n = randInt(25, 100)
    const z = 1.96
    const me = round2(z * sigma / Math.sqrt(n))
    const lower = round2(xbar - me)
    const upper = round2(xbar + me)
    return {
      id: `gen-ci-known-${genId()}`, type: "numerical", topic: "confidence-intervals", difficulty: 1,
      question: `x̄ = ${xbar}, σ = ${sigma}, n = ${n}. What is the lower bound of the 95% CI? (Round to 2 decimal places)`,
      correctAnswer: lower,
      explanation: `95% CI = ${xbar} ± 1.96 × ${sigma}/√${n} = ${xbar} ± ${me} = [${lower}, ${upper}].`,
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const ciHardTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 3, generate: () => {
    const xbar = randInt(80, 120), s = randInt(5, 15), n = randInt(10, 25)
    const tCrit = 2.262
    const se = round2(s / Math.sqrt(n))
    const me = round2(tCrit * se)
    const lower = round2(xbar - me), upper = round2(xbar + me)
    return {
      id: `gen-ci-d3-${genId()}`, type: "numerical", topic: "confidence-intervals", difficulty: 3,
      question: `x̄=${xbar}, s=${s}, n=${n} (σ unknown). What is the lower bound of the 95% t-interval? (Round to 2 decimal places)`,
      correctAnswer: lower,
      explanation: `SE = ${s}/√${n} = ${se}. Using t*≈2.262 (df=${n-1}): ME = 2.262 × ${se} = ${me}. Lower = ${xbar} - ${me} = ${lower}.`,
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const ciCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    const mu = randInt(95, 110)
    const sigma = randInt(8, 20)
    const n = randInt(25, 50)
    const se = round2(sigma / Math.sqrt(n))
    const margin = round2(1.96 * se)
    return {
      id: `gen-cs-ci-${genId()}`, type: "case-study", topic: "confidence-intervals", difficulty: 2,
      question: "A quality engineer samples batteries to estimate mean lifespan.",
      explanation: "Interpreting a confidence interval in a manufacturing context.",
      scenario: `A factory samples ${n} batteries from a production line. Sample mean = ${mu} hours, population σ = ${sigma} hours. A 95% CI is calculated: ${mu} ± ${margin} = [${mu - margin}, ${mu + margin}].`,
      subQuestions: [
        { id: "cs-ci1", question: "What does the 95% confidence level mean?", type: "mcq",
          options: ["95% of CIs from repeated samples will contain μ", "There is a 95% probability μ is in this interval", "95% of batteries last within this range", "The sample size is sufficient"],
          correctAnswer: "95% of CIs from repeated samples will contain μ", explanation: "CI interpretation is about the method, not a single interval." },
        { id: "cs-ci2", question: "If the factory claims μ = 105h, is this plausible?", type: "mcq",
          options: ["Yes, 105 is inside the interval", "No, 105 is outside the interval", "Cannot determine from CI", "Need a t-test first"],
          correctAnswer: "Yes, 105 is inside the interval", explanation: `Since ${mu - margin} ≤ 105 ≤ ${mu + margin}, it's a plausible value.` },
        { id: "cs-ci3", question: "What is the margin of error?", type: "numerical",
          correctAnswer: margin, explanation: `ME = z × SE = 1.96 × ${se} = ${margin}.` },
      ],
      chartConfig: {
        type: "distribution", title: `Sampling Distribution of x̄ (SE = ${se})`,
        parameters: { mu, sigma: se },
        shadedRegion: { from: mu - 1.96 * se, to: mu + 1.96 * se },
      },
    }
  }},
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    const xbar = randInt(80, 120), sigma = randInt(5, 15), n = randInt(20, 50)
    const me = round2(1.96 * sigma / Math.sqrt(n))
    return {
      id: `gen-cs-ci2-${genId()}`, type: "case-study", topic: "confidence-intervals", difficulty: 2,
      question: "Interpret the confidence interval for the study results.",
      scenario: `A study measures average test scores: x̄=${xbar}, σ=${sigma}, n=${n}.`,
      subQuestions: [
        { id: "cs-c1", question: "What is the margin of error for a 95% CI?", type: "numerical", correctAnswer: me, explanation: `ME = 1.96 × ${sigma}/√${n} = ${me}.` },
        { id: "cs-c2", question: "What is the 95% CI lower bound?", type: "numerical", correctAnswer: round2(xbar - me), explanation: `Lower = ${xbar} - ${me} = ${round2(xbar - me)}.` },
      ],
      explanation: "CI = x̄ ± ME provides a range likely to contain the true population mean.",
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const ciFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-ci-${genId()}`, type: "formula-match", topic: "confidence-intervals", difficulty: 2,
      question: "Which formula gives the margin of error for a 95% CI when σ is known?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "ME = z* × σ/√n" },
        { id: "fm2", label: "B", latex: "ME = t* × s/√n" },
        { id: "fm3", label: "C", latex: "ME = σ × √n" },
        { id: "fm4", label: "D", latex: "ME = z* × σ × √n" },
      ],
      correctAnswer: "fm1",
      explanation: "When σ is known: ME = z* × σ/√n. For 95% CI, z* = 1.96.",
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const ciEquationTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    const xbar = randInt(80, 120), sigma = randInt(5, 15), n = randInt(25, 50)
    const me = round2(1.96 * sigma / Math.sqrt(n))
    const lower = round2(xbar - me)
    const upper = round2(xbar + me)
    return {
      id: `gen-eq-ci-${genId()}`, type: "equation", topic: "confidence-intervals", difficulty: 2,
      question: `x̄ = ${xbar}, σ = ${sigma}, n = ${n}. Construct a 95% confidence interval.`,
      explanation: "CI = x̄ ± z* × σ/√n.",
      steps: [
        { label: "Find SE = σ/√n", hint: `SE = ${sigma}/√${n}`, correctAnswer: round2(sigma / Math.sqrt(n)) },
        { label: "Find ME = 1.96 × SE", hint: `ME = 1.96 × ${round2(sigma / Math.sqrt(n))}`, correctAnswer: me },
        { label: "Lower bound = x̄ - ME", hint: `${xbar} - ${me}`, correctAnswer: lower },
        { label: "Upper bound = x̄ + ME", hint: `${xbar} + ${me}`, correctAnswer: upper },
      ],
    }
  }},
]

// ─── Work Showing ──────────────────────────────────────────────────────
export const ciWorkShowingTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 3, generate: () => {
    const xbar = randInt(80, 120), s = randInt(5, 15), n = randInt(15, 30)
    const se = round2(s / Math.sqrt(n))
    const me = round2(2.262 * se)
    const lower = round2(xbar - me), upper = round2(xbar + me)
    return {
      id: `gen-ws-ci-${genId()}`, type: "work-showing", topic: "confidence-intervals", difficulty: 3,
      question: `x̄=${xbar}, s=${s}, n=${n}. Construct a 95% t-interval. Show your work: compute SE, find t*, calculate ME, and state the interval.`,
      correctAnswer: `${lower}, ${upper}`,
      explanation: `SE = ${s}/√${n} = ${se}. t*(df=${n-1}) ≈ 2.262. ME = 2.262 × ${se} = ${me}. CI = [${xbar}-${me}, ${xbar}+${me}] = [${lower}, ${upper}].`,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const ciChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    const n = randInt(15, 30), mu = randInt(50, 90), sigma = randInt(8, 15)
    const se = round2(sigma / Math.sqrt(n)), me = round2(1.96 * se)
    return {
      id: genId("ci-ci"), type: "chart-interpret", topic: "confidence-intervals", difficulty: 2,
      question: `A 95% CI for the mean is shown. n = ${n}, σ = ${sigma}. If n doubles to ${n * 2}, what happens?`,
      options: ["The CI narrows", "The CI widens", "The CI stays the same", "It depends on the data"],
      correctAnswer: "The CI narrows", explanation: "SE = σ/√n. Doubling n → SE decreases → margin of error decreases → narrower CI.",
      chartConfig: { type: "distribution", title: "95% Confidence Interval", distribution: "normal", parameters: { mu, sigma: se }, shadedRegion: { from: mu - me, to: mu + me } },
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const ciMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-ci-${genId()}`, type: "multi-select", topic: "confidence-intervals", difficulty: 2,
      question: "Which factors make a confidence interval wider? (Select all that apply)",
      options: [
        "Higher confidence level",
        "Larger sample size",
        "Larger population standard deviation",
        "Smaller margin of error",
        "Lower confidence level",
      ],
      correctAnswer: "Higher confidence level, Larger population standard deviation",
      explanation: "Wider CI: higher confidence → larger z/t critical value; larger σ → larger SE. Larger n makes CI narrower.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const ciTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "confidence-intervals", difficulty: 1, generate: () => {
    const statements = [
      { statement: "A 95% confidence interval means 95% of the data falls within the interval.", answer: "False", explanation: "95% CI means that if we repeated the sampling process many times, 95% of constructed intervals would contain the true parameter." },
      { statement: "Increasing the sample size makes the confidence interval narrower.", answer: "True", explanation: "Larger n reduces standard error, which reduces margin of error, giving a narrower interval." },
      { statement: "A 99% CI is wider than a 95% CI for the same data.", answer: "True", explanation: "Higher confidence level → larger critical value → wider interval. 99% uses z=2.576 vs 95% using z=1.96." },
      { statement: "The margin of error decreases as confidence level increases.", answer: "False", explanation: "Higher confidence increases the critical value, which increases margin of error." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-ci-${genId()}`, type: "true-false", topic: "confidence-intervals", difficulty: 1,
      question: s.statement, correctAnswer: s.answer, explanation: s.explanation,
    }
  }},
]
