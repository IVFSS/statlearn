import {
  randInt, round2, shuffleOptions, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const nonParametricTemplates: QuestionTemplate[] = [
  { topic: "non-parametric", difficulty: 1, generate: () => {
    const scenarios = [
      { data: "ordinal satisfaction ratings", reason: "data is ordinal" },
      { data: "highly skewed income data", reason: "data is not normally distributed" },
      { data: "ranked preferences", reason: "data is ordinal" },
    ]
    const s = scenarios[randInt(0, scenarios.length - 1)]
    return {
      id: `gen-np-mc-1-${genId()}`, type: "mcq", topic: "non-parametric", difficulty: 1,
      question: `You have ${s.data}. Why should you use a non-parametric test?`,
      options: [
        `Because ${s.reason}`,
        "Because sample size is large",
        "Because variance is known",
        "Because comparing two groups",
      ],
      correctAnswer: `Because ${s.reason}`,
      explanation: "Non-parametric tests do not assume a specific distribution, making them suitable for ordinal data or skewed distributions.",
    }
  }},
  { topic: "non-parametric", difficulty: 1, generate: () => {
    const groups = randInt(3, 5)
    const contexts = [
      `comparing pain levels across ${groups} treatment groups`,
      `comparing reaction times across ${groups} conditions`,
      `comparing ratings across ${groups} products`,
    ]
    const context = contexts[randInt(0, contexts.length - 1)]
    return {
      id: `gen-np-mc-2-${genId()}`, type: "mcq", topic: "non-parametric", difficulty: 1,
      question: `Which non-parametric test is appropriate for ${context}?`,
      options: ["Kruskal-Wallis", "Mann-Whitney U", "Wilcoxon signed-rank", "Chi-square test"],
      correctAnswer: "Kruskal-Wallis",
      explanation: "Kruskal-Wallis is the non-parametric equivalent of one-way ANOVA for comparing 3+ independent groups.",
    }
  }},
  { topic: "non-parametric", difficulty: 2, generate: () => {
    const n = randInt(15, 30)
    const contexts = [
      "before/after blood pressure measurements",
      "pre-test/post-test scores",
      "left hand vs right hand reaction times",
    ]
    const context = contexts[randInt(0, contexts.length - 1)]
    return {
      id: `gen-np-mc-3-${genId()}`, type: "mcq", topic: "non-parametric", difficulty: 2,
      question: `A Wilcoxon signed-rank test is used to compare ${context} (n=${n}). What is the null hypothesis?`,
      options: [
        "The median of the differences is zero",
        "The means of the two groups are equal",
        "The variances are equal",
        "The data is normally distributed"
      ],
      correctAnswer: "The median of the differences is zero",
      explanation: "The Wilcoxon signed-rank test tests whether the median of the differences is zero, not the mean.",
    }
  }},
  { topic: "non-parametric", difficulty: 2, generate: () => {
    const scenarios = [
      { scenario: "comparing pain levels between two treatments", correct: "Independent two-sample t-test" },
      { scenario: "comparing response times between two groups", correct: "Independent two-sample t-test" },
      { scenario: "comparing rankings of two products", correct: "Independent two-sample t-test" },
    ]
    const s = scenarios[randInt(0, scenarios.length - 1)]
    return {
      id: `gen-np-mc-4-${genId()}`, type: "mcq", topic: "non-parametric", difficulty: 2,
      question: `The Mann-Whitney U test is the non-parametric alternative to which parametric test for ${s.scenario}?`,
      options: ["One-sample t-test", "Paired t-test", "Independent two-sample t-test", "One-way ANOVA"],
      correctAnswer: s.correct,
      explanation: "Mann-Whitney U compares two independent groups on ranks, like a non-parametric two-sample t-test.",
    }
  }},
  { topic: "non-parametric", difficulty: 2, generate: () => {
    const W = randInt(10, 50)
    return {
      id: `gen-np-num-1-${genId()}`, type: "numerical", topic: "non-parametric", difficulty: 2,
      question: `In a Wilcoxon signed-rank test, W⁺ = ${W} and W⁻ = ${120 - W}. What is the test statistic W?`,
      correctAnswer: Math.min(W, 120 - W),
      explanation: `W = min(W⁺, W⁻) = min(${W}, ${120 - W}) = ${Math.min(W, 120 - W)}.`,
    }
  }},
  { topic: "non-parametric", difficulty: 3, generate: () => {
    const groups = randInt(3, 5)
    return {
      id: `gen-np-hard-${genId()}`, type: "mcq", topic: "non-parametric", difficulty: 3,
      question: `You want to compare median rankings across ${groups} independent groups without assuming normality. Which test is appropriate?`,
      options: ["Kruskal-Wallis", "One-way ANOVA", "Independent two-sample t-test", "Paired t-test"],
      correctAnswer: "Kruskal-Wallis",
      explanation: `Kruskal-Wallis compares ${groups}+ independent groups on ranks, like a non-parametric ANOVA.`,
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const nonParametricFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "non-parametric", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-np-${genId()}`, type: "formula-match", topic: "non-parametric", difficulty: 2,
      question: "Which test is the non-parametric alternative to the one-sample t-test?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "Wilcoxon signed-rank test" },
        { id: "fm2", label: "B", latex: "Mann-Whitney U test" },
        { id: "fm3", label: "C", latex: "Kruskal-Wallis test" },
        { id: "fm4", label: "D", latex: "Chi-square test" },
      ],
      correctAnswer: "fm1",
      explanation: "Wilcoxon signed-rank test is the non-parametric equivalent of the one-sample/paired t-test, working on ranks of absolute differences.",
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const nonParametricEquationTemplates: QuestionTemplate[] = [
  { topic: "non-parametric", difficulty: 2, generate: () => {
    const scenarios = [
      { q: "In a Wilcoxon signed-rank test, what is the first step after computing paired differences?", a: "Rank the absolute differences" },
      { q: "What statistic does the Wilcoxon signed-rank test use?", a: "W = min(W+, W-)" },
      { q: "In a Mann-Whitney U test, what does U represent?", a: "Number of times a value from one group precedes a value from the other" },
      { q: "What is the null hypothesis of the Wilcoxon signed-rank test?", a: "The median difference is zero" },
      { q: "When should you use the Mann-Whitney U test instead of the independent t-test?", a: "When data is ordinal or not normally distributed" },
      { q: "In the Kruskal-Wallis test, what does a significant result indicate?", a: "At least one group differs in location" },
      { q: "What assumption does the Wilcoxon signed-rank test make about the paired differences?", a: "Symmetry of the distribution of differences" },
      { q: "How are ties handled in the Wilcoxon signed-rank test?", a: "Assign average ranks to tied values" },
    ]
    const s = scenarios[randInt(0, scenarios.length - 1)]
    return {
      id: `gen-eq-np-${genId()}`, type: "mcq", topic: "non-parametric", difficulty: 2,
      question: s.q,
      options: shuffleOptions(s.a, ["Compute the mean difference", "Calculate the variance", "Find the median", "None of the above"]),
      correctAnswer: s.a,
      explanation: `${s.a}. This is a fundamental step in the Wilcoxon signed-rank test procedure.`,
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const nonParametricTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "non-parametric", difficulty: 1, generate: () => {
    const statements = [
      { statement: "Non-parametric tests make fewer assumptions about the population distribution.", answer: "True", explanation: "Non-parametric tests are distribution-free, meaning they don't require normality or specific distributional assumptions." },
      { statement: "The Mann-Whitney U test is the non-parametric alternative to the independent t-test.", answer: "True", explanation: "Mann-Whitney U compares two independent groups on ordinal or continuous data without assuming normality." },
      { statement: "Non-parametric tests are always less powerful than parametric tests.", answer: "False", explanation: "When assumptions are met, parametric tests are more powerful. But when assumptions are violated, non-parametric tests can be more powerful." },
      { statement: "The Wilcoxon signed-rank test is used for paired data.", answer: "True", explanation: "Wilcoxon signed-rank is the non-parametric equivalent of the paired t-test, analyzing differences within pairs." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-np-${genId()}`, type: "true-false", topic: "non-parametric", difficulty: 1,
      question: s.statement, correctAnswer: s.answer, explanation: s.explanation,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const nonParametricChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "non-parametric", difficulty: 2, generate: () => {
    return {
      id: genId("ci-np"), type: "chart-interpret", topic: "non-parametric", difficulty: 2,
      question: "A histogram of income data is heavily right-skewed. Which test should you use to compare two groups?",
      options: [
        "Mann-Whitney U test",
        "Independent t-test",
        "Paired t-test",
        "One-sample z-test",
      ],
      correctAnswer: "Mann-Whitney U test",
      explanation: "Heavily skewed data violates normality assumption. Mann-Whitney U is the non-parametric alternative for comparing two independent groups.",
      chartConfig: { type: "distribution", title: "Right-Skewed Distribution", distribution: "normal", parameters: { mu: 50, sigma: 15 } },
    }
  }},
]
