"use client"

import { useState, useMemo } from "react"
import { normalRandom } from "@/lib/random"
import { invNorm } from "@/lib/math/stats"
import { FormulaInline } from "./formula-inline"

export function CISimulator() {
  const [mu, setMu] = useState(100)
  const [sigma, setSigma] = useState(15)
  const [n, setN] = useState(30)
  const [confidence, setConfidence] = useState(95)
  const [numSims, setNumSims] = useState(50)
  const [key, setKey] = useState(0)

  const zStar = useMemo(() => {
    const alpha = 1 - confidence / 100
    const p = 1 - alpha / 2
    return invNorm(p)
  }, [confidence])

  const intervals = useMemo(() => {
    const result: { lower: number; upper: number; covers: boolean; xbar: number }[] = []
    for (let i = 0; i < numSims; i++) {
      const sample = Array.from({ length: n }, () => normalRandom(mu, sigma))
      const xbar = sample.reduce((a, b) => a + b, 0) / n
      const se = sigma / Math.sqrt(n)
      const lower = xbar - zStar * se
      const upper = xbar + zStar * se
      result.push({ lower, upper, covers: lower <= mu && upper >= mu, xbar })
    }
    return result
  }, [mu, sigma, n, zStar, numSims, key])

  const coverage = intervals.filter((ci) => ci.covers).length / intervals.length * 100
  const se = sigma / Math.sqrt(n)
  const marginOfError = zStar * se

  return (
    <div className="space-y-4">
      {/* Formula reference */}
      <div className="flex items-baseline gap-3 text-sm">
        <FormulaInline asciimath="bar(X) +- z^* * (sigma)/(sqrt(n))" />
        <span className="text-xs text-muted-foreground">
          z*={zStar.toFixed(3)} for {confidence}% CI, σ={sigma}, n={n}, SE={se.toFixed(2)}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {/* Controls */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs text-muted-foreground"><span>True μ</span><span className="font-mono">{mu}</span></div>
            <input type="range" min={80} max={120} value={mu} onChange={(e) => setMu(parseInt(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs text-muted-foreground"><span>σ</span><span className="font-mono">{sigma}</span></div>
            <input type="range" min={5} max={30} value={sigma} onChange={(e) => setSigma(parseInt(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs text-muted-foreground"><span>Sample size n</span><span className="font-mono">{n}</span></div>
            <input type="range" min={5} max={100} value={n} onChange={(e) => setN(parseInt(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs text-muted-foreground"><span>Confidence level</span><span className="font-mono">{confidence}%</span></div>
            <input type="range" min={80} max={99} value={confidence} onChange={(e) => setConfidence(parseInt(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between text-xs text-muted-foreground"><span>Number of CIs</span><span className="font-mono">{numSims}</span></div>
            <input type="range" min={10} max={200} step={10} value={numSims} onChange={(e) => setNumSims(parseInt(e.target.value))} className="w-full" />
          </div>
          <button onClick={() => setKey((k) => k + 1)}
            className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Regenerate
          </button>
          <div className="rounded-lg bg-muted/50 p-3 space-y-1.5">
            <div className="text-xs"><span className="text-muted-foreground">Coverage:</span> <span className="font-mono font-bold">{coverage.toFixed(1)}%</span></div>
            <div className="text-xs"><span className="text-muted-foreground">Expected:</span> <span className="font-mono">{confidence}%</span></div>
            <div className="text-xs"><span className="text-muted-foreground">Margin of error:</span> <span className="font-mono">±{marginOfError.toFixed(2)}</span></div>
            <p className="text-[10px] text-muted-foreground pt-1 border-t">Try many times — observed coverage approximates the confidence level.</p>
          </div>
        </div>

        {/* CI visualization */}
        <div className="min-w-0">
          <div className="rounded-xl border bg-card p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium">Generated Confidence Intervals</span>
              <span className="text-[10px] text-muted-foreground">{numSims} samples, n={n} each</span>
            </div>
            <div className="relative overflow-y-auto rounded-lg border" style={{ maxHeight: "400px" }}>
              {intervals.map((ci, i) => (
                <div key={i} className="relative h-5 border-b last:border-0">
                  <div
                    className={`absolute top-0 h-full ${ci.covers ? "bg-success/20" : "bg-destructive/20"}`}
                    style={{
                      left: `${Math.max(0, ((ci.lower - (mu - 3 * sigma / Math.sqrt(n))) / (6 * sigma / Math.sqrt(n))) * 100)}%`,
                      right: `${Math.max(0, 100 - ((ci.upper - (mu - 3 * sigma / Math.sqrt(n))) / (6 * sigma / Math.sqrt(n))) * 100)}%`,
                    }}
                  />
                  <div
                    className="absolute top-1/2 h-0.5 -translate-y-1/2"
                    style={{
                      left: `${((ci.xbar - (mu - 3 * sigma / Math.sqrt(n))) / (6 * sigma / Math.sqrt(n))) * 100}%`,
                      width: "2px",
                      background: "var(--color-primary)",
                    }}
                  />
                </div>
              ))}
              {/* True mu vertical line */}
              <div
                className="absolute top-0 h-full w-px z-10"
                style={{
                  left: `${((mu - (mu - 3 * sigma / Math.sqrt(n))) / (6 * sigma / Math.sqrt(n))) * 100}%`,
                  background: "var(--color-foreground)",
                  opacity: 0.8,
                }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1"><div className="h-2.5 w-2.5 rounded bg-success/30" /> Covers μ</div>
              <div className="flex items-center gap-1"><div className="h-2.5 w-2.5 rounded bg-destructive/30" /> Misses μ</div>
              <div className="flex items-center gap-1"><div className="h-0.5 w-2.5 bg-primary" /> Sample mean x̄</div>
              <div className="flex items-center gap-1"><div className="h-2.5 w-px bg-foreground" /> True μ = {mu}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}