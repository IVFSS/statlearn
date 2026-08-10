"use client"

import { useState, useMemo } from "react"
import dynamic from "next/dynamic"
import { FormulaInline } from "./formula-inline"
import { invNorm, tCDF, incompleteBeta, logGamma, invT } from "@/lib/math/stats"

const DistributionCurve = dynamic(
  () => import("@/components/charts/distribution-curve").then((m) => m.DistributionCurve),
  { ssr: false }
)

export function HypothesisTestVizTool() {
  const [mu0, setMu0] = useState(100)
  const [sigma, setSigma] = useState(15)
  const [n, setN] = useState(30)
  const [alpha, setAlpha] = useState(0.05)
  const [tails, setTails] = useState<"two" | "left" | "right">("two")
  const [testType, setTestType] = useState<"z" | "t">("z")

  const criticalValues = useMemo(() => {
    const df = n - 1
    if (tails === "two") {
      if (testType === "t") {
        const t = invT(1 - alpha / 2, df)
        return { lower: -t, upper: t }
      }
      const z = invNorm(1 - alpha / 2)
      return { lower: -z, upper: z }
    }
    if (tails === "left") {
      if (testType === "t") {
        return { lower: invT(alpha, df), upper: Infinity }
      }
      return { lower: invNorm(alpha), upper: Infinity }
    }
    if (testType === "t") {
      return { lower: -Infinity, upper: invT(1 - alpha, df) }
    }
    return { lower: -Infinity, upper: invNorm(1 - alpha) }
  }, [alpha, tails, testType, n])

  const pValueExample = useMemo(() => {
    const zExample = 2.33
    let pTwo = 2 * (1 - tCDF(Math.abs(zExample), n - 1))
    let pLeft = tCDF(zExample, n - 1)
    let pRight = 1 - tCDF(zExample, n - 1)
    if (testType === "z") {
      pTwo = 2 * (1 - tCDF(Math.abs(zExample), 9999))
      pLeft = tCDF(zExample, 9999)
      pRight = 1 - tCDF(zExample, 9999)
    }
    return { pTwo, pLeft, pRight }
  }, [testType, n])

  const config = useMemo(() => ({
    distribution: testType === "z" ? "normal" as const : "t" as const,
    parameters: (testType === "z" ? { mu: 0, sigma: 1 } : { df: n - 1 }) as Record<string, number>,
    showMean: true,
    color: "var(--color-primary)",
    shadedRegions: [
      ...(tails === "two" || tails === "left"
        ? [{ type: "tail-left" as const, values: [criticalValues.lower] as [number], color: "var(--color-destructive)", label: "α" }]
        : []),
      ...(tails === "two" || tails === "right"
        ? [{ type: "tail-right" as const, values: [criticalValues.upper] as [number], color: "var(--color-destructive)", label: "α" }]
        : []),
    ],
  }), [testType, n, tails, criticalValues])

  const df = n - 1

  const testFormula = testType === "z"
    ? { asciimath: "z = (bar(X) - mu_0) / (sigma / sqrt(n))", desc: `z = (x̄ − ${mu0}) / (${sigma} / √${n}) = (x̄ − ${mu0}) / ${(sigma / Math.sqrt(n)).toFixed(3)}` }
    : { asciimath: "t = (bar(X) - mu_0) / (s / sqrt(n))", desc: `t = (x̄ − ${mu0}) / (s / √${n}), df = ${df}` }

  return (
    <div className="space-y-4">
      {/* Formula reference */}
      <div className="flex items-baseline gap-3 text-sm">
        <FormulaInline asciimath={testFormula.asciimath} />
        <span className="text-xs text-muted-foreground">{testFormula.desc}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5">
        <div>
          <label className="text-sm font-medium">Test Type</label>
          <div className="mt-2 flex gap-2">
            {(["z", "t"] as const).map((t) => (
              <button key={t} onClick={() => setTestType(t)}
                className={`flex-1 rounded-lg px-3 py-1.5 text-sm transition-colors ${testType === t ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>
                {t === "z" ? "Z-Test" : "t-Test"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Tails</label>
          <div className="mt-2 flex gap-2">
            {(["two", "left", "right"] as const).map((t) => (
              <button key={t} onClick={() => setTails(t)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs transition-colors ${tails === t ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>
                {t === "two" ? "Two" : t === "left" ? "Left" : "Right"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-muted-foreground"><span>H₀: μ =</span><span>{mu0}</span></div>
          <input type="range" min={80} max={120} value={mu0} onChange={(e) => setMu0(parseInt(e.target.value))} className="w-full" />
        </div>
        <div>
          <div className="flex justify-between text-xs text-muted-foreground"><span>σ =</span><span>{sigma}</span></div>
          <input type="range" min={5} max={30} value={sigma} onChange={(e) => setSigma(parseInt(e.target.value))} className="w-full" />
        </div>
        <div>
          <div className="flex justify-between text-xs text-muted-foreground"><span>n =</span><span>{n}</span></div>
          <input type="range" min={5} max={100} value={n} onChange={(e) => setN(parseInt(e.target.value))} className="w-full" />
        </div>
        <div>
          <div className="flex justify-between text-xs text-muted-foreground"><span>α =</span><span>{alpha}</span></div>
          <input type="range" min={0.01} max={0.20} step={0.01} value={alpha} onChange={(e) => setAlpha(parseFloat(e.target.value))} className="w-full" />
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground space-y-2">
          <p className="font-medium text-foreground">
            {testType === "t" ? `t-Test (df = ${df})` : "Z-Test"}
          </p>
          <p>
            {tails === "two"
              ? `Reject H₀ if |${testType.toUpperCase()}| > ${criticalValues.upper.toFixed(3)}`
              : tails === "left"
              ? `Reject H₀ if ${testType.toUpperCase()} < ${criticalValues.lower.toFixed(3)}`
              : `Reject H₀ if ${testType.toUpperCase()} > ${criticalValues.upper.toFixed(3)}`
            }
          </p>
          <div className="border-t pt-2 mt-2">
            <p className="font-medium text-foreground">Type I & Type II Errors</p>
            <p className="mt-1">α = {alpha} (Type I: reject true H₀)</p>
            <p>β = ? (Type II: fail to reject false H₀ — depends on true μ)</p>
            <p className="mt-1 text-[10px]">Power = 1 - β (probability of detecting a real effect)</p>
          </div>
          <div className="border-t pt-2 mt-2">
            <p className="font-medium text-foreground">P-value interpretation</p>
            <p className="mt-1">p &lt; α → Reject H₀</p>
            <p>p ≥ α → Fail to reject H₀</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 min-w-0">
        <DistributionCurve config={config} caption={`${testType === "z" ? "Standard Normal" : `t(${df})`} with ${tails}-tailed rejection regions at α = ${alpha}`} />
      </div>
    </div>
    </div>
  )
}
