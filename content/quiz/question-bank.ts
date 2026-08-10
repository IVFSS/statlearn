import type { SubQuestion, EquationStep, ChartConfig, QuizQuestion } from "@/lib/quiz-engine/types"

export type BankQuestion = QuizQuestion

export const questionBank: BankQuestion[] = [
  // ─── Probability Basics ────────────────────────────────────────────────
  {
    id: "pb-1", type: "mcq", difficulty: 1, topic: "probability-basics",
    question: "What is the probability of rolling a sum of 7 with two fair dice?",
    options: ["1/6", "1/12", "5/36", "7/36"],
    correctAnswer: "1/6",
    explanation: "There are 6 combinations that sum to 7 out of 36 total outcomes. 6/36 = 1/6.",
  },
  {
    id: "pb-2", type: "mcq", difficulty: 1, topic: "probability-basics",
    question: "If P(A) = 0.3 and P(B) = 0.5, and A and B are independent, what is P(A ∩ B)?",
    options: ["0.15", "0.8", "0.35", "0.25"],
    correctAnswer: "0.15",
    explanation: "For independent events: P(A ∩ B) = P(A) × P(B) = 0.3 × 0.5 = 0.15.",
  },
  {
    id: "pb-3", type: "numerical", difficulty: 1, topic: "probability-basics",
    question: "A bag contains 4 red, 3 blue, and 5 green marbles. What is the probability of drawing a blue marble? (Round to 2 decimal places)",
    correctAnswer: 0.25,
    explanation: "P(blue) = 3/12 = 0.25.",
  },
  {
    id: "pb-4", type: "mcq", difficulty: 2, topic: "probability-basics",
    question: "Which statement correctly defines conditional probability?",
    options: ["P(A|B) = P(A) / P(B)", "P(A|B) = P(A ∩ B) / P(B)", "P(A|B) = P(A) × P(B)", "P(A|B) = P(A) + P(B)"],
    correctAnswer: "P(A|B) = P(A ∩ B) / P(B)",
    explanation: "Conditional probability is P(A|B) = P(A ∩ B) / P(B).",
  },
  {
    id: "pb-5", type: "mcq", difficulty: 2, topic: "probability-basics",
    question: "What does Bayes' theorem allow you to calculate?",
    options: ["The probability of two independent events both occurring", "An inverse probability from a direct probability", "The expected value of a random variable", "The variance of a sampling distribution"],
    correctAnswer: "An inverse probability from a direct probability",
    explanation: "Bayes' theorem lets you reverse the direction of conditioning: P(A|B) from P(B|A).",
  },
  {
    id: "pb-6", type: "numerical", difficulty: 3, topic: "probability-basics",
    question: "A disease affects 1% of a population. A test has 95% sensitivity and 90% specificity. If a person tests positive, what is the approximate probability they have the disease? (Round to nearest whole number)",
    correctAnswer: 9,
    explanation: "Using Bayes' theorem: P(D|+) ≈ 9%.",
  },

  // ─── Distributions ─────────────────────────────────────────────────────
  {
    id: "dist-1", type: "mcq", difficulty: 1, topic: "distributions",
    question: "What are the mean and standard deviation of the standard normal distribution?",
    options: ["μ=0, σ=1", "μ=1, σ=0", "μ=0, σ=0", "μ=1, σ=1"],
    correctAnswer: "μ=0, σ=1",
    explanation: "The standard normal distribution is N(0, 1).",
  },
  {
    id: "dist-2", type: "mcq", difficulty: 2, topic: "distributions",
    question: "Which distribution is used when estimating the mean of a normally distributed population with unknown variance and small sample size?",
    options: ["Normal distribution", "t-distribution", "Chi-square distribution", "F-distribution"],
    correctAnswer: "t-distribution",
    explanation: "The t-distribution accounts for the additional uncertainty from estimating σ with s.",
  },
  {
    id: "dist-3", type: "numerical", difficulty: 1, topic: "distributions",
    question: "For a binomial distribution with n=10 and p=0.3, what is the expected value?",
    correctAnswer: 3,
    explanation: "E(X) = np = 10 × 0.3 = 3.",
  },
  {
    id: "dist-4", type: "mcq", difficulty: 2, topic: "distributions",
    question: "As degrees of freedom increase, the t-distribution approaches which distribution?",
    options: ["Chi-square distribution", "Standard normal distribution", "Uniform distribution", "Exponential distribution"],
    correctAnswer: "Standard normal distribution",
    explanation: "The t-distribution converges to N(0,1) as df increases.",
  },
  {
    id: "dist-5", type: "formula-match", difficulty: 2, topic: "distributions",
    question: "Which formula gives the variance of a binomial distribution?",
    formulaOptions: [
      { id: "fm1", label: "A", latex: "np" },
      { id: "fm2", label: "B", latex: "np(1-p)" },
      { id: "fm3", label: "C", latex: "√(np(1-p))" },
      { id: "fm4", label: "D", latex: "n/p" },
    ],
    correctAnswer: "fm2",
    explanation: "The variance of a binomial distribution is np(1-p).",
  },
  {
    id: "dist-6", type: "mcq", difficulty: 3, topic: "distributions",
    question: "What is the mean of an F-distribution with df₁ and df₂?",
    options: ["df₂ / (df₂ - 2) for df₂ > 2", "df₁ / df₂", "Always equal to 1", "df₁ + df₂"],
    correctAnswer: "df₂ / (df₂ - 2) for df₂ > 2",
    explanation: "The mean of F(df₁, df₂) is df₂/(df₂-2) when df₂ > 2.",
  },

  // ─── Sampling & CLT ───────────────────────────────────────────────────
  {
    id: "clt-1", type: "mcq", difficulty: 1, topic: "sampling",
    question: "What does the Central Limit Theorem state?",
    options: ["All populations are normally distributed", "Sample means approach normality as n increases, regardless of population shape", "The sample standard deviation equals the population standard deviation", "Larger samples always have smaller means"],
    correctAnswer: "Sample means approach normality as n increases, regardless of population shape",
    explanation: "The CLT says the sampling distribution of x̄ becomes approximately normal as n grows.",
  },
  {
    id: "clt-2", type: "numerical", difficulty: 1, topic: "sampling",
    question: "If σ=12 and n=36, what is the standard error of the mean?",
    correctAnswer: 2,
    explanation: "SE = σ/√n = 12/√36 = 12/6 = 2.",
  },
  {
    id: "clt-3", type: "mcq", difficulty: 2, topic: "sampling",
    question: "How does the standard error change when sample size increases from 25 to 100?",
    options: ["It doubles", "It halves", "It quarters (divides by 4)", "It stays the same"],
    correctAnswer: "It halves",
    explanation: "SE = σ/√n. When n quadruples, √n doubles, so SE halves.",
  },
  {
    id: "clt-4", type: "mcq", difficulty: 2, topic: "sampling",
    question: "A sample of n=50 is drawn from a skewed-right population with μ=80, σ=15. The sampling distribution of x̄ is approximately:",
    options: ["Skewed right with mean 80", "Normal with mean 80 and SE ≈ 2.12", "Uniform between 0 and 160", "Normal with mean 15 and SE ≈ 80"],
    correctAnswer: "Normal with mean 80 and SE ≈ 2.12",
    explanation: "By CLT, x̄ ≈ N(80, 15/√50) ≈ N(80, 2.12).",
  },
  {
    id: "clt-5", type: "numerical", difficulty: 3, topic: "sampling",
    question: "If σ=20 and you want SE ≤ 2, what is the minimum sample size?",
    correctAnswer: 100,
    explanation: "SE = σ/√n ≤ 2 → √n ≥ 10 → n ≥ 100.",
  },

  // ─── Confidence Intervals ─────────────────────────────────────────────
  {
    id: "ci-1", type: "mcq", difficulty: 2, topic: "confidence-intervals",
    question: "What does a 95% confidence interval mean?",
    options: ["95% of the data falls within the interval", "If we repeated the study many times, 95% of intervals would contain the true parameter", "There is a 95% probability the parameter is in this specific interval", "95% of samples will have the same mean"],
    correctAnswer: "If we repeated the study many times, 95% of intervals would contain the true parameter",
    explanation: "A 95% CI means that in repeated sampling, 95% of such intervals would capture the true parameter.",
  },
  {
    id: "ci-2", type: "numerical", difficulty: 1, topic: "confidence-intervals",
    question: "x̄=50, σ=10, n=25. For a 95% CI (z*=1.96), what is the margin of error?",
    correctAnswer: 3.92,
    explanation: "ME = z* × σ/√n = 1.96 × 10/√25 = 1.96 × 2 = 3.92.",
  },
  {
    id: "ci-3", type: "mcq", difficulty: 2, topic: "confidence-intervals",
    question: "How does increasing the confidence level from 95% to 99% affect the CI?",
    options: ["It makes the interval narrower", "It makes the interval wider", "It does not change the interval", "It halves the interval width"],
    correctAnswer: "It makes the interval wider",
    explanation: "Higher confidence requires a larger critical value, making the interval wider.",
  },
  {
    id: "ci-4", type: "mcq", difficulty: 2, topic: "confidence-intervals",
    question: "What happens to CI width when sample size increases?",
    options: ["Width increases proportionally", "Width decreases (becomes more precise)", "Width stays the same", "Width depends on the population mean"],
    correctAnswer: "Width decreases (becomes more precise)",
    explanation: "Larger n reduces SE = σ/√n, narrowing the CI.",
  },
  {
    id: "ci-5", type: "numerical", difficulty: 3, topic: "confidence-intervals",
    question: "To estimate μ within ±2 units with σ=8 at 95% confidence, what minimum n is needed? (round up)",
    correctAnswer: 62,
    explanation: "n = (z* × σ / E)² = (1.96 × 8 / 2)² = 61.47 → 62.",
  },

  // ─── Hypothesis Testing ───────────────────────────────────────────────
  {
    id: "ht-1", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "What is the null hypothesis (H₀) typically?",
    options: ["The research hypothesis we want to prove", "A statement of no effect or no difference", "The alternative explanation", "The probability of a Type II error"],
    correctAnswer: "A statement of no effect or no difference",
    explanation: "H₀ is the default assumption — no effect, no difference.",
  },
  {
    id: "ht-2", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "A Type I error occurs when we:",
    options: ["Reject H₀ when H₀ is true", "Fail to reject H₀ when H₀ is false", "Correctly reject H₀", "Correctly fail to reject H₀"],
    correctAnswer: "Reject H₀ when H₀ is true",
    explanation: "Type I error (α) = false positive.",
  },
  {
    id: "ht-3", type: "numerical", difficulty: 2, topic: "hypothesis-testing",
    question: "If α = 0.05 and β = 0.20, what is the power of the test?",
    correctAnswer: 0.8,
    explanation: "Power = 1 - β = 1 - 0.20 = 0.80.",
  },
  {
    id: "ht-4", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "If the p-value is less than α, we:",
    options: ["Accept the null hypothesis", "Reject the null hypothesis", "Fail to reject the null hypothesis", "Increase the sample size"],
    correctAnswer: "Reject the null hypothesis",
    explanation: "When p < α, we reject H₀ in favor of H₁.",
  },
  {
    id: "ht-5", type: "mcq", difficulty: 3, topic: "hypothesis-testing",
    question: "Increasing α from 0.01 to 0.05 will:",
    options: ["Decrease both Type I and Type II errors", "Increase Type I error, decrease Type II error", "Decrease Type I error, increase Type II error", "Increase both Type I and Type II errors"],
    correctAnswer: "Increase Type I error, decrease Type II error",
    explanation: "Larger α makes it easier to reject H₀, increasing false positives but reducing false negatives.",
  },

  // ─── One-Sample Tests ─────────────────────────────────────────────────
  {
    id: "1s-1", type: "mcq", difficulty: 2, topic: "one-sample-tests",
    question: "When should you use a one-sample t-test instead of a z-test?",
    options: ["When n > 30", "When the population standard deviation σ is unknown", "When the data is categorical", "When the population is not normal"],
    correctAnswer: "When the population standard deviation σ is unknown",
    explanation: "The t-test uses s instead of σ, introducing extra uncertainty.",
  },
  {
    id: "1s-2", type: "numerical", difficulty: 1, topic: "one-sample-tests",
    question: "x̄=105, s=10, n=16. H₀: μ=100. What is the t-statistic?",
    correctAnswer: 2,
    explanation: "t = (x̄ - μ₀)/(s/√n) = (105-100)/(10/√16) = 5/2.5 = 2.00.",
  },
  {
    id: "1s-3", type: "mcq", difficulty: 2, topic: "one-sample-tests",
    question: "For a two-tailed test with α=0.05 and df=24, the critical t-value is approximately:",
    options: ["±1.711", "±2.064", "±2.492", "±1.960"],
    correctAnswer: "±2.064",
    explanation: "For df=24, two-tailed α=0.05, t* ≈ 2.064.",
  },
  {
    id: "1s-4", type: "mcq", difficulty: 1, topic: "one-sample-tests",
    question: "If you reject H₀ at α=0.05, what can you say about the p-value?",
    options: ["p = 0.05", "p < 0.05", "p > 0.05", "p = 1 - 0.05"],
    correctAnswer: "p < 0.05",
    explanation: "Rejecting at α=0.05 means p < 0.05.",
  },

  // ─── Two-Sample Tests ─────────────────────────────────────────────────
  {
    id: "2s-1", type: "mcq", difficulty: 1, topic: "two-sample-tests",
    question: "A two-sample t-test is used to compare:",
    options: ["One sample mean to a known value", "Two independent group means", "Before and after measurements on the same subjects", "A sample proportion to a population proportion"],
    correctAnswer: "Two independent group means",
    explanation: "The two-sample t-test compares means from two independent groups.",
  },
  {
    id: "2s-2", type: "mcq", difficulty: 2, topic: "two-sample-tests",
    question: "A paired t-test is appropriate when:",
    options: ["The two groups have different sample sizes", "Each subject is measured twice (before/after)", "The populations have unequal variances", "The data is not normally distributed"],
    correctAnswer: "Each subject is measured twice (before/after)",
    explanation: "Paired t-tests analyze the differences within matched pairs.",
  },
  {
    id: "2s-3", type: "numerical", difficulty: 3, topic: "two-sample-tests",
    question: "Group A: x̄₁=72, s₁=8, n₁=30. Group B: x̄₂=68, s₂=10, n₂=35. What is the approximate t-statistic?",
    correctAnswer: 1.79,
    explanation: "t = (72-68)/√(8²/30 + 10²/35) = 4/√(2.133 + 2.857) = 4/√4.990 ≈ 1.79.",
  },

  // ─── ANOVA ─────────────────────────────────────────────────────────────
  {
    id: "anova-1", type: "mcq", difficulty: 1, topic: "anova",
    question: "What does ANOVA test?",
    options: ["Whether two variances are equal", "Whether three or more group means are equal", "Whether data is normally distributed", "The correlation between variables"],
    correctAnswer: "Whether three or more group means are equal",
    explanation: "ANOVA tests H₀: μ₁ = μ₂ = μ₃ = ...",
  },
  {
    id: "anova-2", type: "mcq", difficulty: 2, topic: "anova",
    question: "The F-statistic in ANOVA is the ratio of:",
    options: ["Within-group variance to between-group variance", "Between-group variance to within-group variance", "Total variance to between-group variance", "Standard deviations of two groups"],
    correctAnswer: "Between-group variance to within-group variance",
    explanation: "F = MSB/MSW. Large F means groups differ.",
  },
  {
    id: "anova-3", type: "formula-match", difficulty: 2, topic: "anova",
    question: "Which formula computes the F-statistic in one-way ANOVA?",
    formulaOptions: [
      { id: "af1", label: "A", latex: "F = MSB / MSW" },
      { id: "af2", label: "B", latex: "F = MSW / MSB" },
      { id: "af3", label: "C", latex: "F = SSB / SSW" },
      { id: "af4", label: "D", latex: "F = (x̄₁ - x̄₂) / s" },
    ],
    correctAnswer: "af1",
    explanation: "F = MSB / MSW, where MS = SS/df for each source.",
  },
  {
    id: "anova-4", type: "numerical", difficulty: 3, topic: "anova",
    question: "SSB=120, SSW=180, 3 groups, 30 total observations. What is F?",
    correctAnswer: 9,
    explanation: "MSB = 120/2 = 60. MSW = 180/27 ≈ 6.667. F = 60/6.667 = 9.00.",
  },
  {
    id: "anova-5", type: "mcq", difficulty: 2, topic: "anova",
    question: "If ANOVA rejects H₀, which procedure finds which specific groups differ?",
    options: ["Another ANOVA", "Post-hoc tests (e.g., Tukey's HSD)", "Increase sample size", "Check for normality"],
    correctAnswer: "Post-hoc tests (e.g., Tukey's HSD)",
    explanation: "Post-hoc tests compare all pairwise means while controlling for multiple comparisons.",
  },

  // ─── Non-Parametric Tests ──────────────────────────────────────────────
  {
    id: "np-1", type: "mcq", difficulty: 2, topic: "non-parametric",
    question: "When should you use a non-parametric test instead of a t-test?",
    options: ["When n is very large", "When assumptions like normality are violated", "When the p-value is very small", "When comparing more than 2 groups"],
    correctAnswer: "When assumptions like normality are violated",
    explanation: "Non-parametric tests don't assume normality.",
  },
  {
    id: "np-2", type: "mcq", difficulty: 2, topic: "non-parametric",
    question: "The Mann-Whitney U test is the non-parametric alternative to:",
    options: ["One-sample t-test", "Paired t-test", "Independent two-sample t-test", "One-way ANOVA"],
    correctAnswer: "Independent two-sample t-test",
    explanation: "Mann-Whitney U compares two independent groups on ranks.",
  },
  {
    id: "np-3", type: "mcq", difficulty: 2, topic: "non-parametric",
    question: "The Wilcoxon signed-rank test is the non-parametric alternative to:",
    options: ["Independent two-sample t-test", "Paired t-test", "One-way ANOVA", "Chi-square test"],
    correctAnswer: "Paired t-test",
    explanation: "Wilcoxon signed-rank compares paired differences when normality is violated.",
  },

  // ─── Correlation ───────────────────────────────────────────────────────
  {
    id: "corr-1", type: "mcq", difficulty: 1, topic: "correlation",
    question: "What does a Pearson correlation of r = -0.85 indicate?",
    options: ["A strong positive linear relationship", "A weak negative linear relationship", "A strong negative linear relationship", "No linear relationship"],
    correctAnswer: "A strong negative linear relationship",
    explanation: "r = -0.85 means strong (|r| > 0.7), negative linear association.",
  },
  {
    id: "corr-2", type: "numerical", difficulty: 2, topic: "correlation",
    question: "If r = 0.6, what percentage of variance in Y is explained by X? (r² as %)",
    correctAnswer: 36,
    explanation: "R² = r² = 0.6² = 0.36 = 36%.",
  },
  {
    id: "corr-3", type: "mcq", difficulty: 1, topic: "correlation",
    question: "The correlation coefficient r ranges from:",
    options: ["0 to 1", "-1 to 1", "-∞ to ∞", "0 to 100"],
    correctAnswer: "-1 to 1",
    explanation: "r is always between -1 and +1.",
  },
  {
    id: "corr-4", type: "mcq", difficulty: 2, topic: "correlation",
    question: "Spearman's rank correlation is used when:",
    options: ["Both variables are normally distributed", "The relationship is linear but not monotonic", "Data is ordinal or the relationship is monotonic but not linear", "Sample size is very small"],
    correctAnswer: "Data is ordinal or the relationship is monotonic but not linear",
    explanation: "Spearman's ρ measures monotonic association using ranks.",
  },

  // ─── Simple Linear Regression ──────────────────────────────────────────
  {
    id: "slr-1", type: "mcq", difficulty: 1, topic: "simple-regression",
    question: "In y = β₀ + β₁x, what does β₁ represent?",
    options: ["The y-intercept", "The predicted y when x = 0", "The change in y for a one-unit increase in x", "The correlation between x and y"],
    correctAnswer: "The change in y for a one-unit increase in x",
    explanation: "β₁ is the slope.",
  },
  {
    id: "slr-2", type: "numerical", difficulty: 1, topic: "simple-regression",
    question: "If β₀ = 5 and β₁ = 2.5, what is the predicted y when x = 4?",
    correctAnswer: 15,
    explanation: "ŷ = 5 + 2.5(4) = 15.",
  },
  {
    id: "slr-3", type: "mcq", difficulty: 2, topic: "simple-regression",
    question: "R² measures:",
    options: ["The slope of the regression line", "The proportion of variance in Y explained by X", "The correlation between residuals", "The standard deviation of X"],
    correctAnswer: "The proportion of variance in Y explained by X",
    explanation: "R² tells you what fraction of variation in Y is accounted for by the model.",
  },
  {
    id: "slr-4", type: "formula-match", difficulty: 2, topic: "simple-regression",
    question: "Which formula gives the OLS slope estimate β̂₁?",
    formulaOptions: [
      { id: "sf1", label: "A", latex: "β̂₁ = Σ(xᵢ - x̄)(yᵢ - ȳ) / Σ(xᵢ - x̄)²" },
      { id: "sf2", label: "B", latex: "β̂₁ = Σyᵢ / Σxᵢ" },
      { id: "sf3", label: "C", latex: "β̂₁ = ȳ - β̂₀x̄" },
      { id: "sf4", label: "D", latex: "β̂₁ = Cov(X,Y) × Var(X)" },
    ],
    correctAnswer: "sf1",
    explanation: "β̂₁ = Sxy/Sxx = Σ(xᵢ-x̄)(yᵢ-ȳ) / Σ(xᵢ-x̄)².",
  },

  // ─── Multiple Regression ───────────────────────────────────────────────
  {
    id: "mr-1", type: "mcq", difficulty: 2, topic: "multiple-regression",
    question: "Adjusted R² is used instead of R² because:",
    options: ["It's easier to calculate", "It penalizes for adding unnecessary predictors", "It's always larger than R²", "It works with categorical data"],
    correctAnswer: "It penalizes for adding unnecessary predictors",
    explanation: "Adjusted R² decreases if a predictor doesn't improve the model enough.",
  },
  {
    id: "mr-2", type: "mcq", difficulty: 2, topic: "multiple-regression",
    question: "Multicollinearity occurs when:",
    options: ["The residuals are not normally distributed", "Two or more predictors are highly correlated with each other", "The sample size is too small", "The dependent variable is categorical"],
    correctAnswer: "Two or more predictors are highly correlated with each other",
    explanation: "Multicollinearity makes it hard to isolate individual predictor effects.",
  },
  {
    id: "mr-3", type: "mcq", difficulty: 2, topic: "multiple-regression",
    question: "In multiple regression, the coefficient β₂ represents:",
    options: ["The total effect of X₂ on Y", "The effect of X₂ on Y, holding all other predictors constant", "The correlation between X₂ and Y", "The intercept of the regression plane"],
    correctAnswer: "The effect of X₂ on Y, holding all other predictors constant",
    explanation: "Each β in multiple regression is a partial coefficient.",
  },

  // ─── Case Studies ──────────────────────────────────────────────────────
  {
    id: "cs-1", type: "case-study", difficulty: 2, topic: "hypothesis-testing",
    question: "Analyze this clinical trial scenario.",
    scenario: "A pharmaceutical company is testing a new blood pressure medication. They recruit 200 patients: 100 receive the drug and 100 receive a placebo. After 12 weeks, the mean systolic blood pressure reduction is:\n\n• Drug group: x̄₁ = 12.4 mmHg, s₁ = 3.2\n• Placebo group: x̄₂ = 8.1 mmHg, s₂ = 2.9\n\nThe researchers want to test whether the drug produces a significantly greater reduction in blood pressure than the placebo at α = 0.05.",
    subQuestions: [
      {
        id: "cs-1a",
        question: "Which test should the researchers use?",
        type: "mcq",
        options: ["One-sample t-test", "Independent two-sample t-test", "Paired t-test", "One-way ANOVA"],
        correctAnswer: "Independent two-sample t-test",
        explanation: "Two independent groups (drug vs placebo) are being compared on a continuous outcome.",
      },
      {
        id: "cs-1b",
        question: "What is the t-statistic? (Round to 2 decimal places)",
        type: "numerical",
        correctAnswer: 9.96,
        explanation: "t = (12.4 - 8.1) / √(3.2²/100 + 2.9²/100) = 4.3 / √(0.1024 + 0.0841) = 4.3 / 0.4318 ≈ 9.96.",
      },
      {
        id: "cs-1c",
        question: "What is the approximate degrees of freedom?",
        type: "numerical",
        correctAnswer: 198,
        explanation: "Using the conservative approach: df ≈ n₁ + n₂ - 2 = 100 + 100 - 2 = 198. (Welch's approximation gives a similar result.)",
      },
      {
        id: "cs-1d",
        question: "At α = 0.05, what is the conclusion?",
        type: "mcq",
        options: ["Fail to reject H₀ — no significant difference", "Reject H₀ — the drug produces a significantly greater reduction", "Cannot determine without more information", "Reject H₀ — the placebo is better"],
        correctAnswer: "Reject H₀ — the drug produces a significantly greater reduction",
        explanation: "With t ≈ 9.96 and df ≈ 198, the p-value is essentially 0, far below α = 0.05.",
      },
    ],
    explanation: "This is a classic two-sample t-test scenario comparing treatment vs control. The large t-statistic and tiny p-value provide strong evidence that the drug is effective.",
  },
  {
    id: "cs-2", type: "case-study", difficulty: 3, topic: "anova",
    question: "Analyze this manufacturing quality scenario.",
    scenario: "A factory produces light bulbs using three different machines. The quality control team wants to know if there's a significant difference in the mean lifespan (in hours) of bulbs produced by each machine.\n\nSample data collected:\n• Machine A: n₁ = 8, x̄₁ = 1020, s₁ = 45\n• Machine B: n₂ = 8, x̄₂ = 980, s₂ = 50\n• Machine C: n₃ = 8, x̄₃ = 960, s₃ = 55\n\nOverall mean: x̄ = 986.67\nSSB = 24,000, SSW = 54,000",
    subQuestions: [
      {
        id: "cs-2a",
        question: "What is the between-group degrees of freedom (dfB)?",
        type: "numerical",
        correctAnswer: 2,
        explanation: "dfB = k - 1 = 3 - 1 = 2, where k is the number of groups.",
      },
      {
        id: "cs-2b",
        question: "What is the within-group degrees of freedom (dfW)?",
        type: "numerical",
        correctAnswer: 21,
        explanation: "dfW = N - k = 24 - 3 = 21, where N is total sample size.",
      },
      {
        id: "cs-2c",
        question: "What is the F-statistic? (Round to 2 decimal places)",
        type: "numerical",
        correctAnswer: 4.67,
        explanation: "MSB = SSB/dfB = 24000/2 = 12000. MSW = SSW/dfW = 54000/21 ≈ 2571.43. F = 12000/2571.43 ≈ 4.67.",
      },
      {
        id: "cs-2d",
        question: "The critical F-value for α = 0.05 with df₁=2, df₂=21 is approximately 3.47. What should the team conclude?",
        type: "mcq",
        options: ["Fail to reject H₀ — machines produce equal quality", "Reject H₀ — at least one machine produces bulbs with a different mean lifespan", "All machines are equally good", "Need more data to decide"],
        correctAnswer: "Reject H₀ — at least one machine produces bulbs with a different mean lifespan",
        explanation: "F = 4.67 > F* = 3.47, so we reject H₀. At least one machine differs in mean lifespan.",
      },
    ],
    explanation: "ANOVA compares three+ group means simultaneously. A significant F means at least one group differs, but doesn't tell us which specific pair differs (that requires post-hoc tests).",
  },
  {
    id: "cs-3", type: "case-study", difficulty: 2, topic: "simple-regression",
    question: "Analyze this marketing budget scenario.",
    scenario: "A company wants to predict sales (in $1000s) based on advertising budget (in $1000s). They collect data from 12 months:\n\nx = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65]\ny = [25, 33, 42, 50, 58, 66, 74, 82, 91, 98, 107, 115]\n\nRegression results: ŷ = 7.2 + 1.64x, R² = 0.998",
    subQuestions: [
      {
        id: "cs-3a",
        question: "What does the slope (1.64) tell us in context?",
        type: "mcq",
        options: [
          "For each $1000 increase in ad budget, sales increase by about $1640",
          "Total sales are 1.64 times the ad budget",
          "The correlation is 1.64",
          "The minimum sales are $1640"
        ],
        correctAnswer: "For each $1000 increase in ad budget, sales increase by about $1640",
        explanation: "β₁ = 1.64 means each $1K increase in x is associated with a $1.64K increase in y. Since both are in $1000s, that's $1640.",
      },
      {
        id: "cs-3b",
        question: "Predict sales when the ad budget is $50,000. (in $1000s, round to nearest whole number)",
        type: "numerical",
        correctAnswer: 89,
        explanation: "ŷ = 7.2 + 1.64(50) = 7.2 + 82 = 89.2 ≈ $89,000.",
      },
      {
        id: "cs-3c",
        question: "What does R² = 0.998 mean?",
        type: "mcq",
        options: [
          "99.8% of the variation in sales is explained by advertising budget",
          "99.8% of predictions are correct",
          "The correlation is 0.998²",
          "The model is wrong 0.2% of the time"
        ],
        correctAnswer: "99.8% of the variation in sales is explained by advertising budget",
        explanation: "R² is the proportion of variance in Y explained by the regression model.",
      },
    ],
    explanation: "This regression model fits extremely well (R² = 0.998). The slope gives the marginal return on ad spending, and R² tells us the model explains almost all the variation in sales.",
  },
  {
    id: "cs-4", type: "case-study", difficulty: 3, topic: "chi-square",
    question: "Analyze this customer satisfaction scenario.",
    scenario: "A restaurant chain surveys 300 customers across three locations to see if satisfaction depends on location.\n\n              | Location A | Location B | Location C |\nSatisfied     |    60      |    45      |    50      |\nNeutral       |    25      |    30      |    20      |\nDissatisfied  |    15      |    25      |    30      |\n\nTotal: A = 100, B = 100, C = 100\nRow totals: Satisfied = 155, Neutral = 75, Dissatisfied = 70",
    subQuestions: [
      {
        id: "cs-4a",
        question: "What is the expected count for (Satisfied, Location A)? (Round to 1 decimal)",
        type: "numerical",
        correctAnswer: 51.7,
        explanation: "E = (row total × column total) / grand total = (155 × 100) / 300 = 51.67 ≈ 51.7.",
      },
      {
        id: "cs-4b",
        question: "What are the degrees of freedom?",
        type: "numerical",
        correctAnswer: 4,
        explanation: "df = (r-1)(c-1) = (3-1)(3-1) = 2 × 2 = 4.",
      },
      {
        id: "cs-4c",
        question: "The chi-square statistic is 12.4. The critical value at α = 0.05 with df = 4 is 9.488. What is the conclusion?",
        type: "mcq",
        options: [
          "Satisfaction is independent of location",
          "Satisfaction depends on location",
          "All locations have equal satisfaction",
          "Need more data"
        ],
        correctAnswer: "Satisfaction depends on location",
        explanation: "χ² = 12.4 > 9.488, so we reject H₀ of independence. Customer satisfaction is associated with location.",
      },
    ],
    explanation: "The chi-square test of independence checks whether two categorical variables are associated. Large χ² values indicate the observed counts deviate significantly from what we'd expect under independence.",
  },

  // ─── Equation Step-by-Step ────────────────────────────────────────────
  {
    id: "eq-1", type: "equation", difficulty: 2, topic: "one-sample-tests",
    question: "A sample of n = 25 has x̄ = 52 and s = 8. Test H₀: μ = 50 against H₁: μ ≠ 50 at α = 0.05.",
    steps: [
      {
        label: "Step 1: Compute the standard error",
        hint: "SE = s / √n",
        correctAnswer: 1.6,
      },
      {
        label: "Step 2: Compute the t-statistic",
        hint: "t = (x̄ - μ₀) / SE",
        correctAnswer: 1.25,
      },
      {
        label: "Step 3: State the degrees of freedom",
        hint: "df = n - 1",
        correctAnswer: 24,
      },
    ],
    explanation: "SE = 8/√25 = 1.6. t = (52-50)/1.6 = 1.25. df = 24. Since |t| = 1.25 < t* ≈ 2.064, we fail to reject H₀.",
  },
  {
    id: "eq-2", type: "equation", difficulty: 3, topic: "two-sample-tests",
    question: "Group A: x̄₁ = 78, s₁ = 10, n₁ = 30. Group B: x̄₂ = 72, s₂ = 12, n₂ = 35. Compute the t-statistic for testing μ₁ = μ₂.",
    steps: [
      {
        label: "Step 1: Compute the standard error",
        hint: "SE = √(s₁²/n₁ + s₂²/n₂)",
        correctAnswer: 2.73,
      },
      {
        label: "Step 2: Compute the t-statistic",
        hint: "t = (x̄₁ - x̄₂) / SE",
        correctAnswer: 2.20,
      },
    ],
    explanation: "SE = √(100/30 + 144/35) = √(3.333 + 4.114) = √7.447 ≈ 2.73. t = 6/2.73 ≈ 2.20.",
  },
  {
    id: "eq-3", type: "equation", difficulty: 2, topic: "confidence-intervals",
    question: "Construct a 95% confidence interval for the mean. Given: x̄ = 45, σ = 12, n = 36.",
    steps: [
      {
        label: "Step 1: Compute the standard error",
        hint: "SE = σ / √n",
        correctAnswer: 2,
      },
      {
        label: "Step 2: Find the margin of error",
        hint: "ME = z* × SE (for 95%, z* ≈ 1.96)",
        correctAnswer: 3.92,
      },
      {
        label: "Step 3: State the lower bound of the CI",
        hint: "Lower = x̄ - ME",
        correctAnswer: 41.08,
      },
    ],
    explanation: "SE = 12/√36 = 2. ME = 1.96 × 2 = 3.92. CI = [45 - 3.92, 45 + 3.92] = [41.08, 48.92].",
  },

  // ─── Work Showing ─────────────────────────────────────────────────────
  {
    id: "ws-1", type: "work-showing", difficulty: 3, topic: "simple-regression",
    question: "A researcher finds that for n = 50 data points, the regression equation is ŷ = 3.2 + 1.8x, with SSE = 144 and SST = 400. Show your work to compute and interpret R².",
    explanation: "R² = 1 - SSE/SST = 1 - 144/400 = 1 - 0.36 = 0.64. This means 64% of the variation in Y is explained by the regression on X. The model has moderate explanatory power.",
  },
  {
    id: "ws-2", type: "work-showing", difficulty: 3, topic: "anova",
    question: "Given SSB = 180, SSW = 420, k = 4 groups, N = 40 total observations. Perform the full ANOVA: compute MSB, MSW, F, and state your conclusion at α = 0.05.",
    explanation: "dfB = 3, dfW = 36. MSB = 180/3 = 60. MSW = 420/36 ≈ 11.67. F = 60/11.67 ≈ 5.14. Critical F(3,36) ≈ 2.87. Since 5.14 > 2.87, reject H₀.",
  },

  // ─── one-sample-tests difficulty 3 ────────────────────────────────
  {
    id: "1s-5", type: "numerical", difficulty: 3, topic: "one-sample-tests",
    question: "A factory claims μ = 500g. A sample of n = 25 yields x̄ = 495, s = 10. Test at α = 0.01. What is the t-statistic and p-value range?",
    correctAnswer: -2.5,
    explanation: "t = (495 - 500) / (10/√25) = -5/2 = -2.5. With df = 24, |t| = 2.5. Critical t₀.₀₁(24) ≈ 2.797. Since 2.5 < 2.797, fail to reject at α = 0.01. p-value is between 0.01 and 0.02.",
  },
  {
    id: "1s-6", type: "mcq", difficulty: 3, topic: "one-sample-tests",
    question: "A one-sample t-test gives t = 3.2 with df = 15. At α = 0.01 (two-tailed), what is the correct conclusion?",
    options: ["Reject H₀ — strong evidence of a difference", "Fail to reject H₀ — insufficient evidence", "Cannot determine without the p-value", "Need a larger sample size"],
    correctAnswer: "Reject H₀ — strong evidence of a difference",
    explanation: "Critical t₀.₀₀₅(15) ≈ 2.947. Since 3.2 > 2.947, reject H₀. The p-value < 0.01.",
  },

  // ─── chi-square difficulty 1 ──────────────────────────────────────
  {
    id: "chi-1", type: "mcq", difficulty: 1, topic: "chi-square",
    question: "A chi-square goodness-of-fit test is used to:",
    options: ["Compare observed frequencies to expected frequencies", "Test if two variables are independent", "Compare two population variances", "Test for normality"],
    correctAnswer: "Compare observed frequencies to expected frequencies",
    explanation: "The chi-square goodness-of-fit test checks whether observed categorical data matches an expected distribution.",
  },
  {
    id: "chi-2", type: "mcq", difficulty: 1, topic: "chi-square",
    question: "For a chi-square test, which condition must be met?",
    options: ["Expected frequencies should be at least 5", "Data must be normally distributed", "Sample size must be less than 30", "Population standard deviation must be known"],
    correctAnswer: "Expected frequencies should be at least 5",
    explanation: "The chi-square approximation requires expected frequencies ≥ 5 in each cell.",
  },

  // ─── chi-square difficulty 2 ──────────────────────────────────────
  {
    id: "chi-3", type: "numerical", difficulty: 2, topic: "chi-square",
    question: "A 2×2 contingency table has observed values: 30, 10, 15, 45. What is the chi-square statistic? (Round to 2 decimal places)",
    correctAnswer: 24.24,
    explanation: "Expected: row totals × col totals / grand total. Row totals: 40, 60. Col totals: 45, 55. Grand total: 100. E₁₁ = 40×45/100 = 18, E₁₂ = 40×55/100 = 22, E₂₁ = 60×45/100 = 27, E₂₂ = 60×55/100 = 33. χ² = (30-18)²/18 + (10-22)²/22 + (15-27)²/27 + (45-33)²/33 = 8 + 6.55 + 5.33 + 4.36 = 24.24.",
  },
  {
    id: "chi-4", type: "mcq", difficulty: 2, topic: "chi-square",
    question: "In a chi-square test of independence with a 3×4 table, how many degrees of freedom are there?",
    options: ["6", "7", "12", "9"],
    correctAnswer: "6",
    explanation: "df = (rows - 1)(cols - 1) = (3-1)(4-1) = 2 × 3 = 6.",
  },

  // ─── non-parametric difficulty 1 ──────────────────────────────────
  {
    id: "np-4", type: "mcq", difficulty: 1, topic: "non-parametric",
    question: "Which of the following is a non-parametric test?",
    options: ["Mann-Whitney U test", "One-sample t-test", "F-test for variances", "Z-test for proportions"],
    correctAnswer: "Mann-Whitney U test",
    explanation: "The Mann-Whitney U test is a non-parametric alternative to the independent two-sample t-test.",
  },
  {
    id: "np-5", type: "mcq", difficulty: 1, topic: "non-parametric",
    question: "Non-parametric tests are most appropriate when:",
    options: ["Data is ordinal or severely skewed", "Sample size is large", "Population variance is known", "Data is normally distributed"],
    correctAnswer: "Data is ordinal or severely skewed",
    explanation: "Non-parametric tests don't assume normality, making them ideal for ordinal data or skewed distributions.",
  },

  // ─── non-parametric difficulty 3 ──────────────────────────────────
  {
    id: "np-6", type: "mcq", difficulty: 3, topic: "non-parametric",
    question: "In a Wilcoxon signed-rank test, the test statistic W = min(W⁺, W⁻). If W⁺ = 45 and W⁻ = 30 for n = 12, what is W?",
    options: ["30", "45", "75", "15"],
    correctAnswer: "30",
    explanation: "W = min(W⁺, W⁻) = min(45, 30) = 30.",
  },
  {
    id: "np-7", type: "mcq", difficulty: 3, topic: "non-parametric",
    question: "When comparing 4 independent groups with ordinal data, which test should be used?",
    options: ["Kruskal-Wallis test", "One-way ANOVA", "Mann-Whitney U test", "Paired t-test"],
    correctAnswer: "Kruskal-Wallis test",
    explanation: "Kruskal-Wallis is the non-parametric alternative to one-way ANOVA for comparing 3+ independent groups.",
  },

  // ─── correlation difficulty 3 ─────────────────────────────────────
  {
    id: "corr-5", type: "mcq", difficulty: 3, topic: "correlation",
    question: "If r = 0.85 with n = 20, and the critical value at α = 0.01 is 0.537, what can you conclude?",
    options: ["Reject H₀: ρ = 0 — significant correlation", "Fail to reject H₀: ρ = 0", "The correlation is spurious", "Need more data"],
    correctAnswer: "Reject H₀: ρ = 0 — significant correlation",
    explanation: "|r| = 0.85 > 0.537 (critical value). Reject H₀: ρ = 0. There is a statistically significant correlation.",
  },
  {
    id: "corr-6", type: "numerical", difficulty: 3, topic: "correlation",
    question: "Given Σ(x-x̄)(y-ȳ) = 120, Σ(x-x̄)² = 80, Σ(y-ȳ)² = 240, and n = 25. What is the Pearson correlation r? (Round to 4 decimal places)",
    correctAnswer: 0.8660,
    explanation: "r = Sxy / √(Sxx × Syy) = 120 / √(80 × 240) = 120 / √19200 = 120 / 138.564 ≈ 0.8660.",
  },

  // ─── multiple-regression difficulty 1 ──────────────────────────────
  {
    id: "mr-4", type: "mcq", difficulty: 1, topic: "multiple-regression",
    question: "In multiple regression, adding a predictor variable will always:",
    options: ["Increase or keep R² the same", "Decrease R²", "Increase adjusted R²", "Decrease the p-value"],
    correctAnswer: "Increase or keep R² the same",
    explanation: "R² never decreases when a predictor is added, though it may increase by a trivially small amount.",
  },
  {
    id: "mr-5", type: "mcq", difficulty: 1, topic: "multiple-regression",
    question: "What does the intercept b₀ represent in Ŷ = b₀ + b₁X₁ + b₂X₂?",
    options: ["The predicted Y when all predictors are zero", "The slope for X₁", "The correlation between X₁ and X₂", "The R² value"],
    correctAnswer: "The predicted Y when all predictors are zero",
    explanation: "The intercept is the predicted value of Y when all predictor variables equal zero.",
  },

  // ─── multiple-regression difficulty 3 ──────────────────────────────
  {
    id: "mr-6", type: "mcq", difficulty: 3, topic: "multiple-regression",
    question: "Variance Inflation Factor (VIF) measures:",
    options: ["How much a predictor's variance is inflated due to multicollinearity", "The total variance explained by the model", "The variance of the residuals", "The standard error of the intercept"],
    correctAnswer: "How much a predictor's variance is inflated due to multicollinearity",
    explanation: "VIF = 1/(1-R²ⱼ) where R²ⱼ is the R² from regressing predictor j on all other predictors. VIF > 10 indicates severe multicollinearity.",
  },
  {
    id: "mr-7", type: "numerical", difficulty: 3, topic: "multiple-regression",
    question: "A model with 4 predictors has R² = 0.75 and n = 50. What is adjusted R²? (Round to 4 decimal places)",
    correctAnswer: 0.7283,
    explanation: "R²_adj = 1 - (1-R²)(n-1)/(n-k-1) = 1 - 0.25 × 49/45 = 1 - 0.2717 = 0.7283.",
  },
]

export function getFilteredQuestions(
  topics: string[],
  difficulty: 1 | 2 | 3,
  numQuestions: number
): BankQuestion[] {
  const filtered = questionBank.filter(
    (q) => topics.includes(q.topic) && q.difficulty === difficulty
  )

  if (filtered.length >= numQuestions) {
    // Fisher-Yates shuffle
    const shuffled = [...filtered]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled.slice(0, numQuestions)
  }

  const nearby = questionBank.filter(
    (q) => topics.includes(q.topic) && Math.abs(q.difficulty - difficulty) <= 1
  )
  // Fisher-Yates shuffle
  const shuffled = [...nearby]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, numQuestions)
}

// ─── Additional Questions (Adapted from OpenStax CC BY-NC-SA 4.0) ──────────
const additionalQuestions: BankQuestion[] = [
  // ─── Probability Basics (additional) ──────────────────────────────
  {
    id: "pb-7", type: "mcq", difficulty: 1, topic: "probability-basics",
    question: "A jar contains 50 red, 25 blue, and 15 yellow marbles. What is P(blue)?",
    options: ["0.28", "0.62", "0.19", "0.31"],
    correctAnswer: "0.28",
    explanation: "P(blue) = 25/(50+25+15) = 25/90 ≈ 0.28.",
  },
  {
    id: "pb-8", type: "mcq", difficulty: 1, topic: "probability-basics",
    question: "Events A and B are independent. P(A) = 0.3, P(B) = 0.5. What is P(A AND B)?",
    options: ["0.15", "0.80", "0.60", "0.35"],
    correctAnswer: "0.15",
    explanation: "P(A AND B) = P(A) × P(B) = 0.3 × 0.5 = 0.15.",
  },
  {
    id: "pb-9", type: "mcq", difficulty: 2, topic: "probability-basics",
    question: "Events C and D are mutually exclusive. P(C) = 0.18, P(D) = 0.03. What is P(C OR D)?",
    options: ["0.21", "0.15", "0.054", "0.18"],
    correctAnswer: "0.21",
    explanation: "P(C OR D) = P(C) + P(D) = 0.18 + 0.03 = 0.21 (mutually exclusive).",
  },
  {
    id: "pb-10", type: "mcq", difficulty: 2, topic: "probability-basics",
    question: "An archer hits the bullseye 70% of the time. If she hits it on one shot, her probability of hitting it on the next shot is 0.85. What is P(hit on two consecutive shots)?",
    options: ["0.595", "0.70", "0.85", "0.49"],
    correctAnswer: "0.595",
    explanation: "P(A AND B) = P(B|A) × P(A) = 0.85 × 0.70 = 0.595.",
  },

  // ─── Distributions (additional) ──────────────────────────────────
  {
    id: "dist-7", type: "numerical", difficulty: 1, topic: "distributions",
    question: "In a binomial experiment, if p = 0.65, what does q equal?",
    correctAnswer: 0.35,
    explanation: "q = 1 - p = 1 - 0.65 = 0.35.",
  },
  {
    id: "dist-8", type: "numerical", difficulty: 2, topic: "distributions",
    question: "X ~ B(100, 0.65). What is the mean of X?",
    correctAnswer: 65,
    explanation: "μ = np = 100 × 0.65 = 65.",
  },
  {
    id: "dist-9", type: "numerical", difficulty: 2, topic: "distributions",
    question: "X ~ B(100, 0.65). What is the standard deviation? (Round to 2 decimal places)",
    correctAnswer: 4.77,
    explanation: "σ = √(npq) = √(100 × 0.65 × 0.35) = √22.75 ≈ 4.77.",
  },
  {
    id: "dist-10", type: "mcq", difficulty: 2, topic: "distributions",
    question: "What are the two essential characteristics of a discrete probability distribution?",
    options: ["Probabilities sum to 1 and each probability is between 0 and 1", "All outcomes are equally likely", "The distribution is symmetric", "The mean equals the median"],
    correctAnswer: "Probabilities sum to 1 and each probability is between 0 and 1",
    explanation: "A valid probability distribution must have ΣP(x) = 1 and 0 ≤ P(x) ≤ 1 for all x.",
  },
  {
    id: "dist-11", type: "numerical", difficulty: 2, topic: "distributions",
    question: "A library records books checked out: P(0)=0.20, P(1)=0.45, P(2)=0.20, P(3)=0.10, P(4)=0.05. What is the average number of books? (Round to 2 decimal places)",
    correctAnswer: 1.35,
    explanation: "μ = ΣxP(x) = 0(0.20) + 1(0.45) + 2(0.20) + 3(0.10) + 4(0.05) = 1.35.",
  },
  {
    id: "dist-12", type: "mcq", difficulty: 2, topic: "distributions",
    question: "What are the three major characteristics of a geometric experiment?",
    options: [
      "Bernoulli trials until first success, no fixed number of trials, constant p",
      "Fixed number of trials, two outcomes, independent trials",
      "Events occur at a constant rate, independent intervals",
      "Sampling without replacement from two groups"
    ],
    correctAnswer: "Bernoulli trials until first success, no fixed number of trials, constant p",
    explanation: "Geometric: repeated Bernoulli trials until the first success, with constant p.",
  },
  {
    id: "dist-13", type: "numerical", difficulty: 3, topic: "distributions",
    question: "X ~ G(0.27). What is the mean? (Round to 2 decimal places)",
    correctAnswer: 3.70,
    explanation: "μ = 1/p = 1/0.27 ≈ 3.70.",
  },
  {
    id: "dist-14", type: "mcq", difficulty: 2, topic: "distributions",
    question: "What are the key characteristics of the Poisson distribution?",
    options: [
      "Models count of events in fixed interval, events are independent, constant average rate",
      "Two possible outcomes per trial",
      "Continuous uniform distribution",
      "Bell-shaped, symmetric about the mean"
    ],
    correctAnswer: "Models count of events in fixed interval, events are independent, constant average rate",
    explanation: "Poisson models the number of events occurring in a fixed interval when events are independent at a constant average rate.",
  },
  {
    id: "dist-15", type: "numerical", difficulty: 2, topic: "distributions",
    question: "X ~ P(4) (Poisson). What is the standard deviation? (Round to 2 decimal places)",
    correctAnswer: 2,
    explanation: "σ = √λ = √4 = 2.",
  },

  // ─── Sampling (additional) ───────────────────────────────────────
  {
    id: "clt-6", type: "mcq", difficulty: 2, topic: "sampling",
    question: "A health club surveys every 10th customer about weekly visits. What sampling design is this?",
    options: ["Systematic", "Stratified", "Cluster", "Simple random"],
    correctAnswer: "Systematic",
    explanation: "Selecting every kth individual is systematic sampling.",
  },
  {
    id: "clt-7", type: "mcq", difficulty: 2, topic: "sampling",
    question: "A department store measures satisfaction by selecting 4 random departments and interviewing all employees in those departments. What design is this?",
    options: ["Cluster", "Stratified", "Simple random", "Systematic"],
    correctAnswer: "Cluster",
    explanation: "Selecting entire groups (departments) and surveying everyone in them is cluster sampling.",
  },
  {
    id: "clt-8", type: "numerical", difficulty: 2, topic: "sampling",
    question: "σ = 16, n = 50. Using CLT, what is the standard error of the sample mean? (Round to 2 decimal places)",
    correctAnswer: 2.26,
    explanation: "SE = σ/√n = 16/√50 ≈ 2.26.",
  },

  // ─── Confidence Intervals (additional) ───────────────────────────
  {
    id: "ci-6", type: "mcq", difficulty: 1, topic: "confidence-intervals",
    question: "A 95% confidence interval for a mean is (42, 58). Which statement is correct?",
    options: [
      "95% of the population falls between 42 and 58",
      "We are 95% confident the true mean is between 42 and 58",
      "95% of samples will have means between 42 and 58",
      "The probability the mean is in this interval is 0.95"
    ],
    correctAnswer: "We are 95% confident the true mean is between 42 and 58",
    explanation: "A CI means we are 95% confident the true parameter lies within the interval, not that 95% of data falls there.",
  },
  {
    id: "ci-7", type: "numerical", difficulty: 2, topic: "confidence-intervals",
    question: "x̄ = 100, σ = 15, n = 36. What is the margin of error for a 95% CI? (Round to 2 decimal places)",
    correctAnswer: 4.9,
    explanation: "ME = z* × σ/√n = 1.96 × 15/√36 = 1.96 × 2.5 = 4.9.",
  },

  // ─── Hypothesis Testing (additional) ─────────────────────────────
  {
    id: "ht-6", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "You test that your Internet speed is more than 3 Mbps. State H₀ and Hₐ.",
    options: [
      "H₀: μ ≤ 3, Hₐ: μ > 3",
      "H₀: μ ≥ 3, Hₐ: μ < 3",
      "H₀: μ = 3, Hₐ: μ ≠ 3",
      "H₀: μ > 3, Hₐ: μ ≤ 3"
    ],
    correctAnswer: "H₀: μ ≤ 3, Hₐ: μ > 3",
    explanation: "The claim is speed > 3, which becomes Hₐ. H₀ is the complement.",
  },
  {
    id: "ht-7", type: "mcq", difficulty: 2, topic: "hypothesis-testing",
    question: "The mean car price is $32,000. A Type I error would be:",
    options: [
      "Concluding the mean price is not $32,000 when it actually is",
      "Concluding the mean price is $32,000 when it is not",
      "Failing to reject a true null hypothesis",
      "Rejecting a true alternative hypothesis"
    ],
    correctAnswer: "Concluding the mean price is not $32,000 when it actually is",
    explanation: "Type I error = rejecting H₀ when H₀ is true = false positive.",
  },
  {
    id: "ht-8", type: "mcq", difficulty: 2, topic: "hypothesis-testing",
    question: "A sleeping bag is tested to withstand -15°F. You think it cannot. A Type II error would be:",
    options: [
      "Concluding the bag can withstand -15°F when it cannot",
      "Concluding the bag cannot withstand -15°F when it can",
      "Rejecting H₀ when it is true",
      "Failing to reject H₀ when it is false"
    ],
    correctAnswer: "Concluding the bag can withstand -15°F when it cannot",
    explanation: "Type II error = failing to reject H₀ when H₀ is false = false negative.",
  },
  {
    id: "ht-9", type: "numerical", difficulty: 3, topic: "hypothesis-testing",
    question: "The power of a test is 0.981. What is the probability of a Type II error?",
    correctAnswer: 0.019,
    explanation: "P(Type II error) = β = 1 - power = 1 - 0.981 = 0.019.",
  },
  {
    id: "ht-10", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "Assume H₀: μ = 9 and Hₐ: μ < 9. What type of test is this?",
    options: ["Left-tailed", "Right-tailed", "Two-tailed", "Cannot determine"],
    correctAnswer: "Left-tailed",
    explanation: "Hₐ uses <, so the rejection region is in the left tail.",
  },
  {
    id: "ht-11", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "Assume H₀: μ ≤ 6 and Hₐ: μ > 6. What type of test is this?",
    options: ["Right-tailed", "Left-tailed", "Two-tailed", "Cannot determine"],
    correctAnswer: "Right-tailed",
    explanation: "Hₐ uses >, so the rejection region is in the right tail.",
  },
  {
    id: "ht-12", type: "mcq", difficulty: 1, topic: "hypothesis-testing",
    question: "Assume H₀: p = 0.25 and Hₐ: p ≠ 0.25. What type of test is this?",
    options: ["Two-tailed", "Left-tailed", "Right-tailed", "Cannot determine"],
    correctAnswer: "Two-tailed",
    explanation: "Hₐ uses ≠, so the rejection region is in both tails.",
  },

  // ─── One-Sample Tests (additional) ───────────────────────────────
  {
    id: "1s-7", type: "mcq", difficulty: 2, topic: "one-sample-tests",
    question: "Population mean is 13, sample mean is 12.8, s = 2, n = 20, population is normal. Which distribution do you use?",
    options: ["t-distribution with df=19", "z-distribution", "Normal distribution", "Chi-square"],
    correctAnswer: "t-distribution with df=19",
    explanation: "σ unknown, n < 30, population normal → use t-distribution with df = n-1 = 19.",
  },
  {
    id: "1s-8", type: "mcq", difficulty: 2, topic: "one-sample-tests",
    question: "Population mean is 25, σ = 5, sample mean is 24, n = 108. Which distribution do you use?",
    options: ["z-distribution (normal)", "t-distribution", "Binomial", "Chi-square"],
    correctAnswer: "z-distribution (normal)",
    explanation: "σ known, n > 30 → use z-distribution.",
  },

  // ─── Two-Sample Tests (additional) ───────────────────────────────
  {
    id: "2s-4", type: "mcq", difficulty: 2, topic: "two-sample-tests",
    question: "In a taste test, 42% prefer Brand A. In a sample of 100, 39% prefer Brand A. Which test should you use?",
    options: ["One-sample z-test for proportions", "Two-sample t-test", "Chi-square test", "ANOVA"],
    correctAnswer: "One-sample z-test for proportions",
    explanation: "Testing a single proportion against a claimed value uses a one-sample z-test.",
  },

  // ─── ANOVA (additional) ──────────────────────────────────────────
  {
    id: "anova-6", type: "mcq", difficulty: 2, topic: "anova",
    question: "In one-way ANOVA, what does the F-statistic compare?",
    options: ["Between-group variance to within-group variance", "Two sample variances", "Mean to standard deviation", "Observed to expected frequencies"],
    correctAnswer: "Between-group variance to within-group variance",
    explanation: "F = MSB/MSW compares variability between groups to variability within groups.",
  },

  // ─── Chi-Square (additional) ─────────────────────────────────────
  {
    id: "chi-5", type: "mcq", difficulty: 1, topic: "chi-square",
    question: "In a chi-square goodness-of-fit test, what does a large chi-square value indicate?",
    options: [
      "Observed frequencies differ substantially from expected frequencies",
      "Observed frequencies are close to expected frequencies",
      "The sample size is too small",
      "The data is normally distributed"
    ],
    correctAnswer: "Observed frequencies differ substantially from expected frequencies",
    explanation: "Large χ² means large discrepancies between observed and expected, suggesting the model doesn't fit.",
  },
  {
    id: "chi-6", type: "numerical", difficulty: 2, topic: "chi-square",
    question: "A die is rolled 120 times with results: 1 appears 25 times, 2 appears 15, 3 appears 20, 4 appears 22, 5 appears 18, 6 appears 20. What is the chi-square statistic? (Round to 2 decimal places)",
    correctAnswer: 4,
    explanation: "Expected = 20 for each. χ² = (25-20)²/20 + (15-20)²/20 + (20-20)²/20 + (22-20)²/20 + (18-20)²/20 + (20-20)²/20 = 25/20 + 25/20 + 0 + 4/20 + 4/20 + 0 = 4.",
  },

  // ─── Non-Parametric (additional) ─────────────────────────────────
  {
    id: "np-8", type: "mcq", difficulty: 2, topic: "non-parametric",
    question: "The Wilcoxon signed-rank test is used for:",
    options: [
      "Comparing medians of paired differences",
      "Comparing means of independent groups",
      "Testing normality",
      "Comparing variances"
    ],
    correctAnswer: "Comparing medians of paired differences",
    explanation: "Wilcoxon signed-rank tests whether the median of paired differences is zero.",
  },

  // ─── Correlation (additional) ────────────────────────────────────
  {
    id: "corr-7", type: "mcq", difficulty: 2, topic: "correlation",
    question: "If r = -0.85, what does this indicate?",
    options: [
      "Strong negative linear relationship",
      "Strong positive linear relationship",
      "Weak negative linear relationship",
      "No linear relationship"
    ],
    correctAnswer: "Strong negative linear relationship",
    explanation: "|r| > 0.7 indicates strong, and negative sign indicates inverse relationship.",
  },
  {
    id: "corr-8", type: "mcq", difficulty: 2, topic: "correlation",
    question: "Correlation does not imply causation because:",
    options: [
      "A lurking variable may cause both variables",
      "Correlation only measures linear relationships",
      "Sample sizes are usually too small",
      "The data is never normally distributed"
    ],
    correctAnswer: "A lurking variable may cause both variables",
    explanation: "A third (lurking) variable may influence both observed variables, creating a spurious correlation.",
  },

  // ─── Simple Regression (additional) ──────────────────────────────
  {
    id: "slr-5", type: "mcq", difficulty: 2, topic: "simple-regression",
    question: "In Ŷ = 5 + 2.5x, what is the predicted Y when x = 4?",
    options: ["15", "12.5", "10", "7.5"],
    correctAnswer: "15",
    explanation: "Ŷ = 5 + 2.5(4) = 5 + 10 = 15.",
  },
  {
    id: "slr-6", type: "mcq", difficulty: 2, topic: "simple-regression",
    question: "The slope of a regression line represents:",
    options: [
      "The predicted change in Y for a one-unit increase in X",
      "The correlation between X and Y",
      "The y-intercept of the line",
      "The R-squared value"
    ],
    correctAnswer: "The predicted change in Y for a one-unit increase in X",
    explanation: "The slope β₁ tells us how much Y is predicted to change when X increases by 1 unit.",
  },

  // ─── Multiple Regression (additional) ────────────────────────────
  {
    id: "mr-8", type: "mcq", difficulty: 2, topic: "multiple-regression",
    question: "A model has R² = 0.80 with 3 predictors and n = 50. What is adjusted R²? (Round to 4 decimal places)",
    options: ["0.7872", "0.8128", "0.7500", "0.8500"],
    correctAnswer: "0.7872",
    explanation: "R²_adj = 1 - (1-R²)(n-1)/(n-k-1) = 1 - 0.20 × 49/46 = 1 - 0.2130 = 0.7872.",
  },
  {
    id: "mr-9", type: "mcq", difficulty: 1, topic: "multiple-regression",
    question: "In Ŷ = 10 + 3X₁ - 2X₂, what happens to Y when X₁ increases by 1 unit (X₂ constant)?",
    options: ["Y increases by 3", "Y decreases by 2", "Y increases by 1", "Y stays the same"],
    correctAnswer: "Y increases by 3",
    explanation: "The coefficient of X₁ is 3, so Y increases by 3 units for each unit increase in X₁.",
  },

  // ─── Additional Case Studies ──────────────────────────────────────
  {
    id: "cs-5", type: "case-study", difficulty: 2, topic: "probability-basics",
    question: "Analyze this quality control scenario.",
    scenario: "A factory produces electronic components. Historical data shows that 5% of components are defective. A quality control inspector randomly selects 3 components from a batch of 200 for testing.",
    subQuestions: [
      {
        id: "cs-5a", question: "What is the probability that none of the 3 tested components are defective?", type: "numerical",
        correctAnswer: 0.857,
        explanation: "P(none defective) = (195/200)(194/199)(193/198) ≈ 0.857.",
      },
      {
        id: "cs-5b", question: "What probability model best describes the number of defectives in the sample?", type: "mcq",
        options: ["Binomial", "Hypergeometric", "Poisson", "Normal"],
        correctAnswer: "Hypergeometric",
        explanation: "Sampling without replacement from a finite population follows a hypergeometric distribution. Binomial assumes independence (with replacement).",
      },
      {
        id: "cs-5c", question: "What is the expected number of defective components in the sample of 3?", type: "numerical",
        correctAnswer: 0.15,
        explanation: "E(X) = n × (K/N) = 3 × (10/200) = 0.15.",
      },
    ],
    explanation: "This is a classic hypergeometric sampling problem. When sampling without replacement from a finite population, the binomial approximation is reasonable only when the sample is small relative to the population.",
  },
  {
    id: "cs-6", type: "case-study", difficulty: 2, topic: "confidence-intervals",
    question: "Analyze this survey scenario.",
    scenario: "A researcher surveys 150 university students to estimate the average number of hours spent studying per week. The sample mean is x̄ = 18.6 hours with a sample standard deviation of s = 4.8 hours. The researcher wants a 95% confidence interval for the population mean.",
    subQuestions: [
      {
        id: "cs-6a", question: "Which critical value should be used?", type: "mcq",
        options: ["z = 1.96", "t = 1.976 (df = 149)", "z = 1.645", "t = 2.626 (df = 149)"],
        correctAnswer: "t = 1.976 (df = 149)",
        explanation: "We use the t-distribution because σ is unknown (we use s instead). With df = 149, t₀.₀₂₅ ≈ 1.976.",
      },
      {
        id: "cs-6b", question: "What is the standard error of the mean? (Round to 2 decimal places)", type: "numerical",
        correctAnswer: 0.39,
        explanation: "SE = s/√n = 4.8/√150 ≈ 4.8/12.247 ≈ 0.39.",
      },
      {
        id: "cs-6c", question: "What is the margin of error? (Round to 2 decimal places)", type: "numerical",
        correctAnswer: 0.78,
        explanation: "ME = t × SE = 1.976 × 0.39 ≈ 0.78.",
      },
      {
        id: "cs-6d", question: "What is the 95% confidence interval?", type: "mcq",
        options: ["(17.82, 19.38)", "(18.21, 18.99)", "(17.43, 19.77)", "(17.82, 19.38)"],
        correctAnswer: "(17.82, 19.38)",
        explanation: "CI = x̄ ± ME = 18.6 ± 0.78 = (17.82, 19.38).",
      },
    ],
    explanation: "When σ is unknown, the t-distribution provides the correct critical value. For large samples (n > 30), t and z give similar results, but using t is more accurate.",
  },
  {
    id: "cs-7", type: "case-study", difficulty: 3, topic: "two-sample-tests",
    question: "Analyze this paired design scenario.",
    scenario: "A sports medicine researcher studies the effect of a new training program on running speed. 12 athletes run a 100m sprint before and after an 8-week training program. Results (in seconds):\n\nBefore: [12.1, 11.8, 12.5, 11.9, 12.3, 12.0, 12.4, 11.7, 12.2, 11.6, 12.1, 12.0]\nAfter: [11.8, 11.5, 12.1, 11.6, 11.9, 11.7, 12.0, 11.4, 11.8, 11.3, 11.7, 11.6]\n\nMean difference d̄ = 0.342 seconds, sd = 0.083 seconds.",
    subQuestions: [
      {
        id: "cs-7a", question: "Why is a paired t-test appropriate here?", type: "mcq",
        options: ["Each athlete serves as their own control", "The two groups are independent", "The sample size is small", "The data is normally distributed"],
        correctAnswer: "Each athlete serves as their own control",
        explanation: "Paired designs use the same subjects in both conditions, eliminating between-subject variability.",
      },
      {
        id: "cs-7b", question: "What is the t-statistic? (Round to 2 decimal places)", type: "numerical",
        correctAnswer: 14.31,
        explanation: "t = d̄ / (sd/√n) = 0.342 / (0.083/√12) = 0.342 / 0.02396 ≈ 14.31.",
      },
      {
        id: "cs-7c", question: "How many degrees of freedom?", type: "numerical",
        correctAnswer: 11,
        explanation: "df = n - 1 = 12 - 1 = 11.",
      },
    ],
    explanation: "Paired t-test is ideal for before/after designs with the same subjects. The large t-statistic indicates a very significant improvement.",
  },
  {
    id: "cs-8", type: "case-study", difficulty: 2, topic: "correlation",
    question: "Analyze this ecological data scenario.",
    scenario: "A biologist collects data on 15 forest plots, measuring average tree density (trees per hectare) and soil nitrogen content (mg/kg). She computes:\n\nΣx = 450, Σy = 375, Σx² = 15,000, Σy² = 10,500, Σxy = 12,500\n\nwhere x = tree density and y = soil nitrogen.",
    subQuestions: [
      {
        id: "cs-8a", question: "What is the Pearson correlation coefficient r? (Round to 3 decimal places)", type: "numerical",
        correctAnswer: 0.891,
        explanation: "Sxx = 15000 - 450²/15 = 1500, Syy = 10500 - 375²/15 = 1125, Sxy = 12500 - 450×375/15 = 1250. r = 1250/√(1500×1125) = 1250/1299 ≈ 0.891.",
      },
      {
        id: "cs-8b", question: "What proportion of variance in soil nitrogen is explained by tree density?", type: "numerical",
        correctAnswer: 0.794,
        explanation: "R² = r² = 0.891² ≈ 0.794. About 79.4% of the variance is explained.",
      },
      {
        id: "cs-8c", question: "What is a potential confounding variable in this study?", type: "mcq",
        options: ["Rainfall", "Tree age", "Measurement precision", "Both A and B"],
        correctAnswer: "Both A and B",
        explanation: "Rainfall and tree age could both influence tree density and soil nitrogen, creating a spurious correlation.",
      },
    ],
    explanation: "Correlation does not imply causation. Ecological studies are especially prone to confounding variables.",
  },
  {
    id: "cs-9", type: "case-study", difficulty: 3, topic: "simple-regression",
    question: "Analyze this calibration scenario.",
    scenario: "A chemist uses a new spectrophotometer and needs to calibrate it. She prepares 8 standard solutions with known concentrations (x, in mg/L) and measures absorbance (y):\n\n(2, 0.12), (4, 0.25), (6, 0.38), (8, 0.49), (10, 0.63), (12, 0.74), (14, 0.88), (16, 0.99)\n\nThe regression output gives: ŷ = 0.007 + 0.062x, R² = 0.9987.",
    subQuestions: [
      {
        id: "cs-9a", question: "What is the predicted absorbance for a concentration of 9 mg/L? (Round to 3 decimal places)", type: "numerical",
        correctAnswer: 0.565,
        explanation: "ŷ = 0.007 + 0.062(9) = 0.007 + 0.558 = 0.565.",
      },
      {
        id: "cs-9b", question: "What does R² = 0.9987 tell us about the calibration?", type: "mcq",
        options: [
          "99.87% of the variance in absorbance is explained by concentration",
          "The model is 99.87% accurate",
          "The correlation is 0.9987",
          "99.87% of predictions are correct"
        ],
        correctAnswer: "99.87% of the variance in absorbance is explained by concentration",
        explanation: "R² measures the proportion of variance in y explained by the regression on x.",
      },
      {
        id: "cs-9c", question: "The residual for the point (10, 0.63) is:", type: "numerical",
        correctAnswer: 0.003,
        explanation: "Residual = y - ŷ = 0.63 - (0.007 + 0.062 × 10) = 0.63 - 0.627 = 0.003.",
      },
    ],
    explanation: "Excellent calibration with R² very close to 1. The small residual shows the model fits well.",
  },

  // ─── Multi-Select Questions ──────────────────────────────────────────
  {
    id: "ms-1", type: "multi-select", difficulty: 2, topic: "probability-basics",
    question: "Which of the following are valid probability values? (Select all that apply)",
    options: ["0", "0.5", "1", "1.5", "-0.3", "0.75"],
    correctAnswer: "0, 0.5, 1, 0.75",
    explanation: "Probabilities must be between 0 and 1 inclusive. 1.5 and -0.3 are invalid.",
  },
  {
    id: "ms-2", type: "multi-select", difficulty: 2, topic: "distributions",
    question: "Which are properties of a normal distribution? (Select all that apply)",
    options: [
      "Symmetric about the mean",
      "Mean equals median equals mode",
      "Total area under the curve equals 1",
      "Defined by two parameters (μ and σ)",
      "Bell-shaped curve",
    ],
    correctAnswer: "Symmetric about the mean, Mean equals median equals mode, Total area under the curve equals 1, Defined by two parameters (μ and σ), Bell-shaped curve",
    explanation: "All listed properties are true of the normal distribution.",
  },
  {
    id: "ms-3", type: "multi-select", difficulty: 2, topic: "sampling",
    question: "Which factors affect the standard error of the mean? (Select all that apply)",
    options: [
      "Population standard deviation",
      "Sample size",
      "Population mean",
      "Sampling method",
    ],
    correctAnswer: "Population standard deviation, Sample size",
    explanation: "SE = σ/√n. It depends on σ and n, not on μ. Sampling method affects bias, not SE directly.",
  },
  {
    id: "ms-4", type: "multi-select", difficulty: 2, topic: "hypothesis-testing",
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
  },
  {
    id: "ms-5", type: "multi-select", difficulty: 2, topic: "correlation",
    question: "Which statements about correlation are correct? (Select all that apply)",
    options: [
      "r ranges from -1 to +1",
      "r = 0 means no linear relationship",
      "Correlation implies causation",
      "r measures linear association only",
      "Outliers can greatly affect r",
    ],
    correctAnswer: "r ranges from -1 to +1, r = 0 means no linear relationship, r measures linear association only, Outliers can greatly affect r",
    explanation: "Correlation does NOT imply causation. All other statements are correct.",
  },

  // ─── True-False Questions ────────────────────────────────────────────
  {
    id: "tf-1", type: "true-false", difficulty: 1, topic: "probability-basics",
    question: "The probability of any event is always between 0 and 1.",
    correctAnswer: "True",
    explanation: "By definition, 0 ≤ P(A) ≤ 1 for any event A.",
  },
  {
    id: "tf-2", type: "true-false", difficulty: 1, topic: "distributions",
    question: "The normal distribution is symmetric about the mean.",
    correctAnswer: "True",
    explanation: "The normal distribution is symmetric. Mean = median = mode.",
  },
  {
    id: "tf-3", type: "true-false", difficulty: 1, topic: "sampling",
    question: "The standard error decreases as sample size increases.",
    correctAnswer: "True",
    explanation: "SE = σ/√n. Larger n → smaller SE.",
  },
  {
    id: "tf-4", type: "true-false", difficulty: 1, topic: "confidence-intervals",
    question: "A 95% confidence interval means 95% of the data falls within the interval.",
    correctAnswer: "False",
    explanation: "95% CI means that if we repeated the sampling many times, 95% of constructed intervals would contain the true parameter.",
  },
  {
    id: "tf-5", type: "true-false", difficulty: 1, topic: "hypothesis-testing",
    question: "The null hypothesis usually states there is no effect or no difference.",
    correctAnswer: "True",
    explanation: "H₀ is the default assumption of no effect. We test against it.",
  },
  {
    id: "tf-6", type: "true-false", difficulty: 1, topic: "correlation",
    question: "Correlation implies causation.",
    correctAnswer: "False",
    explanation: "Correlation shows association, not causation. Confounding variables can create spurious correlation.",
  },

  // ─── Chart-Interpret Questions ───────────────────────────────────────
  {
    id: "cci-1", type: "chart-interpret", difficulty: 1, topic: "distributions",
    question: "What percentage of data in a normal distribution falls within ±1 standard deviation of the mean?",
    options: ["68%", "95%", "50%", "99.7%"],
    correctAnswer: "68%",
    explanation: "By the empirical rule, approximately 68% of data falls within ±1σ of the mean.",
    chartConfig: { type: "distribution", title: "Normal Distribution", distribution: "normal", parameters: { mu: 0, sigma: 1 }, shadedRegion: { from: -1, to: 1 } },
  },
  {
    id: "cci-2", type: "chart-interpret", difficulty: 2, topic: "hypothesis-testing",
    question: "A z-test statistic falls in the shaded rejection region. What is the conclusion at α = 0.05?",
    options: ["Reject H₀", "Fail to reject H₀", "Accept H₀", "Inconclusive"],
    correctAnswer: "Reject H₀",
    explanation: "The shaded region is the rejection region. When the test statistic falls there, we reject the null hypothesis.",
    chartConfig: { type: "distribution", title: "Rejection Region (two-tailed)", distribution: "normal", parameters: { mu: 0, sigma: 1 }, shadedRegion: { from: 1.96, to: 4.5 } },
  },
  {
    id: "cci-3", type: "chart-interpret", difficulty: 2, topic: "correlation",
    question: "What does a scatterplot with points tightly clustered around a positive-sloping line indicate?",
    options: ["Strong positive correlation", "Strong negative correlation", "No correlation", "Weak positive correlation"],
    correctAnswer: "Strong positive correlation",
    explanation: "Tight clustering around an upward-sloping line indicates a strong positive linear relationship (r close to +1).",
    chartConfig: { type: "distribution", title: "Scatterplot with trend", distribution: "normal", parameters: { mu: 50, sigma: 10 } },
  },
  {
    id: "cci-4", type: "chart-interpret", difficulty: 2, topic: "anova",
    question: "In an ANOVA F-distribution, what does a large F-value suggest?",
    options: [
      "Between-group variance is much larger than within-group variance",
      "Within-group variance is much larger than between-group variance",
      "The groups have equal means",
      "The data is normally distributed",
    ],
    correctAnswer: "Between-group variance is much larger than within-group variance",
    explanation: "F = MSB/MSW. Large F means between-group variance dominates, suggesting groups differ.",
    chartConfig: { type: "distribution", title: "F-Distribution (df₁=3, df₂=20)", distribution: "f", parameters: { df1: 3, df2: 20 } },
  },

  // ─── Formula-Match Questions ─────────────────────────────────────────
  {
    id: "fm-1", type: "formula-match", difficulty: 2, topic: "sampling",
    question: "Which formula gives the standard error of the mean?",
    formulaOptions: [
      { id: "fm1", label: "A", latex: "SE = σ/√n" },
      { id: "fm2", label: "B", latex: "SE = σ × √n" },
      { id: "fm3", label: "C", latex: "SE = σ/n" },
      { id: "fm4", label: "D", latex: "SE = √(σ × n)" },
    ],
    correctAnswer: "fm1",
    explanation: "SE = σ/√n. As n increases, SE decreases.",
  },
  {
    id: "fm-2", type: "formula-match", difficulty: 2, topic: "one-sample-tests",
    question: "Which formula gives the t-statistic for a one-sample test?",
    formulaOptions: [
      { id: "fm1", label: "A", latex: "t = (x̄ - μ₀) / (s/√n)" },
      { id: "fm2", label: "B", latex: "t = (x̄ - μ₀) × s/√n" },
      { id: "fm3", label: "C", latex: "t = (μ₀ - x̄) / (s × √n)" },
      { id: "fm4", label: "D", latex: "t = x̄ / (s/√n)" },
    ],
    correctAnswer: "fm1",
    explanation: "t = (x̄ - μ₀) / (s/√n). The numerator is the deviation from H₀, the denominator is the standard error.",
  },
  {
    id: "fm-3", type: "formula-match", difficulty: 2, topic: "chi-square",
    question: "Which formula gives the chi-square test statistic?",
    formulaOptions: [
      { id: "fm1", label: "A", latex: "χ² = Σ (O - E)² / E" },
      { id: "fm2", label: "B", latex: "χ² = Σ (O - E)²" },
      { id: "fm3", label: "C", latex: "χ² = Σ O × E" },
      { id: "fm4", label: "D", latex: "χ² = (O - E) / √E" },
    ],
    correctAnswer: "fm1",
    explanation: "χ² = Σ(O-E)²/E. Each cell's squared deviation is divided by the expected count, then summed.",
  },

  // ─── Equation Questions ──────────────────────────────────────────────
  {
    id: "eq-4", type: "equation", difficulty: 2, topic: "two-sample-tests",
    question: "A: x̄₁=75, s₁=8, n₁=25. B: x̄₂=68, s₂=10, n₂=30. Compute the t-statistic (Welch).",
    explanation: "Step 1: Compute SE. Step 2: Compute t = (x̄₁ - x̄₂)/SE.",
    steps: [
      { label: "SE = √(s₁²/n₁ + s₂²/n₂)", hint: "SE = √(8²/25 + 10²/30)", correctAnswer: 2.37 },
      { label: "t = (x̄₁ - x̄₂)/SE", hint: "t = (75 - 68) / 2.37", correctAnswer: 2.95 },
    ],
  },
  {
    id: "eq-5", type: "equation", difficulty: 2, topic: "anova",
    question: "SSB=180, SSW=320, k=4, N=40. Compute the F-statistic.",
    explanation: "Step 1: df. Step 2: MS = SS/df. Step 3: F = MSB/MSW.",
    steps: [
      { label: "dfB = k-1, dfW = N-k", hint: "dfB=3, dfW=36", correctAnswer: 3 },
      { label: "MSB = SSB/dfB", hint: "MSB = 180/3", correctAnswer: 60 },
      { label: "MSW = SSW/dfW", hint: "MSW = 320/36", correctAnswer: 8.89 },
      { label: "F = MSB/MSW", hint: "F = 60/8.89", correctAnswer: 6.75 },
    ],
  },
  {
    id: "eq-6", type: "equation", difficulty: 2, topic: "distributions",
    question: "X ~ N(50, 10²). Find the Z-score for X = 65.",
    explanation: "Z = (X - μ)/σ.",
    steps: [
      { label: "Difference X - μ", hint: "65 - 50", correctAnswer: 15 },
      { label: "Divide by σ", hint: "15 / 10", correctAnswer: 1.5 },
    ],
  },

  // ─── Work-Showing Questions ──────────────────────────────────────────
  {
    id: "ws-4", type: "work-showing", difficulty: 3, topic: "confidence-intervals",
    question: "x̄=95, s=12, n=16. Construct a 95% t-interval. Show your work: compute SE, find t*, calculate ME, and state the interval.",
    correctAnswer: "[88.59, 101.41]",
    explanation: "SE = 12/√16 = 3. t*(df=15) ≈ 2.131. ME = 2.131 × 3 = 6.39. CI = [88.61, 101.39].",
  },
  {
    id: "ws-5", type: "work-showing", difficulty: 3, topic: "two-sample-tests",
    question: "A: x̄₁=72, s₁=8, n₁=20. B: x̄₂=65, s₂=10, n₂=25. Perform Welch's t-test: compute SE, t, and interpret.",
    correctAnswer: 2.65,
    explanation: "SE = √(8²/20 + 10²/25) = √(3.2 + 4) = 2.68. t = (72-65)/2.68 = 2.61. Compare to critical t-value with Welch df.",
  },
  {
    id: "ws-3", type: "work-showing", difficulty: 3, topic: "correlation",
    question: "r = 0.75, n = 20. Test H₀: ρ = 0. Compute the t-statistic and state your conclusion at α = 0.05.",
    correctAnswer: 4.82,
    explanation: "t = r × √((n-2)/(1-r²)) = 0.75 × √(18/(1-0.5625)) = 0.75 × √41.14 = 4.82. With df=18, t-critical ≈ 2.101. Reject H₀.",
  },
]

// Merge with main question bank
questionBank.push(...additionalQuestions)
