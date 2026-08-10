"use client"

import { useState, useCallback } from "react"
import dynamic from "next/dynamic"
import type { DistributionCurveConfig } from "@/types/chart"
import { FormulaInline } from "./formula-inline"
import { invNorm, tCDF, incompleteBeta, logGamma, invT, chiSquareCDF, chiSquareQuantile, fCDF } from "@/lib/math/stats"

const DistributionCurve = dynamic(
  () => import("@/components/charts/distribution-curve").then((m) => m.DistributionCurve),
  { ssr: false }
)

function fQuantile(p: number, df1: number, df2: number): number {
  let x = df2 > 2 ? df2 / (df2 - 2) : 1
  for (let i = 0; i < 30; i++) {
    const cdf = fCDF(x, df1, df2)
    const err = cdf - p
    if (Math.abs(err) < 1e-8) break
    const cdfHi = fCDF(x + 0.01, df1, df2)
    const deriv = (cdfHi - cdf) / 0.01
    if (Math.abs(deriv) < 1e-15) break
    x -= err / deriv
    if (x <= 0) x = 0.1
  }
  return x
}

const distributions = [
  { id: "normal", label: "Normal", params: ["mu", "sigma"], defaults: { mu: 0, sigma: 1 }, range: [-4, 4] },
  { id: "t", label: "t-Distribution", params: ["df"], defaults: { df: 10 }, range: [-4, 4] },
  { id: "chi-square", label: "Chi-Square", params: ["df"], defaults: { df: 5 }, range: [0, 15] },
  { id: "f", label: "F-Distribution", params: ["df1", "df2"], defaults: { df1: 5, df2: 10 }, range: [0, 5] },
] as const

type DistDefaults = Record<string, number>

interface Props {
  defaultDistribution?: string
}

export function DistributionExplorerTool({ defaultDistribution }: Props) {
  const initialDist = defaultDistribution || "normal"
  const initialDefaults = distributions.find((d) => d.id === initialDist)?.defaults ?? { mu: 0, sigma: 1 }
  const [selectedDist, setSelectedDist] = useState(initialDist)
  const [params, setParams] = useState<Record<string, number>>({ ...initialDefaults } as Record<string, number>)
  const [showMean, setShowMean] = useState(true)
  const [showShaded, setShowShaded] = useState(false)

  const dist = distributions.find((d) => d.id === selectedDist)!
  const defaults = dist.defaults as DistDefaults

  const config: DistributionCurveConfig = {
    distribution: selectedDist as DistributionCurveConfig["distribution"],
    parameters: params,
    showMean,
    color: "var(--color-primary)",
    shadedRegions: showShaded
      ? (() => {
          if (selectedDist === "normal") {
            const mu = params.mu ?? 0, sigma = params.sigma ?? 1
            return [{ type: "two-tail" as const, values: [mu - 1.96 * sigma, mu + 1.96 * sigma] as [number, number], color: "var(--color-primary)", label: "95%" }]
          }
          if (selectedDist === "t") {
            const df = params.df ?? 10
            const tCrit = invT(0.975, df)
            return [{ type: "two-tail" as const, values: [-tCrit, tCrit] as [number, number], color: "var(--color-primary)", label: "95%" }]
          }
          if (selectedDist === "chi-square") {
            const df = params.df ?? 5
            return [{ type: "tail-right" as const, values: [chiSquareQuantile(0.95, df)] as [number], color: "var(--color-primary)", label: "Upper 5%" }]
          }
          if (selectedDist === "f") {
            const df1 = params.df1 ?? 5, df2 = params.df2 ?? 10
            return [{ type: "tail-right" as const, values: [fQuantile(0.95, df1, df2)] as [number], color: "var(--color-primary)", label: "Upper 5%" }]
          }
          return []
        })()
      : [],
  }

  const handleParamChange = useCallback((key: string, value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }))
  }, [])

  const handleDistChange = useCallback((distId: string) => {
    const newDist = distributions.find((d) => d.id === distId)!
    setSelectedDist(distId)
    setParams({ ...newDist.defaults })
  }, [])

  const FORMULAS: Record<string, { asciimath: string }> = {
    normal: { asciimath: "f(x) = (1)/(sigma sqrt(2 pi)) e^(-(x - mu)^2 / (2 sigma^2))" },
    t: { asciimath: "f(t) prop (1 + t^2 / df)^(-(df+1)/2)" },
    "chi-square": { asciimath: "f(x) prop x^(df/2 - 1) e^(-x/2)" },
    "f": { asciimath: "f(x) prop x^(d_1/2 - 1) / (1 + d_1 x / d_2)^((d_1+d_2)/2)" },
  }
  const currentFormula = FORMULAS[selectedDist]

  return (
    <div className="space-y-4">
      {/* Formula reference */}
      <div className="flex items-baseline gap-3 text-sm">
        <span className="text-xs font-medium text-muted-foreground">{dist.label}:</span>
        <FormulaInline asciimath={currentFormula.asciimath} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5">
        <div>
          <label className="text-sm font-medium">Distribution</label>
          <div className="mt-2 space-y-1">
            {distributions.map((d) => (
              <button
                key={d.id}
                onClick={() => handleDistChange(d.id)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  selectedDist === d.id ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Parameters</label>
          <div className="mt-2 space-y-3">
            {dist.params.map((key) => (
              <div key={key}>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{key}</span>
                  <span>{params[key] ?? defaults[key]}</span>
                </div>
                <input
                  type="range"
                  min={key === "sigma" ? 0.1 : key === "df" || key === "df1" || key === "df2" ? 1 : -10}
                  max={key === "sigma" ? 5 : key === "df" || key === "df2" ? 30 : key === "df1" ? 20 : 10}
                  step={key === "sigma" ? 0.1 : 1}
                  value={params[key] ?? defaults[key]}
                  onChange={(e) => handleParamChange(key, parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showMean} onChange={(e) => setShowMean(e.target.checked)} />
            Show mean
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showShaded} onChange={(e) => setShowShaded(e.target.checked)} />
            Show shaded region
          </label>
        </div>
      </div>
      <div className="lg:col-span-2 min-w-0">
        <DistributionCurve config={config} caption={`${dist.label} distribution with current parameters`} />
      </div>
    </div>
    </div>
  )
}
