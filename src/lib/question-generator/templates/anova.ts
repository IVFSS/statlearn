import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const anovaTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 3, generate: () => {
    const k = randInt(3, 5), N = k * randInt(5, 10)
    const ssb = randInt(50, 300), ssw = randInt(100, 500)
    const dfb = k - 1, dfw = N - k
    const msb = round2(ssb / dfb), msw = round2(ssw / dfw)
    const f = round2(msb / msw)
    return {
      id: `gen-anova-f-${genId()}`, type: "numerical", topic: "anova", difficulty: 3,
      question: `SSB=${ssb}, SSW=${ssw}, ${k} groups, N=${N}. What is F? (Round to 2 decimal places)`,
      correctAnswer: f,
      explanation: `MSB=${ssb}/${dfb}=${msb}. MSW=${ssw}/${dfw}=${msw}. F=${msb}/${msw}=${f}.`,
    }
  }},
  { topic: "anova", difficulty: 1, generate: () => {
    const k = randInt(3, 5)
    return {
      id: `gen-anova-what-${genId()}`, type: "mcq", topic: "anova", difficulty: 1,
      question: `A researcher compares mean outcomes across ${k} different treatment groups. Which test is appropriate?`,
      options: ["One-way ANOVA", "Two-sample t-test", "Chi-square test", "Paired t-test"],
      correctAnswer: "One-way ANOVA",
      explanation: `ANOVA tests H₀: μ₁ = μ₂ = ... = μₖ for k ≥ 3 groups.`,
    }
  }},
  { topic: "anova", difficulty: 2, generate: () => {
    const ssb = randInt(50, 200), ssw = randInt(100, 400)
    const f = round2((ssb / 2) / (ssw / 27))
    return {
      id: `gen-anova-formula-${genId()}`, type: "numerical", topic: "anova", difficulty: 2,
      question: `In ANOVA: SSB = ${ssb}, SSW = ${ssw}, dfB = 2, dfW = 27. What is F? (Round to 2 decimal places)`,
      correctAnswer: f,
      explanation: `F = (SSB/dfB) / (SSW/dfW) = (${ssb}/2) / (${ssw}/27) = ${f}.`,
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const anovaHardTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 3, generate: () => {
    const k = randInt(3, 5), N = k * randInt(6, 12)
    const ssb = randInt(100, 500), ssw = randInt(100, 600)
    const msb = round2(ssb / (k - 1)), msw = round2(ssw / (N - k))
    const f = round2(msb / msw)
    return {
      id: `gen-anova-hard-${genId()}`, type: "numerical", topic: "anova", difficulty: 3,
      question: `SSB=${ssb}, SSW=${ssw}, ${k} groups, N=${N}. Compute F, MSB, MSW. What is F? (Round to 2 decimal places)`,
      correctAnswer: f,
      explanation: `MSB = ${ssb}/${k-1} = ${msb}. MSW = ${ssw}/${N-k} = ${msw}. F = ${msb}/${msw} = ${f}.`,
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const anovaCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 2, generate: () => {
    const groups = ["Treatment A", "Treatment B", "Treatment C"]
    const means = groups.map(() => round2(20 + randInt(-5, 15)))
    const maxMean = Math.max(...means)
    const colors = ["hsl(210,70%,50%)", "hsl(150,70%,50%)", "hsl(30,70%,50%)"]
    return {
      id: `gen-cs-anova-${genId()}`, type: "case-study", topic: "anova", difficulty: 2,
      question: "Analyze the ANOVA results comparing three teaching methods.",
      explanation: "Interpreting bar charts and ANOVA test conclusions.",
      scenario: `Three teaching methods were compared. Student scores are shown in the bar chart below. An ANOVA test was performed.`,
      subQuestions: [
        { id: "cs-a1", question: "Which treatment appears to have the highest mean?", type: "mcq",
          options: groups,
          correctAnswer: groups[means.indexOf(maxMean)], explanation: `Treatment ${means.indexOf(maxMean) + 1} has the highest bar at ${maxMean}.` },
        { id: "cs-a2", question: "What does ANOVA test?", type: "mcq",
          options: ["All group means are equal", "Two specific groups differ", "Variances are equal", "Data is normally distributed"],
          correctAnswer: "All group means are equal", explanation: "H₀: μ₁ = μ₂ = μ₃ (all means equal)." },
        { id: "cs-a3", question: "If p-value = 0.003 and α = 0.05, what do you conclude?", type: "mcq",
          options: ["Reject H₀ — at least one mean differs", "Fail to reject H₀", "All means are different", "Need more data"],
          correctAnswer: "Reject H₀ — at least one mean differs", explanation: "p < α → reject H₀. At least one group differs." },
      ],
      chartConfig: {
        type: "bar", title: "Mean Scores by Teaching Method",
        bars: groups.map((g, i) => ({ label: g, value: means[i], color: colors[i] })),
      },
    }
  }},
  { topic: "anova", difficulty: 2, generate: () => {
    const g1 = 48 + randInt(-5, 5), g2 = 55 + randInt(-5, 5), g3 = 62 + randInt(-5, 5)
    const groups = ["Control", "Treatment A", "Treatment B"]
    const means = [g1, g2, g3]
    return {
      id: `gen-cs-anova2-${genId()}`, type: "case-study", topic: "anova", difficulty: 2,
      question: "A pharmaceutical company tests three drug dosages for pain relief.",
      explanation: "ANOVA determines if dosage groups differ significantly.",
      scenario: `Study: 30 patients per group. Pain reduction scores: Control x̄ = ${g1}, Dose A x̄ = ${g2}, Dose B x̄ = ${g3}. ANOVA: F(2, 87) = 4.82, p = 0.011.`,
      subQuestions: [
        { id: "cs-a2-1", question: "What are the null and alternative hypotheses?", type: "mcq",
          options: ["H₀: μ₁ = μ₂ = μ₃; H₁: at least one mean differs", "H₀: μ₁ ≠ μ₂ ≠ μ₃; H₁: all means equal", "H₀: μ₁ = μ₂; H₁: μ₁ ≠ μ₂", "H₀: means are normal; H₁: not normal"],
          correctAnswer: "H₀: μ₁ = μ₂ = μ₃; H₁: at least one mean differs", explanation: "ANOVA tests equality of all group means." },
        { id: "cs-a2-2", question: "At α = 0.05, what is the conclusion?", type: "mcq",
          options: ["Reject H₀ — at least one dosage differs", "Fail to reject H₀", "All dosages are equal", "Need post-hoc tests"],
          correctAnswer: "Reject H₀ — at least one dosage differs", explanation: "p = 0.011 < 0.05 → reject H₀." },
        { id: "cs-a2-3", question: "Which dosages appear most different?", type: "mcq",
          options: ["Control vs Treatment B (largest gap)", "Treatment A vs Treatment B", "Control vs Treatment A", "All pairs are similar"],
          correctAnswer: "Control vs Treatment B (largest gap)", explanation: `Control vs B: |${g1} - ${g3}| = ${Math.abs(g1 - g3)} is the largest difference.` },
      ],
      chartConfig: {
        type: "bar", title: "Mean Pain Reduction by Dosage",
        bars: groups.map((g, i) => ({ label: g, value: means[i] })),
      },
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const anovaEquationTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 2, generate: () => {
    const k = randInt(3, 5), N = k * randInt(5, 10)
    const ssb = randInt(50, 300), ssw = randInt(100, 500)
    const dfb = k - 1, dfw = N - k
    const msb = round2(ssb / dfb), msw = round2(ssw / dfw)
    const f = round2(msb / msw)
    return {
      id: `gen-eq-anova-${genId()}`, type: "equation", topic: "anova", difficulty: 2,
      question: `SSB=${ssb}, SSW=${ssw}, k=${k}, N=${N}. Compute the F-statistic.`,
      explanation: "Step 1: df. Step 2: MS = SS/df. Step 3: F = MSB/MSW.",
      steps: [
        { label: "dfB = k-1, dfW = N-k", hint: `dfB=${dfb}, dfW=${dfw}`, correctAnswer: dfb },
        { label: "MSB = SSB/dfB", hint: `MSB = ${ssb}/${dfb}`, correctAnswer: msb },
        { label: "MSW = SSW/dfW", hint: `MSW = ${ssw}/${dfw}`, correctAnswer: msw },
        { label: "F = MSB/MSW", hint: `F = ${msb}/${msw}`, correctAnswer: f },
      ],
    }
  }},
]

// ─── Work Showing ──────────────────────────────────────────────────────
export const anovaWorkShowingTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 3, generate: () => {
    const k = randInt(3, 5), N = k * randInt(5, 10)
    const ssb = randInt(50, 300), ssw = randInt(100, 500)
    const dfb = k - 1, dfw = N - k
    const msb = round2(ssb / dfb), msw = round2(ssw / dfw)
    const f = round2(msb / msw)
    return {
      id: `gen-ws-anova-${genId()}`, type: "work-showing", topic: "anova", difficulty: 3,
      question: `SSB = ${ssb}, SSW = ${ssw}, k = ${k} groups, N = ${N}. Perform a full ANOVA: compute df, MSB, MSW, F, and state your conclusion at α = 0.05.`,
      correctAnswer: f,
      explanation: `dfB = ${dfb}, dfW = ${dfw}. MSB = ${ssb}/${dfb} = ${msb}. MSW = ${ssw}/${dfw} = ${msw}. F = ${msb}/${msw} = ${f}.`,
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const anovaMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-anova-${genId()}`, type: "multi-select", topic: "anova", difficulty: 2,
      question: "Which are assumptions of one-way ANOVA? (Select all that apply)",
      options: [
        "Independence of observations",
        "Normality within each group",
        "Equal variances across groups",
        "Equal sample sizes",
        "Categorical dependent variable",
      ],
      correctAnswer: "Independence of observations, Normality within each group, Equal variances across groups",
      explanation: "ANOVA assumes independence, normality, and homogeneity of variances. Equal sample sizes is not required.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const anovaTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 1, generate: () => {
    const statements = [
      { statement: "ANOVA tests whether three or more group means are equal.", answer: "True", explanation: "ANOVA tests H₀: μ₁ = μ₂ = ... = μₖ against Ha: at least one differs." },
      { statement: "A large F-statistic suggests the group means are similar.", answer: "False", explanation: "Large F means between-group variance is large relative to within-group variance; groups likely differ." },
      { statement: "ANOVA assumes the data is normally distributed within groups.", answer: "True", explanation: "ANOVA assumes normality of residuals and equal variances across groups." },
      { statement: "ANOVA can detect which specific groups differ.", answer: "False", explanation: "ANOVA tests if any group differs. Post-hoc tests (Tukey, Bonferroni) identify which specific pairs differ." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-anova-${genId()}`, type: "true-false", topic: "anova", difficulty: 1,
      question: s.statement,
      correctAnswer: s.answer,
      explanation: s.explanation,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const anovaChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "anova", difficulty: 2, generate: () => {
    const bars = [
      { label: "Control", value: randInt(30, 45), color: "#6366f1" },
      { label: "Drug A", value: randInt(55, 68), color: "#22c55e" },
      { label: "Drug B", value: randInt(70, 85), color: "#f59e0b" },
    ]
    return {
      id: `ci-anova-${genId()}`, type: "chart-interpret", topic: "anova", difficulty: 2,
      question: "Based on these group means with error bars, what conclusion is most likely at α = 0.05?",
      options: ["At least one group mean differs", "All group means are equal", "Only Drug A differs", "Cannot determine"],
      correctAnswer: "At least one group mean differs", explanation: "The treatments show much higher values than control, suggesting significant differences. ANOVA would reject H₀.",
      chartConfig: { type: "bar", title: "Group Means", bars },
    }
  }},
]
