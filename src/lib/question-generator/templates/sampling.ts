import {
  randInt, round2, normalCDF, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const samplingTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 1, generate: () => {
    const sigma = randInt(4, 20), n = randInt(9, 49)
    const se = round2(sigma / Math.sqrt(n))
    return {
      id: `gen-clt-se-${genId()}`, type: "numerical", topic: "sampling", difficulty: 1,
      question: `If σ = ${sigma} and n = ${n}, what is the standard error of the mean?`,
      correctAnswer: se,
      explanation: `SE = σ/√n = ${sigma}/√${n} = ${se}.`,
    }
  }},
  { topic: "sampling", difficulty: 1, generate: () => {
    const n = randInt(30, 100)
    return {
      id: `gen-clt-def-${genId()}`, type: "mcq", topic: "sampling", difficulty: 1,
      question: `A population is heavily skewed. If we take samples of size n = ${n}, what does the CLT tell us about the sampling distribution of x̄?`,
      options: ["It will be approximately normal", "It will remain skewed", "It will be uniform", "It will be bimodal"],
      correctAnswer: "It will be approximately normal",
      explanation: `The CLT says the sampling distribution of x̄ becomes approximately normal as n grows, regardless of population shape. n = ${n} is sufficient.`,
    }
  }},
  { topic: "sampling", difficulty: 2, generate: () => {
    const sigma = randInt(8, 20), n = randInt(16, 64)
    const se = round2(sigma / Math.sqrt(n))
    return {
      id: `gen-clt-se2-${genId()}`, type: "numerical", topic: "sampling", difficulty: 2,
      question: `σ = ${sigma}, n = ${n}. What is σ_x̄? (Round to 2 decimal places)`,
      correctAnswer: se,
      explanation: `σ_x̄ = σ/√n = ${sigma}/√${n} ≈ ${se}.`,
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const samplingHardTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 3, generate: () => {
    const mu = randInt(50, 100), sigma = randInt(10, 30), n = randInt(30, 100)
    const se = round2(sigma / Math.sqrt(n))
    const lower = round2(mu - 1.96 * se), upper = round2(mu + 1.96 * se)
    return {
      id: `gen-samp-d3-${genId()}`, type: "numerical", topic: "sampling", difficulty: 3,
      question: `Population: μ=${mu}, σ=${sigma}. For samples of n=${n}, what is the approximate range (±2σ_x̄) within which 95% of sample means fall? (Round to 2 decimal places)`,
      correctAnswer: round2(2 * 1.96 * se),
      explanation: `SE = σ/√n = ${sigma}/√${n} = ${se}. 95% of x̄ values fall within ±1.96 × ${se} = ±${round2(1.96 * se)} of μ. Range ≈ ${round2(2 * 1.96 * se)}.`,
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const samplingCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 2, generate: () => {
    const popMean = randInt(50, 70)
    const popSD = randInt(10, 20)
    const n1 = randInt(10, 30), n2 = randInt(50, 100)
    const se1 = round2(popSD / Math.sqrt(n1))
    const se2 = round2(popSD / Math.sqrt(n2))
    return {
      id: `gen-cs-clt-${genId()}`, type: "case-study", topic: "sampling", difficulty: 2,
      question: "A pollster samples citizens to estimate average income.",
      explanation: "CLT shows how sample size affects precision.",
      scenario: `Population: μ = $${popMean}k, σ = $${popSD}k. Small sample: n = ${n1}, SE = ${se1}. Large sample: n = ${n2}, SE = ${se2}. The CLT guarantees x̄ ~ N(μ, SE²) for large n.`,
      subQuestions: [
        { id: "cs-clt1", question: "Why does larger n give a narrower CI?", type: "mcq",
          options: ["SE = σ/√n decreases", "σ decreases with n", "μ changes with n", "CLT requires large n"],
          correctAnswer: "SE = σ/√n decreases", explanation: "Larger n → smaller SE → narrower CI." },
        { id: "cs-clt2", question: "How much smaller is the SE for n=" + n2 + " vs n=" + n1 + "?", type: "numerical",
          correctAnswer: round2((1 - se2/se1) * 100), explanation: `SE reduction: ${round2((1 - se2/se1) * 100)}%.` },
        { id: "cs-clt3", question: "What shape does x̄ follow for n=" + n2 + "?", type: "mcq",
          options: ["Normal (by CLT)", "Skewed right", "Uniform", "Depends on population shape"],
          correctAnswer: "Normal (by CLT)", explanation: "CLT says x̄ → N(μ, σ²/n) regardless of population shape." },
      ],
    }
  }},
  { topic: "sampling", difficulty: 2, generate: () => {
    const n = randInt(30, 60), mu = randInt(50, 100), sigma = randInt(5, 15)
    return {
      id: `gen-cs-samp-${genId()}`, type: "case-study", topic: "sampling", difficulty: 2,
      question: "Analyze the sampling distribution for quality control.",
      scenario: `A factory produces items with mean weight ${mu}g and standard deviation ${sigma}g. Quality control takes random samples of n=${n}.`,
      subQuestions: [
        { id: "cs-s1", question: "What is the standard error of the sample mean?", type: "numerical", correctAnswer: round2(sigma / Math.sqrt(n)), explanation: `SE = σ/√n = ${sigma}/√${n} = ${round2(sigma / Math.sqrt(n))}.` },
        { id: "cs-s2", question: `What is the probability that x̄ > ${mu + 2}?`, type: "numerical", correctAnswer: round2(1 - normalCDF((mu + 2 - mu) / (sigma / Math.sqrt(n)))), explanation: `P(x̄ > ${mu+2}) = P(Z > ${(mu+2-mu).toFixed(2)}) ≈ ${round2(1 - normalCDF((mu + 2 - mu) / (sigma / Math.sqrt(n))))}.` },
      ],
      explanation: "The CLT ensures the sampling distribution is approximately normal for large n.",
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const samplingFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-samp-${genId()}`, type: "formula-match", topic: "sampling", difficulty: 2,
      question: "Which formula gives the standard error of the mean?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "SE = σ/√n" },
        { id: "fm2", label: "B", latex: "SE = σ × √n" },
        { id: "fm3", label: "C", latex: "SE = σ/n" },
        { id: "fm4", label: "D", latex: "SE = √(σ × n)" },
      ],
      correctAnswer: "fm1",
      explanation: "SE = σ/√n. As n increases, SE decreases, meaning sample means are more precise.",
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const samplingChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 2, generate: () => {
    const popMean = randInt(60, 100), popStd = randInt(8, 20), n = randInt(25, 50)
    const se = round2(popStd / Math.sqrt(n))
    return {
      id: `ci-clt-${genId()}`, type: "chart-interpret", topic: "sampling", difficulty: 2,
      question: `The sampling distribution of x̄ (n = ${n}) is shown. Population: σ = ${popStd}. What does the CLT predict?`,
      options: [`Mean ≈ ${popMean}, standard error ≈ ${se}`, `Mean = 0`, `Distribution is exactly uniform`, `Sample SD = ${popStd}`],
      correctAnswer: `Mean ≈ ${popMean}, standard error ≈ ${se}`,
      explanation: `CLT: x̄ ~ N(μ, σ/√n) = N(${popMean}, ${popStd}/√${n}) = N(${popMean}, ${se}).`,
      chartConfig: { type: "distribution", title: "Sampling Distribution", distribution: "normal", parameters: { mu: popMean, sigma: se } },
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const samplingMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-samp-${genId()}`, type: "multi-select", topic: "sampling", difficulty: 2,
      question: "Which are conditions for applying the Central Limit Theorem? (Select all that apply)",
      options: [
        "Sample size is sufficiently large (n ≥ 30)",
        "Observations are independent",
        "Population is normally distributed",
        "Random sampling is used",
        "Population standard deviation is known",
      ],
      correctAnswer: "Sample size is sufficiently large (n ≥ 30), Observations are independent, Random sampling is used",
      explanation: "CLT requires: large n (or normal population), independent observations, and random sampling. Normal population and known σ are not required.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const samplingTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "sampling", difficulty: 1, generate: () => {
    const statements = [
      { statement: "The Central Limit Theorem requires the population to be normally distributed.", answer: "False", explanation: "The CLT applies regardless of population shape, as long as n is sufficiently large (typically n ≥ 30)." },
      { statement: "The standard error of the mean decreases as sample size increases.", answer: "True", explanation: "SE = σ/√n. Larger n → smaller SE → sample means cluster more tightly around μ." },
      { statement: "A larger sample always gives a more representative sample.", answer: "False", explanation: "Sampling method matters more than size. A biased large sample is still biased." },
      { statement: "According to the CLT, the sampling distribution of x̄ is approximately normal for large n.", answer: "True", explanation: "The CLT states x̄ ~ approximately N(μ, σ²/n) for large n regardless of population distribution." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-samp-${genId()}`, type: "true-false", topic: "sampling", difficulty: 1,
      question: s.statement, correctAnswer: s.answer, explanation: s.explanation,
    }
  }},
]
