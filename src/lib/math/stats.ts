/**
 * Shared statistical math functions.
 * Consolidates duplicated implementations from:
 * - ci-simulator.tsx, distribution-explorer.tsx, hypothesis-test-viz-tool.tsx
 * - anova-simulator.tsx, chi-square-test-tool.tsx
 * - question-generator/math-helpers.ts, domain/stats/distributions.ts
 */

// ─── Log-Gamma (Stirling approximation) ──────────────────────────────────────

export function logGamma(x: number): number {
  const c = [
    76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.001208650973866179, -0.000005395239384953,
  ]
  let y = x
  let tmp = x + 5.5
  tmp -= (x + 0.5) * Math.log(tmp)
  let ser = 1.000000000190015
  for (let j = 0; j < 6; j++) ser += c[j] / ++y
  return -tmp + Math.log(2.5066282746310005 * ser / x)
}

// ─── Incomplete Beta ─────────────────────────────────────────────────────────

export function incompleteBeta(a: number, b: number, x: number): number {
  if (x === 0 || x === 1) return x
  const lbeta = logGamma(a) + logGamma(b) - logGamma(a + b)
  const prefix = Math.exp(Math.log(x) * a + Math.log(1 - x) * b - lbeta) / a
  let sum = 1,
    term = 1
  for (let i = 1; i <= 200; i++) {
    term *= (i - b) * x / (a + i)
    sum += term
    if (Math.abs(term) < 1e-10) break
  }
  return prefix * sum
}

// ─── Inverse Normal CDF (rational approximation) ─────────────────────────────

export function invNorm(p: number): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  if (p === 0.5) return 0
  const a1 = -39.6968302866538,
    a2 = 220.9460984245205,
    a3 = -275.9285104469687,
    a4 = 138.3577518672690,
    a5 = -30.66479806614716,
    a6 = 2.506628277459239
  const b1 = -54.47609879822406,
    b2 = 161.5858368580409,
    b3 = -155.6989798598866,
    b4 = 66.80131188771972,
    b5 = -13.28068155288572
  const c1 = -0.007784894002430293,
    c2 = -0.3223964580411365,
    c3 = -2.400758277161838,
    c4 = -2.549732539343734,
    c5 = 4.374664141464968,
    c6 = 2.938163982698783
  const d1 = 0.007784695709041462,
    d2 = 0.3224671290700398,
    d3 = 2.445134137142996,
    d4 = 3.754408661907416
  const pLow = 0.02425,
    pHigh = 1 - pLow
  let q: number, r: number
  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p))
    return (
      (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
      ((((d1 * q + d2) * q + d3) * q + d4) * q + 1)
    )
  }
  if (p <= pHigh) {
    q = p - 0.5
    r = q * q
    return (
      ((((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q) /
      (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1)
    )
  }
  q = Math.sqrt(-2 * Math.log(1 - p))
  return -(
    (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
    ((((d1 * q + d2) * q + d3) * q + d4) * q + 1)
  )
}

// ─── t-distribution CDF ──────────────────────────────────────────────────────

export function tCDF(t: number, df: number): number {
  if (df <= 0) return 0.5
  if (t === 0) return 0.5
  const x = df / (df + t * t)
  if (t > 0) return 1 - 0.5 * incompleteBeta(df / 2, 0.5, x)
  return 0.5 * incompleteBeta(df / 2, 0.5, x)
}

// ─── Inverse t-distribution ──────────────────────────────────────────────────

export function invT(p: number, df: number): number {
  if (df <= 0) return NaN
  if (p === 0.5) return 0
  if (df >= 300) return invNorm(p)
  let x = invNorm(p)
  for (let i = 0; i < 30; i++) {
    const cdf = tCDF(x, df)
    const err = cdf - p
    if (Math.abs(err) < 1e-8) break
    const h = Math.max(Math.abs(x) * 1e-6, 1e-10)
    const deriv = (tCDF(x + h, df) - tCDF(x - h, df)) / (2 * h)
    if (Math.abs(deriv) < 1e-15) break
    x -= err / deriv
  }
  return x
}

// ─── Chi-square CDF ──────────────────────────────────────────────────────────

export function chiSquareCDF(x: number, df: number): number {
  if (x <= 0 || df <= 0) return 0
  return regularisedGammaP(df / 2, x / 2)
}

// ─── Chi-square quantile (inverse CDF) ───────────────────────────────────────

export function chiSquareQuantile(p: number, df: number): number {
  let x = df
  for (let i = 0; i < 30; i++) {
    const cdf = chiSquareCDF(x, df)
    const err = cdf - p
    if (Math.abs(err) < 1e-8) break
    const cdfHi = chiSquareCDF(x + 0.01, df)
    const deriv = (cdfHi - cdf) / 0.01
    if (Math.abs(deriv) < 1e-15) break
    x -= err / deriv
    if (x <= 0) x = 0.1
  }
  return x
}

// ─── F-distribution CDF ──────────────────────────────────────────────────────

export function fCDF(f: number, df1: number, df2: number): number {
  if (f <= 0 || df1 <= 0 || df2 <= 0) return 0
  const x = (df1 * f) / (df1 * f + df2)
  return incompleteBeta(df1 / 2, df2 / 2, x)
}

// ─── F-distribution quantile (inverse CDF) ───────────────────────────────────

export function fQuantile(p: number, df1: number, df2: number): number {
  let x = df2 > 2 ? df2 / (df2 - 2) : 1
  for (let i = 0; i < 30; i++) {
    const cdf = fCDF(x, df1, df2)
    const err = cdf - p
    if (Math.abs(err) < 1e-8) break
    const h = Math.max(Math.abs(x) * 1e-6, 1e-10)
    const deriv = (fCDF(x + h, df1, df2) - fCDF(x - h, df1, df2)) / (2 * h)
    if (Math.abs(deriv) < 1e-15) break
    x -= err / deriv
    if (x <= 0) x = 0.1
  }
  return x
}

// ─── Regularised incomplete gamma P(a, x) ────────────────────────────────────

function regularisedGammaP(a: number, x: number): number {
  if (x === 0) return 0
  if (x < a + 1) {
    let sum = 1 / a,
      term = 1 / a
    for (let n = 1; n < 200; n++) {
      term *= x / (a + n)
      sum += term
      if (Math.abs(term) < 1e-10) break
    }
    return sum * Math.exp(-x + a * Math.log(x) - logGamma(a))
  }
  return 1 - regularisedGammaQ(a, x)
}

function regularisedGammaQ(a: number, x: number): number {
  let f = 1 + x - a,
    c = f,
    d = 1 / f,
    h = d
  for (let i = 1; i < 200; i++) {
    const an = -i * (i - a)
    const bn = f + 2 * i
    d = an * d + bn
    if (Math.abs(d) < 1e-30) d = 1e-30
    c = bn + an / c
    if (Math.abs(c) < 1e-30) c = 1e-30
    d = 1 / d
    h *= d * c
    if (Math.abs(d * c - 1) < 1e-10) break
  }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * h
}

// ─── Combinations ─────────────────────────────────────────────────────────────

export function combination(n: number, k: number): number {
  if (k > n) return 0
  if (k === 0 || k === n) return 1
  let result = 1
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1)
  }
  return Math.round(result)
}

// ─── Binomial PMF ─────────────────────────────────────────────────────────────

export function binomialPMF(n: number, k: number, p: number): number {
  return combination(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k)
}

// ─── Normal PDF ───────────────────────────────────────────────────────────────

export function normalPDF(x: number, mu: number, sigma: number): number {
  const coeff = 1 / (sigma * Math.sqrt(2 * Math.PI))
  const exponent = -0.5 * Math.pow((x - mu) / sigma, 2)
  return coeff * Math.exp(exponent)
}

// ─── Normal CDF (erf-based) ──────────────────────────────────────────────────

export function normalCDF(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741
  const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911
  const sign = z < 0 ? -1 : 1
  const absZ = Math.abs(z)
  const t = 1.0 / (1.0 + p * absZ)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absZ * absZ / 2)
  return 0.5 * (1.0 + sign * y)
}
