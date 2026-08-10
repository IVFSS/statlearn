interface Hints {
  hint1: string
  hint2: string
  hint3: string
}

const HINT_DB: Record<string, Hints> = {
  "distributions": {
    hint1: "The normal distribution is symmetric and bell-shaped.",
    hint2: "Standardise with `z = (x - mu) / sigma` to use the standard normal table.",
    hint3: "The total area under any density curve equals 1.",
  },
  "sampling": {
    hint1: "The Central Limit Theorem applies when `n >= 30` (roughly).",
    hint2: "Standard error = `sigma / sqrt(n)`.",
    hint3: "A confidence interval = point estimate `+-` margin of error.",
  },
  "confidence-intervals": {
    hint1: "A 95% CI means 95% of such intervals would capture the true parameter.",
    hint2: "ME = `z* × sigma/sqrt(n)`. Higher confidence → wider interval.",
    hint3: "Larger sample size → narrower CI (more precision).",
  },
  "hypothesis-testing": {
    hint1: "The null hypothesis (H_0) is the claim being tested.",
    hint2: "A p-value < `alpha` means we reject H_0.",
    hint3: "Type I error = rejecting a true H_0; Type II = failing to reject a false H_0.",
  },
  "one-sample-tests": {
    hint1: "Use a t-test when `sigma` is unknown; use z-test when `sigma` is known.",
    hint2: "`t = (X_bar - mu_0) / (s/sqrt(n))`. Degrees of freedom = `n - 1`.",
    hint3: "Compare `|t|` to the critical value, or p-value to `alpha`.",
  },
  "two-sample-tests": {
    hint1: "Two-sample t-test compares two independent group means.",
    hint2: "Paired t-test analyses differences within matched pairs.",
    hint3: "SE = `sqrt(s_1^2/n_1 + s_2^2/n_2)` for independent samples.",
  },
  "anova": {
    hint1: "ANOVA tests whether three or more group means are equal.",
    hint2: "F = MSB / MSW. Large F → groups differ.",
    hint3: "If ANOVA rejects H_0, use post-hoc tests (e.g., Tukey's HSD).",
  },
  "chi-square": {
    hint1: "Chi-square test of independence checks if two categorical variables are associated.",
    hint2: "E = (row total × column total) / grand total.",
    hint3: "df = (r-1)(c-1). Large `chi^2` → reject independence.",
  },
  "non-parametric": {
    hint1: "Use non-parametric tests when normality assumptions are violated.",
    hint2: "Mann-Whitney U is the non-parametric alternative to the independent t-test.",
    hint3: "Wilcoxon signed-rank is the non-parametric alternative to the paired t-test.",
  },
  "simple-regression": {
    hint1: "The least-squares line minimises the sum of squared residuals.",
    hint2: "`hat(Y) = b_0 + b_1 x`, where `b_1 = Sxy / Sxx`.",
    hint3: "R^2 tells you the proportion of variance explained by the model.",
  },
}

export function generateHints(topic: string): Hints {
  if (HINT_DB[topic]) return HINT_DB[topic]

  return {
    hint1: "Try breaking the problem into smaller steps.",
    hint2: "Review the relevant formula and definitions.",
    hint3: "Work through a similar example from your notes.",
  }
}
