import {
  randInt, round2, genId,
} from "../math-helpers"
import type { QuestionTemplate } from "./types"

export const regressionTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 1, generate: () => {
    const b0 = randInt(-5, 10), b1 = round2(0.5 * randInt(1, 10)), x = randInt(2, 8)
    const y = round2(b0 + b1 * x)
    return {
      id: `gen-slr-pred-${genId()}`, type: "numerical", topic: "simple-regression", difficulty: 1,
      question: `ŷ = ${b0} + ${b1}x. What is the predicted y when x = ${x}?`,
      correctAnswer: y,
      explanation: `ŷ = ${b0} + ${b1}(${x}) = ${y}.`,
    }
  }},
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const r2 = round2(0.1 * randInt(10, 95))
    return {
      id: `gen-slr-r2-${genId()}`, type: "mcq", topic: "simple-regression", difficulty: 2,
      question: `A regression model has R² = ${round2(r2 / 100)}. What does this mean?`,
      options: [
        `${r2}% of variance in Y is explained by X`,
        `${r2}% of variance in X is explained by Y`,
        `The correlation is ${r2}`,
        `The slope is ${r2}`,
      ],
      correctAnswer: `${r2}% of variance in Y is explained by X`,
      explanation: `R² = ${round2(r2 / 100)} means ${r2}% of the variance in the response variable is explained by the predictor.`,
    }
  }},
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const sxy = randInt(10, 100), sxx = randInt(10, 100)
    const slope = round2(sxy / sxx)
    return {
      id: `gen-slr-formula-${genId()}`, type: "numerical", topic: "simple-regression", difficulty: 2,
      question: `Given Sxy = ${sxy} and Sxx = ${sxx}, what is the OLS slope estimate β̂₁? (Round to 2 decimal places)`,
      correctAnswer: slope,
      explanation: `β̂₁ = Sxy/Sxx = ${sxy}/${sxx} = ${slope}.`,
    }
  }},
  { topic: "simple-regression", difficulty: 1, generate: () => {
    const b1 = round2(0.5 * randInt(1, 10))
    const context = [
      { var: "study hours", result: "exam score" },
      { var: "advertising spend", result: "revenue" },
      { var: "temperature", result: "ice cream sales" },
    ][randInt(0, 2)]
    return {
      id: `gen-slr-slope-${genId()}`, type: "mcq", topic: "simple-regression", difficulty: 1,
      question: `In a regression of ${context.result} on ${context.var}, the slope is ${b1}. What does this mean?`,
      options: [
        `For each additional unit of ${context.var}, ${context.result} increases by ${b1}`,
        `The intercept is ${b1}`,
        `The correlation is ${b1}`,
        `R² is ${b1}`,
      ],
      correctAnswer: `For each additional unit of ${context.var}, ${context.result} increases by ${b1}`,
      explanation: `The slope β₁ = ${b1} represents the change in the response for a one-unit increase in the predictor.`,
    }
  }},
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const n = 6
    const xs = Array.from({ length: n }, () => randInt(5, 30))
    const slope = round2(1.5 + 0.5 * randInt(0, 3))
    const intercept = randInt(2, 15)
    const points = xs.map((x) => ({ x, y: round2(slope * x + intercept + randInt(-4, 4)) }))
    const relationship = slope > 0 ? "Strong positive linear" : "Strong negative linear"
    return {
      id: `gen-slr-scatter-${genId()}`, type: "mcq", topic: "simple-regression", difficulty: 2,
      question: `A scatter plot shows ${n} data points. The trend line has slope = ${slope} and intercept = ${intercept}. What type of relationship is shown?`,
      options: ["Strong positive linear", "Strong negative linear", "Weak or no relationship", "Curvilinear"],
      correctAnswer: relationship,
      explanation: `The slope is ${slope > 0 ? "positive" : "negative"}, indicating a ${slope > 0 ? "positive" : "negative"} linear relationship.`,
      chartConfig: {
        type: "scatter", title: "X vs Y",
        points, xLabel: "X", yLabel: "Y",
        trendLine: { slope, intercept },
      },
    }
  }},
]

// ─── Hard (difficulty: 3) ──────────────────────────────────────────────
export const regressionHardTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 3, generate: () => {
    const r2 = round2(0.5 + 0.05 * randInt(4, 10))
    const sst = randInt(200, 1000)
    const sse = Math.round(sst * (1 - r2))
    return {
      id: `gen-slr-hard-${genId()}`, type: "numerical", topic: "simple-regression", difficulty: 3,
      question: `R² = ${r2}, SST = ${sst}. What is SSE? (Round to nearest whole number)`,
      correctAnswer: sse,
      explanation: `SSE = SST × (1 - R²) = ${sst} × ${round2(1-r2)} = ${sse}.`,
    }
  }},
]

// ─── Case Study ────────────────────────────────────────────────────────
export const regressionCaseStudyTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const n = 8
    const xs = Array.from({ length: n }, () => randInt(10, 50))
    const slope = round2(0.5 * randInt(1, 4))
    const intercept = randInt(5, 20)
    const points = xs.map((x) => ({ x, y: round2(slope * x + intercept + randInt(-5, 5)) }))
    const yMean = round2(points.reduce((s, p) => s + p.y, 0) / n)
    return {
      id: `gen-cs-reg-${genId()}`, type: "case-study", topic: "simple-regression", difficulty: 2,
      question: "Analyze the relationship between study hours and exam scores.",
      explanation: "Scatter plot analysis with regression line interpretation.",
      scenario: `A researcher collected data from ${n} students on hours studied and exam scores. The scatter plot shows the data with a fitted regression line.`,
      subQuestions: [
        { id: "cs-r1", question: "What type of relationship does the scatter plot suggest?", type: "mcq",
          options: ["Strong positive linear", "Strong negative linear", "No relationship", "Curvilinear"],
          correctAnswer: "Strong positive linear", explanation: "The points cluster around an upward-sloping line." },
        { id: "cs-r2", question: "Estimate the approximate slope from the graph.", type: "numerical",
          correctAnswer: slope, explanation: `The slope is approximately ${slope}.` },
        { id: "cs-r3", question: "Predict the score for a student who studies 30 hours.", type: "numerical",
          correctAnswer: round2(slope * 30 + intercept), explanation: `Score ≈ ${slope} × 30 + ${intercept} = ${round2(slope * 30 + intercept)}.` },
      ],
      chartConfig: {
        type: "scatter", title: "Study Hours vs Exam Score",
        points, xLabel: "Hours Studied", yLabel: "Exam Score",
        trendLine: { slope, intercept },
      },
    }
  }},
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const n = 8
    const xs = Array.from({ length: n }, () => randInt(10, 50))
    const slope = round2(0.5 * randInt(1, 4))
    const intercept = randInt(5, 20)
    const points = xs.map((x) => ({ x, y: round2(slope * x + intercept + randInt(-5, 5)) }))
    return {
      id: `gen-cs-reg2-${genId()}`, type: "case-study", topic: "simple-regression", difficulty: 2,
      question: "A startup predicts revenue from ad spend using linear regression.",
      explanation: "Using a fitted regression model for prediction.",
      scenario: `Revenue data from ${n} months. Fitted model: Revenue = ${intercept} + ${slope} × AdSpend. R² = 0.85. Residual standard error = 4.2.`,
      subQuestions: [
        { id: "cs-r2-1", question: `If ad spend is $30k, what is predicted revenue?`, type: "numerical",
          correctAnswer: round2(slope * 30 + intercept), explanation: `Revenue = ${intercept} + ${slope}×30 = ${round2(slope * 30 + intercept)}.` },
        { id: "cs-r2-2", question: "What does R² = 0.85 mean?", type: "mcq",
          options: ["85% of variance in revenue is explained by ad spend", "85% of months are profitable", "The slope is 0.85", "The intercept is 85%"],
          correctAnswer: "85% of variance in revenue is explained by ad spend", explanation: "R² is the proportion of variance explained." },
        { id: "cs-r2-3", question: "Can we conclude ads cause higher revenue?", type: "mcq",
          options: ["No — correlation does not imply causation", "Yes — R² is high enough", "Yes — slope is positive", "Only with a randomized experiment"],
          correctAnswer: "No — correlation does not imply causation", explanation: "Observational data shows association, not causation." },
      ],
      chartConfig: {
        type: "scatter", title: "Ad Spend vs Revenue",
        points, xLabel: "Ad Spend ($1000s)", yLabel: "Revenue ($1000s)",
        trendLine: { slope, intercept },
      },
    }
  }},
]

// ─── Formula Match ─────────────────────────────────────────────────────
export const regressionFormulaMatchTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 2, generate: () => {
    return {
      id: `gen-fm-slr-${genId()}`, type: "formula-match", topic: "simple-regression", difficulty: 2,
      question: "Which formula gives the OLS intercept estimate β̂₀?",
      formulaOptions: [
        { id: "fm1", label: "A", latex: "β̂₀ = ȳ - β̂₁x̄" },
        { id: "fm2", label: "B", latex: "β̂₀ = Σyᵢ / n" },
        { id: "fm3", label: "C", latex: "β̂₀ = Σ(xᵢ-x̄)(yᵢ-ȳ) / Σ(xᵢ-x̄)²" },
        { id: "fm4", label: "D", latex: "β̂₀ = x̄ - β̂₁ȳ" },
      ],
      correctAnswer: "fm1",
      explanation: "β̂₀ = ȳ - β̂₁x̄ ensures the regression line passes through (x̄, ȳ).",
    }
  }},
]

// ─── Equation (Step-by-Step) ───────────────────────────────────────────
export const regressionEquationTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const xbar = randInt(5, 15), ybar = randInt(10, 30), sxy = randInt(20, 80), sxx = randInt(20, 80)
    const slope = round2(sxy / sxx)
    const intercept = round2(ybar - slope * xbar)
    return {
      id: `gen-eq-slr-${genId()}`, type: "equation", topic: "simple-regression", difficulty: 2,
      question: `x̄ = ${xbar}, ȳ = ${ybar}, Sxy = ${sxy}, Sxx = ${sxx}. Find the regression equation.`,
      explanation: "β̂₁ = Sxy/Sxx, β̂₀ = ȳ - β̂₁x̄.",
      steps: [
        { label: "Slope β̂₁ = Sxy/Sxx", hint: `β̂₁ = ${sxy}/${sxx}`, correctAnswer: slope },
        { label: "Intercept β̂₀ = ȳ - β̂₁x̄", hint: `β̂₀ = ${ybar} - ${slope} × ${xbar}`, correctAnswer: intercept },
      ],
    }
  }},
]

// ─── Work Showing ──────────────────────────────────────────────────────
export const regressionWorkShowingTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 3, generate: () => {
    const r2 = round2(0.5 + 0.05 * randInt(4, 8))
    const n = randInt(20, 50)
    const sst = randInt(200, 1000)
    const sse = Math.round(sst * (1 - r2))
    const ssr = sst - sse
    return {
      id: `gen-ws-slr-${genId()}`, type: "work-showing", topic: "simple-regression", difficulty: 3,
      question: `R² = ${r2}, SST = ${sst}, n = ${n}. Find SSE, SSR, and interpret R².`,
      correctAnswer: sse,
      explanation: `SSE = SST(1-R²) = ${sst}×${round2(1-r2)} = ${sse}. SSR = SST - SSE = ${ssr}. R² = ${r2} means ${Math.round(r2*100)}% of variance in Y is explained by X.`,
    }
  }},
]

// ─── Multi-Select ──────────────────────────────────────────────────────
export const regressionMultiSelectTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 2, generate: () => {
    return {
      id: `gen-ms-slr-${genId()}`, type: "multi-select", topic: "simple-regression", difficulty: 2,
      question: "Which are assumptions of simple linear regression? (Select all that apply)",
      options: [
        "Linear relationship between X and Y",
        "Residuals are independent",
        "Residuals have constant variance (homoscedasticity)",
        "X is normally distributed",
        "Residuals are normally distributed",
      ],
      correctAnswer: "Linear relationship between X and Y, Residuals are independent, Residuals have constant variance (homoscedasticity), Residuals are normally distributed",
      explanation: "LINE assumptions: Linearity, Independence, Normality of residuals, Equal variance. X does not need to be normally distributed.",
    }
  }},
]

// ─── True/False ────────────────────────────────────────────────────────
export const regressionTrueFalseTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 1, generate: () => {
    const statements = [
      { statement: "In simple linear regression, R² equals the square of the correlation coefficient r.", answer: "True", explanation: "R² = r² in simple regression. It represents the proportion of variance in Y explained by X." },
      { statement: "The least-squares regression line always passes through (x̄, ȳ).", answer: "True", explanation: "β̂₀ = ȳ - β̂₁x̄ ensures the line passes through the point of means." },
      { statement: "Extrapolation beyond the data range is always reliable.", answer: "False", explanation: "Extrapolation is unreliable because the relationship may not hold outside the observed range of X values." },
      { statement: "A residual is the difference between observed and predicted Y values.", answer: "True", explanation: "Residual eᵢ = yᵢ - ŷᵢ. It measures how far the actual point is from the regression line." },
    ]
    const s = statements[randInt(0, statements.length - 1)]
    return {
      id: `gen-tf-slr-${genId()}`, type: "true-false", topic: "simple-regression", difficulty: 1,
      question: s.statement,
      correctAnswer: s.answer,
      explanation: s.explanation,
    }
  }},
]

// ─── Chart Interpret ───────────────────────────────────────────────────
export const regressionChartInterpretTemplates: QuestionTemplate[] = [
  { topic: "simple-regression", difficulty: 2, generate: () => {
    const slope = round2(2 + Math.random() * 4)
    return {
      id: genId("ci-slr"), type: "chart-interpret", topic: "simple-regression", difficulty: 2,
      question: "A scatterplot shows a positive linear trend with points clustered tightly around the line. What does this indicate?",
      options: [
        "Strong positive correlation",
        "Strong negative correlation",
        "Weak positive correlation",
        "No correlation",
      ],
      correctAnswer: "Strong positive correlation",
      explanation: "Tight clustering around an upward-sloping line indicates a strong positive linear relationship (r close to +1).",
      chartConfig: { type: "scatter", title: "Scatterplot with trend", points: [], xLabel: "X", yLabel: "Y" },
    }
  }},
]
