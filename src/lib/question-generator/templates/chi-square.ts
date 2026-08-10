import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const chiSquareTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 1, generate: () => {
    const contexts = [
      { vars: "smoking status and lung cancer", correct: "Whether two categorical variables are associated" },
      { vars: "gender and voting preference", correct: "Whether two categorical variables are associated" },
      { vars: "education level and income bracket", correct: "Whether two categorical variables are associated" },
    ]
    const c = contexts[randInt(0, contexts.length - 1)]
    return {
      id: `gen-chi-def-${genId()}`, type: "mcq", topic: "chi-square", difficulty: 1,
      question: `A chi-square test of independence is used to examine the relationship between ${c.vars}. What does this test assess?`,
      options: ["Whether two categorical variables are associated", "Whether a sample mean differs from a population mean", "Whether two variances are equal", "The strength of a linear relationship"],
      correctAnswer: c.correct,
      explanation: "Chi-square test of independence checks if two categorical variables are independent or related.",
    }
  }},
  { topic: "chi-square", difficulty: 1, generate: () => {
    const df = randInt(2, 5)
    return {
      id: `gen-chi-df-${genId()}`, type: "mcq", topic: "chi-square", difficulty: 1,
      question: `For a contingency table with 3 rows and 4 columns, what are the degrees of freedom?`,
      options: ["6", "7", "12", "3"],
      correctAnswer: "6",
      explanation: "df = (rows - 1)(cols - 1) = (3-1)(4-1) = 2 × 3 = 6.",
    }
  }},
  { topic: "chi-square", difficulty: 2, generate: () => {
    const observed = [randInt(20, 50), randInt(20, 50), randInt(20, 50)]
    const total = observed.reduce((a, b) => a + b, 0)
    const expected = total / observed.length
    const chiSq = round2(observed.reduce((sum, o) => sum + Math.pow(o - expected, 2) / expected, 0))
    return {
      id: `gen-chi-calc-${genId()}`, type: "numerical", topic: "chi-square", difficulty: 2,
      question: `Observed frequencies: ${observed.join(", ")}. Expected frequencies are equal. What is the chi-square statistic? (Round to 2 decimal places)`,
      correctAnswer: chiSq,
      explanation: `χ² = Σ((O-E)²/E) = ${observed.map((o) => `(${o}-${round2(expected)})²/${round2(expected)}`).join(" + ")} = ${chiSq}.`,
    }
  }},
  { topic: "chi-square", difficulty: 2, generate: () => {
    const df = randInt(2, 6)
    const significance = 0.05
    return {
      id: `gen-chi-decision-${genId()}`, type: "mcq", topic: "chi-square", difficulty: 2,
      question: `If χ² = 15.75 with df = ${df}, and the critical value at α = 0.05 is ${round2(2 * df + 1.64 * Math.sqrt(2 * df))}, what is your decision?`,
      options: ["Reject H₀", "Fail to reject H₀", "Cannot determine", "Need more data"],
      correctAnswer: "Reject H₀",
      explanation: "Since the test statistic exceeds the critical value, we reject the null hypothesis of independence.",
    }
  }},
  { topic: "chi-square", difficulty: 3, generate: () => {
    const rows = randInt(2, 4), cols = randInt(2, 4)
    const df = (rows - 1) * (cols - 1)
    return {
      id: `gen-chi-hard-${genId()}`, type: "mcq", topic: "chi-square", difficulty: 3,
      question: `For a ${rows}×${cols} contingency table, what is the degrees of freedom for the chi-square test?`,
      options: [String(df), String(rows * cols), String(rows + cols - 1), String(rows * cols - 1)],
      correctAnswer: String(df),
      explanation: `df = (rows - 1)(cols - 1) = (${rows}-1)(${cols}-1) = ${df}.`,
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
// chi-square already has difficulty 3 templates above

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const chiSquareEquationTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 2, generate: () => {
    const o1 = randInt(30, 60), e1 = randInt(30, 60)
    const o2 = randInt(30, 60), e2 = o1 + o2 - e1
    const chi = round2(Math.pow(o1 - e1, 2) / e1 + Math.pow(o2 - e2, 2) / e2)
    return {
      id: `gen-eq-chi-${genId()}`, type: "equation", topic: "chi-square", difficulty: 2,
      question: `Observed: [${o1}, ${o2}]. Expected: [${e1}, ${e2}]. Compute χ².`,
      explanation: "χ² = Σ(O-E)²/E for each cell.",
      steps: [
        { label: "Cell 1: (O-E)²/E", hint: `(${o1}-${e1})²/${e1}`, correctAnswer: round2(Math.pow(o1 - e1, 2) / e1) },
        { label: "Cell 2: (O-E)²/E", hint: `(${o2}-${e2})²/${e2}`, correctAnswer: round2(Math.pow(o2 - e2, 2) / e2) },
        { label: "Sum = χ²", hint: "Add both cells", correctAnswer: chi },
      ],
    }
  }},
]

// ─── Work Showing ──────────────────────────────────────────────────────
export const chiSquareWorkShowingTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 3, generate: () => {
    const rows = 2, cols = 2
    const a = randInt(20, 50), b = randInt(20, 50), c = randInt(20, 50), d = randInt(20, 50)
    const n = a + b + c + d
    const eA = round2((a + b) * (a + c) / n), eB = round2((a + b) * (b + d) / n)
    const eC = round2((c + d) * (a + c) / n), eD = round2((c + d) * (b + d) / n)
    const chi = round2(Math.pow(a - eA, 2) / eA + Math.pow(b - eB, 2) / eB + Math.pow(c - eC, 2) / eC + Math.pow(d - eD, 2) / eD)
    return {
      id: `gen-ws-chi-${genId()}`, type: "work-showing", topic: "chi-square", difficulty: 3,
      question: `2×2 contingency table: [${a}, ${b}; ${c}, ${d}]. Compute expected values and chi-square statistic. Show your work.`,
      correctAnswer: chi,
      explanation: `Expected: E₁₁=${eA}, E₁₂=${eB}, E₂₁=${eC}, E₂₂=${eD}. χ² = Σ(O-E)²/E = ${chi}. df=1.`,
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const chiSquareFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-chi-${genId()}`, type: "formula-match", topic: "chi-square", difficulty: 2,
      question: "Which formula gives the chi-square test statistic?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "χ² = Σ (O - E)² / E" },
        { id: "fm2", label: "B", latex: "χ² = Σ (O - E)²" },
        { id: "fm3", label: "C", latex: "χ² = Σ O × E" },
        { id: "fm4", label: "D", latex: "χ² = (O - E) / √E" },
      ],
      correctAnswer: "fm1",
      explanation: "χ² = Σ(O-E)²/E. Each cell's squared deviation is divided by the expected count, then summed.",
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const chiSquareMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-chi-${genId()}`, type: "multi-select", topic: "chi-square", difficulty: 2,
      question: "Which are valid chi-square test types? (Select all that apply)",
      options: [
        "Goodness-of-fit test",
        "Test of independence",
        "Test of homogeneity",
        "Test of equal means",
        "Test of variances",
      ],
      correctAnswer: "Goodness-of-fit test, Test of independence, Test of homogeneity",
      explanation: "Chi-square tests include goodness-of-fit (distribution fit), independence (association between two categorical variables), and homogeneity (comparing distributions across groups).",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const chiSquareTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 1, generate: () => {
    const statements = [
      { statement: "A chi-square goodness-of-fit test checks whether observed frequencies match expected frequencies.", answer: "True", explanation: "The test compares observed counts to expected counts under the null hypothesis distribution." },
      { statement: "Chi-square tests require all expected frequencies to be at least 5.", answer: "True", explanation: "The chi-square approximation is valid when expected counts are sufficiently large (typically ≥ 5 in each cell)." },
      { statement: "A larger chi-square statistic indicates a better fit.", answer: "False", explanation: "Larger χ² means larger discrepancy between observed and expected. We reject H₀ when χ² is large." },
      { statement: "The chi-square test of independence uses a contingency table.", answer: "True", explanation: "The test of independence analyzes the relationship between two categorical variables displayed in a contingency table." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-chi-${genId()}`, type: "true-false", topic: "chi-square", difficulty: 1,
      question: s.statement, correctAnswer: s.answer, explanation: s.explanation,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const chiSquareChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "chi-square", difficulty: 2, generate: () => {
    return {
      id: genId("ci-chi"), type: "chart-interpret", topic: "chi-square", difficulty: 2,
      question: "A chi-square distribution plot is shown with df=4. As df increases, what happens to the shape?",
      options: [
        "It becomes more symmetric and approaches normal",
        "It becomes more right-skewed",
        "It becomes uniform",
        "It becomes bimodal",
      ],
      correctAnswer: "It becomes more symmetric and approaches normal",
      explanation: "The chi-square distribution is right-skewed for small df but approaches normality as df increases.",
      chartConfig: { type: "distribution", title: "Chi-Square (df=4)", distribution: "chi-square", parameters: { df: 4 } },
    }
  }},
]
