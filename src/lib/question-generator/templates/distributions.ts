import {
  randInt, round2, binomialPMF,
  normalCDF, tCDF, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const distributionTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 1, generate: () => {
    const n = randInt(5, 15), p = round2(0.1 * randInt(1, 9))
    const expected = round2(n * p)
    return {
      id: `gen-dist-binom-${genId()}`, type: "numerical", topic: "distributions", difficulty: 1,
      question: `Binomial distribution: n = ${n}, p = ${p}. What is E(X)?`,
      correctAnswer: expected,
      explanation: `E(X) = np = ${n} × ${p} = ${expected}.`,
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const n = randInt(5, 15), p = round2(0.1 * randInt(1, 9))
    const k = randInt(0, Math.min(n, 5))
    const prob = round2(binomialPMF(n, k, p))
    return {
      id: `gen-dist-binom-pmf-${genId()}`, type: "numerical", topic: "distributions", difficulty: 2,
      question: `Binomial: n=${n}, p=${p}. What is P(X=${k})? (Round to 4 decimal places, answer as decimal e.g. 0.1234)`,
      correctAnswer: prob,
      explanation: `P(X=${k}) = C(${n},${k}) × ${p}^${k} × ${round2(1-p)}^${n-k} = ${prob}.`,
    }
  }},
  { topic: "distributions", difficulty: 1, generate: () => {
    const mu = randInt(0, 5), sigma = randInt(1, 5)
    const z = round2((10 - mu) / sigma)
    return {
      id: `gen-dist-stdnormal-${genId()}`, type: "numerical", topic: "distributions", difficulty: 1,
      question: `X ~ N(${mu}, ${sigma}²). What is the Z-score for X = 10? (Round to 2 decimal places)`,
      correctAnswer: z,
      explanation: `Z = (X - μ) / σ = (10 - ${mu}) / ${sigma} = ${z}.`,
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const x = randInt(50, 150), mu = randInt(50, 150), sigma = randInt(5, 20)
    const z = round2((x - mu) / sigma)
    const prob = round2(normalCDF(x, mu, sigma))
    return {
      id: `gen-dist-normal-${genId()}`, type: "numerical", topic: "distributions", difficulty: 2,
      question: `X ~ N(${mu}, ${sigma}²). What is the Z-score for X = ${x}? (Round to 2 decimal places)`,
      correctAnswer: z,
      explanation: `Z = (${x} - ${mu}) / ${sigma} = ${z}.`,
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const df = randInt(5, 30)
    const tVal = round2(0.1 * randInt(10, 30))
    const pSmall = round2(1 - tCDF(tVal, df))
    const pLarge = round2(1 - tCDF(tVal, df * 10))
    return {
      id: `gen-dist-tconv-${genId()}`, type: "mcq", topic: "distributions", difficulty: 2,
      question: `For t = ${tVal}, P(T > ${tVal}) with df = ${df} is ${pSmall}. With df = ${df * 10}, it is approximately ${pLarge}. What does this illustrate?`,
      options: ["t-distribution converges to standard normal as df increases", "t-distribution becomes more spread out", "t-distribution becomes skewed", "Nothing changes"],
      correctAnswer: "t-distribution converges to standard normal as df increases",
      explanation: `As df increases, the t-distribution approaches N(0,1). The p-value gets closer to the standard normal value.`,
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const n = randInt(10, 50), p = round2(0.1 * randInt(1, 9))
    const variance = round2(n * p * (1 - p))
    return {
      id: `gen-dist-formula-${genId()}`, type: "numerical", topic: "distributions", difficulty: 2,
      question: `Binomial distribution: n = ${n}, p = ${p}. What is the variance? (Round to 2 decimal places)`,
      correctAnswer: variance,
      explanation: `Var(X) = np(1-p) = ${n} × ${p} × ${round2(1-p)} = ${variance}.`,
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const mu = randInt(100, 120), sigma = randInt(10, 20)
    const cutoff = mu + sigma
    return {
      id: `gen-dist-chart-${genId()}`, type: "mcq", topic: "distributions", difficulty: 2,
      question: `The chart shows a normal distribution with μ = ${mu} and σ = ${sigma}. What proportion of the distribution lies above ${cutoff}?`,
      options: ["About 16%", "About 2.5%", "About 34%", "About 50%"],
      correctAnswer: "About 16%",
      explanation: `${cutoff} is +1σ from the mean. By the empirical rule, ~68% is within ±1σ, so ~34% is above +1σ, but that's from the mean. Actually 16% is above +1σ.`,
      chartConfig: {
        type: "distribution", title: `N(${mu}, ${sigma}²)`,
        parameters: { mu, sigma },
        shadedRegion: { from: cutoff, to: mu + 4 * sigma },
      },
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const mu = randInt(50, 80), sigma = randInt(5, 15)
    const lo = mu - sigma, hi = mu + sigma
    return {
      id: `gen-dist-chart2-${genId()}`, type: "mcq", topic: "distributions", difficulty: 2,
      question: `The shaded region in the chart represents what probability?`,
      options: ["P(μ-σ < X < μ+σ)", "P(X > μ)", "P(X < μ-2σ)", "P(μ < X < μ+2σ)"],
      correctAnswer: "P(μ-σ < X < μ+σ)",
      explanation: "The shaded area spans from -1σ to +1σ around the mean.",
      chartConfig: {
        type: "distribution", title: `N(${mu}, ${sigma}²)`,
        parameters: { mu, sigma },
        shadedRegion: { from: lo, to: hi },
      },
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const distributionHardTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 3, generate: () => {
    const df1 = randInt(2, 8), df2 = randInt(4, 10)
    const mean = round2(df2 / (df2 - 2))
    return {
      id: `gen-dist-hard-f-${genId()}`, type: "numerical", topic: "distributions", difficulty: 3,
      question: `For an F-distribution with df₁ = ${df1} and df₂ = ${df2}, what is the mean? (Round to 2 decimal places)`,
      correctAnswer: mean,
      explanation: `The mean of F(df₁, df₂) is df₂/(df₂-2) = ${df2}/(${df2}-2) = ${mean} when df₂ > 2.`,
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const distributionCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 1, generate: () => {
    const mu = randInt(100, 120)
    const sigma = randInt(10, 20)
    const lo = mu - 4 * sigma, hi = mu + 4 * sigma
    return {
      id: `gen-cs-dist-${genId()}`, type: "case-study", topic: "distributions", difficulty: 1,
      question: "Interpret the normal distribution of adult heights.",
      explanation: "Reading and interpreting a normal distribution curve.",
      scenario: `A health study found adult heights follow N(${mu}, ${sigma}²). The curve below shows the distribution.`,
      subQuestions: [
        { id: "cs-d1", question: "What percentage of adults are within 1σ of the mean?", type: "mcq",
          options: ["About 68%", "About 95%", "About 99.7%", "About 50%"],
          correctAnswer: "About 68%", explanation: "By the empirical rule, ~68% falls within ±1σ." },
        { id: "cs-d2", question: `What is the approximate range containing 95% of adults?`, type: "mcq",
          options: [`${mu - 2*sigma} to ${mu + 2*sigma}`, `${mu - sigma} to ${mu + sigma}`, `${mu - 3*sigma} to ${mu + 3*sigma}`, `${mu} to ${mu + 2*sigma}`],
          correctAnswer: `${mu - 2*sigma} to ${mu + 2*sigma}`, explanation: `95% rule: μ ± 2σ = ${mu} ± ${2*sigma}.` },
        { id: "cs-d3", question: `What proportion is taller than ${mu + sigma}?`, type: "mcq",
          options: ["About 16%", "About 2.5%", "About 34%", "About 5%"],
          correctAnswer: "About 16%", explanation: "Above +1σ: (100% - 68%) / 2 = 16%." },
      ],
      chartConfig: {
        type: "distribution", title: `Normal Distribution: N(${mu}, ${sigma}²)`,
        parameters: { mu, sigma },
      },
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const mu = randInt(100, 130), sigma = randInt(10, 20)
    const lo = mu - 2 * sigma, hi = mu + 2 * sigma
    return {
      id: `gen-cs-dist2-${genId()}`, type: "case-study", topic: "distributions", difficulty: 2,
      question: `An IQ test is designed with μ = ${mu}, σ = ${sigma}. Interpret the scores.`,
      explanation: "Normal distribution in standardized testing.",
      scenario: `IQ scores follow N(${mu}, ${sigma}²). The bell curve shows the distribution. Mensa requires IQ ≥ ${mu + 2*sigma}.`,
      subQuestions: [
        { id: "cs-d2-1", question: "What percentage qualifies for Mensa?", type: "numerical",
          correctAnswer: 2.5, explanation: "Above +2σ: (100% - 95%) / 2 = 2.5%." },
        { id: "cs-d2-2", question: "What IQ range contains the middle 68%?", type: "mcq",
          options: [`${mu - sigma} to ${mu + sigma}`, `${mu - 2*sigma} to ${mu + 2*sigma}`, `${mu} to ${mu + sigma}`, `${lo} to ${hi}`],
          correctAnswer: `${mu - sigma} to ${mu + sigma}`, explanation: "68% rule: μ ± 1σ." },
        { id: "cs-d2-3", question: `A person scores ${mu + sigma}. What percentile are they?`, type: "numerical",
          correctAnswer: 84, explanation: "Below +1σ: 50% + 34% = 84th percentile." },
      ],
      chartConfig: {
        type: "distribution", title: `IQ Distribution: N(${mu}, ${sigma}²)`,
        parameters: { mu, sigma },
      },
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const distributionFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-dist-${genId()}`, type: "formula-match", topic: "distributions", difficulty: 2,
      question: "Which formula gives the mean of a binomial distribution?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "μ = np" },
        { id: "fm2", label: "B", latex: "μ = np(1-p)" },
        { id: "fm3", label: "C", latex: "μ = n/p" },
        { id: "fm4", label: "D", latex: "μ = √(np)" },
      ],
      correctAnswer: "fm1",
      explanation: "The mean (expected value) of a binomial distribution is μ = np.",
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const distributionEquationTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 2, generate: () => {
    const n = randInt(10, 30), p = round2(0.1 * randInt(2, 6))
    const mean = round2(n * p)
    const sd = round2(Math.sqrt(n * p * (1 - p)))
    return {
      id: `gen-eq-dist-${genId()}`, type: "equation", topic: "distributions", difficulty: 2,
      question: `X ~ B(${n}, ${p}). Find the mean and standard deviation.`,
      explanation: "Use μ = np and σ = √(npq).",
      steps: [
        { label: "Find q", hint: `q = 1 - p = 1 - ${p}`, correctAnswer: round2(1 - p) },
        { label: "Calculate mean μ = np", hint: `μ = ${n} × ${p}`, correctAnswer: mean },
        { label: "Calculate variance npq", hint: `npq = ${n} × ${p} × ${round2(1 - p)}`, correctAnswer: round2(n * p * (1 - p)) },
        { label: "Calculate σ = √(npq)", hint: `σ = √${round2(n * p * (1 - p))}`, correctAnswer: sd },
      ],
    }
  }},
  { topic: "distributions", difficulty: 2, generate: () => {
    const mu = randInt(40, 80), sigma = randInt(5, 15)
    const x = mu + randInt(-3, 3) * sigma
    const z = round2((x - mu) / sigma)
    return {
      id: `gen-eq-z-${genId()}`, type: "equation", topic: "distributions", difficulty: 2,
      question: `X ~ N(${mu}, ${sigma}²). Find the Z-score for X = ${x}.`,
      explanation: "Z = (X - μ)/σ.",
      steps: [
        { label: "Difference X - μ", hint: `${x} - ${mu}`, correctAnswer: x - mu },
        { label: "Divide by σ", hint: `${x - mu} / ${sigma}`, correctAnswer: z },
      ],
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const distributionMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-dist-${genId()}`, type: "multi-select", topic: "distributions", difficulty: 2,
      question: "Which are properties of a binomial experiment? (Select all that apply)",
      options: [
        "Fixed number of trials",
        "Each trial has exactly two outcomes",
        "Trials are independent",
        "Probability of success changes each trial",
        "Outcomes are continuous",
      ],
      correctAnswer: "Fixed number of trials, Each trial has exactly two outcomes, Trials are independent",
      explanation: "Binomial: fixed n, two outcomes (success/failure), independent trials, constant p.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const distributionTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "distributions", difficulty: 1, generate: () => {
    const statements = [
      { statement: "The normal distribution is symmetric about the mean.", answer: "True", explanation: "Normal distribution is symmetric by definition. Mean = median = mode." },
      { statement: "The t-distribution has heavier tails than the normal distribution.", answer: "True", explanation: "The t-distribution has excess kurtosis that decreases as df increases, converging to normal." },
      { statement: "In a binomial distribution, the trials must be dependent.", answer: "False", explanation: "Binomial trials must be independent. Each trial has the same probability p." },
      { statement: "The Poisson distribution models the number of events in a fixed interval.", answer: "True", explanation: "Poisson counts events occurring at a constant average rate." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-dist-${genId()}`, type: "true-false", topic: "distributions", difficulty: 1,
      question: s.statement,
      correctAnswer: s.answer,
      explanation: s.explanation,
    }
  }},
]
