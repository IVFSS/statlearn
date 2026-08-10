import { normalPDF as _normalPDF, normalCDF as _normalCDF, combination as _combination } from "@/lib/math/stats"

export const normalPDF = _normalPDF
export const normalCDF = _normalCDF

export function tPDF(x: number, df: number): number {
  const coeff = gamma((df + 1) / 2) / (Math.sqrt(df * Math.PI) * gamma(df / 2))
  return coeff * (1 + x ** 2 / df) ** (-(df + 1) / 2)
}

export function chiSquarePDF(x: number, df: number): number {
  if (x <= 0) return 0
  const coeff = 1 / (2 ** (df / 2) * gamma(df / 2))
  return coeff * x ** (df / 2 - 1) * Math.exp(-x / 2)
}

export function fPDF(x: number, df1: number, df2: number): number {
  if (x <= 0) return 0
  const coeff = (df1 / df2) ** (df1 / 2) * gamma((df1 + df2) / 2)
  const denom = gamma(df1 / 2) * gamma(df2 / 2)
  return (coeff / denom) * x ** (df1 / 2 - 1) * (1 + (df1 / df2) * x) ** (-(df1 + df2) / 2)
}

export function binomialPMF(k: number, n: number, p: number): number {
  if (k < 0 || k > n) return 0
  return _combination(n, k) * p ** k * (1 - p) ** (n - k)
}

export function geometricPMF(k: number, p: number): number {
  return p * (1 - p) ** (k - 1)
}

function gamma(z: number): number {
  if (z === 1) return 1
  if (z === 0.5) return Math.sqrt(Math.PI)
  if (z < 0.5) {
    return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z))
  }
  z -= 1
  const g = 7
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ]
  let x = c[0]
  for (let i = 1; i < g + 2; i++) x += c[i] / (z + i)
  const t = z + g + 0.5
  return Math.sqrt(2 * Math.PI) * t ** (z + 0.5) * Math.exp(-t) * x
}

export function zCriticalValue(alpha: number, tails: 1 | 2 = 2): number {
  const p = tails === 2 ? 1 - alpha / 2 : 1 - alpha
  return inverseNormalCDF(p)
}

function inverseNormalCDF(p: number): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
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
  const c1 = -7.784894002430293e-3,
    c2 = -0.3223964580411365,
    c3 = -2.400758277161838,
    c4 = -2.549732539343734,
    c5 = 4.374664141464968
  const d1 = 0.007784695709041462,
    d2 = 0.3224671290700398,
    d3 = 2.445134137142996,
    d4 = 3.754408661907416
  const pLow = 0.02425
  const pHigh = 1 - pLow
  let q: number
  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p))
    return (((((c1 * q + c2) * q + c3) * q + c4) * q + c5)
      / ((((d1 * q + d2) * q + d3) * q + d4) * q + 1))
  }
  if (p <= pHigh) {
    q = p - 0.5
    const r = q * q
    return ((((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q
      / (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1))
  }
  q = Math.sqrt(-2 * Math.log(1 - p))
  return -(((((c1 * q + c2) * q + c3) * q + c4) * q + c5)
    / ((((d1 * q + d2) * q + d3) * q + d4) * q + 1))
}
