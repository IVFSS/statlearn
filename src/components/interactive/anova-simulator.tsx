"use client"

import { useState, useMemo, useRef } from "react"
import { fCDF, incompleteBeta, logGamma } from "@/lib/math/stats"
import { useContainerWidth } from "@/hooks/use-container-width"
import { FormulaInline } from "./formula-inline"

interface GroupData {
  name: string
  mean: number
  std: number
  n: number
}

interface Props {
  initialGroups?: GroupData[]
}

const COLORS = ["var(--color-primary)", "var(--color-success)", "var(--color-warning)", "var(--color-destructive)", "var(--color-chart-5)"]

function generateGroupData(groups: GroupData[], seed: number): number[][] {
  const rng = mulberry32(seed)
  return groups.map((g) =>
    Array.from({ length: g.n }, () => {
      let u1 = rng(), u2 = rng()
      while (u1 === 0) u1 = rng()
      return g.mean + g.std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    })
  )
}

function mulberry32(seed: number) {
  let a = seed | 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function computeANOVA(groupData: number[][]) {
  const allData = groupData.flat()
  const grandMean = allData.reduce((a, b) => a + b, 0) / allData.length
  const k = groupData.length
  const N = allData.length
  const sst = allData.reduce((a, x) => a + (x - grandMean) ** 2, 0)

  let ssb = 0
  let ssw = 0
  const groupMeans = groupData.map((g) => g.reduce((a, b) => a + b, 0) / g.length)

  for (let i = 0; i < groupData.length; i++) {
    ssb += groupData[i].length * (groupMeans[i] - grandMean) ** 2
    ssw += groupData[i].reduce((a, x) => a + (x - groupMeans[i]) ** 2, 0)
  }

  const dfBetween = k - 1
  const dfWithin = N - k
  const dfTotal = N - 1
  const msb = ssb / dfBetween
  const msw = ssw / dfWithin
  const fStat = msw > 0 ? msb / msw : 0

  return { sst, ssb, ssw, msb, msw, fStat, k, N, dfBetween, dfWithin, dfTotal, groupMeans }
}

function fCrit(alpha: number, d1: number, d2: number): number {
  let x = 1.0
  for (let i = 0; i < 30; i++) {
    const cdf = fCDF(x, d1, d2)
    const err = cdf - (1 - alpha)
    if (Math.abs(err) < 0.0001) break
    const cdfHi = fCDF(x + 0.01, d1, d2)
    const deriv = (cdfHi - cdf) / 0.01
    if (Math.abs(deriv) < 1e-15) break
    x -= err / deriv
    if (x <= 0) x = 0.01
  }
  return x
}

export function AnovaSimulator({ initialGroups }: Props) {
  const [groups, setGroups] = useState<GroupData[]>(
    initialGroups || [
      { name: "Group A", mean: 50, std: 10, n: 20 },
      { name: "Group B", mean: 55, std: 10, n: 20 },
      { name: "Group C", mean: 60, std: 10, n: 20 },
    ]
  )
  const [seed, setSeed] = useState(42)
  const seedRef = useRef(seed)
  const { ref: chartRef, width: chartWidth } = useContainerWidth()

  const groupData = useMemo(() => generateGroupData(groups, seed), [groups, seed])
  const anova = useMemo(() => computeANOVA(groupData), [groupData])
  const fCritical = useMemo(() => fCrit(0.05, anova.dfBetween, anova.dfWithin), [anova.dfBetween, anova.dfWithin])
  const pValue = useMemo(() => 1 - fCDF(anova.fStat, anova.dfBetween, anova.dfWithin), [anova.fStat, anova.dfBetween, anova.dfWithin])

  const SVG_W = Math.max(400, chartWidth || 600)
  const SVG_H = Math.max(280, Math.min(SVG_W * 0.6, 400))
  const margin = { top: 20, right: 30, bottom: 50, left: 60 }
  const innerWidth = SVG_W - margin.left - margin.right
  const innerHeight = SVG_H - margin.top - margin.bottom

  const allVals = groupData.flat()
  const yMin = Math.min(...allVals) - 5
  const yMax = Math.max(...allVals) + 5
  const yScale = (v: number) => innerHeight - ((v - yMin) / (yMax - yMin)) * innerHeight
  const xScale = (i: number) => margin.left + (i / (groups.length - 1 || 1)) * innerWidth

  const handleGroupChange = (idx: number, field: keyof GroupData, value: string | number) => {
    setGroups((prev) => prev.map((g, i) => (i === idx ? { ...g, [field]: value } : g)))
  }

  const addGroup = () => {
    if (groups.length >= 5) return
    const names = ["A", "B", "C", "D", "E"]
    setGroups([...groups, { name: `Group ${names[groups.length]}`, mean: 50, std: 10, n: 20 }])
  }

  const removeGroup = (idx: number) => {
    if (groups.length <= 2) return
    setGroups(groups.filter((_, i) => i !== idx))
  }

  const regenerate = () => { seedRef.current = Date.now(); setSeed(seedRef.current) }

  const isRejected = anova.fStat > fCritical

  return (
    <div className="space-y-4">
      {/* Formula reference */}
      <div className="flex items-baseline gap-3 text-sm">
        <FormulaInline asciimath="F = MSB / MSW" />
        <span className="text-xs text-muted-foreground">
          MSB = SSB/(k−1), MSW = SSW/(N−k). F measures between-group variance relative to within-group noise.
        </span>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="grid gap-6 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Groups</h3>
              <div className="flex gap-1">
                <button onClick={addGroup} disabled={groups.length >= 5}
                  className="text-xs px-2 py-0.5 border rounded hover:bg-muted disabled:opacity-30">+ Add</button>
                <button onClick={regenerate}
                  className="text-xs px-2 py-0.5 border rounded hover:bg-muted">↻ New Data</button>
              </div>
            </div>
            {groups.map((g, i) => (
              <div key={i} className="rounded-lg bg-muted/50 p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-xs font-medium flex-1">{g.name}</span>
                  <span className="text-[10px] text-muted-foreground">n={g.n}</span>
                  {groups.length > 2 && (
                    <button onClick={() => removeGroup(i)} className="text-[10px] text-destructive hover:underline">✕</button>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>μ</span><span>{g.mean}</span></div>
                  <input type="range" min={20} max={100} value={g.mean} onChange={(e) => handleGroupChange(i, "mean", parseInt(e.target.value))} className="w-full" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>σ</span><span>{g.std}</span></div>
                  <input type="range" min={1} max={30} value={g.std} onChange={(e) => handleGroupChange(i, "std", parseInt(e.target.value))} className="w-full" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>n</span><span>{g.n}</span></div>
                  <input type="range" min={5} max={50} value={g.n} onChange={(e) => handleGroupChange(i, "n", parseInt(e.target.value))} className="w-full" />
                </div>
              </div>
            ))}
          </div>

          <div ref={chartRef} className="lg:col-span-3 min-w-0">
            <svg width="100%" viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="block">
              <g>
                {groupData.map((data, gi) => (
                  <g key={gi}>
                    {data.map((v, di) => {
                      const rng = mulberry32(seed + gi * 1000 + di)
                      const jitter = (rng() - 0.5) * 20
                      return (
                        <circle key={di} cx={xScale(gi) + jitter} cy={yScale(v)} r={3} fill={COLORS[gi % COLORS.length]} fillOpacity={0.5} />
                      )
                    })}
                    <line x1={xScale(gi)} y1={yScale(groups[gi].mean - groups[gi].std / Math.sqrt(groups[gi].n))} x2={xScale(gi)} y2={yScale(groups[gi].mean + groups[gi].std / Math.sqrt(groups[gi].n))}
                      stroke={COLORS[gi % COLORS.length]} strokeWidth={3} strokeOpacity={0.6} />
                    <circle cx={xScale(gi)} cy={yScale(groups[gi].mean)} r={6} fill={COLORS[gi % COLORS.length]} stroke="white" strokeWidth={2} />
                    <text x={xScale(gi)} y={SVG_H - margin.top + 16} textAnchor="middle" fontSize={10} fill="var(--color-muted-foreground)">{groups[gi].name}</text>
                  </g>
                ))}
                <line x1={margin.left} y1={innerHeight + margin.top} x2={SVG_W - margin.right} y2={innerHeight + margin.top} stroke="var(--color-border)" />
                <line x1={margin.left} y1={margin.top} x2={margin.left} y2={innerHeight + margin.top} stroke="var(--color-border)" />
              </g>
            </svg>
          </div>
        </div>

      {/* ANOVA Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs border">
          <thead>
            <tr className="bg-muted/50 border-b">
              <th className="px-3 py-1.5 text-left font-medium">Source</th>
              <th className="px-3 py-1.5 text-right font-medium">SS</th>
              <th className="px-3 py-1.5 text-right font-medium">df</th>
              <th className="px-3 py-1.5 text-right font-medium">MS</th>
              <th className="px-3 py-1.5 text-right font-medium">F</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="px-3 py-1.5">Between Groups</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.ssb.toFixed(2)}</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.dfBetween}</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.msb.toFixed(2)}</td>
              <td className="px-3 py-1.5 text-right font-mono font-bold">{anova.fStat.toFixed(3)}</td>
            </tr>
            <tr className="border-b">
              <td className="px-3 py-1.5">Within Groups</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.ssw.toFixed(2)}</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.dfWithin}</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.msw.toFixed(2)}</td>
              <td className="px-3 py-1.5"></td>
            </tr>
            <tr>
              <td className="px-3 py-1.5 font-medium">Total</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.sst.toFixed(2)}</td>
              <td className="px-3 py-1.5 text-right font-mono">{anova.dfTotal}</td>
              <td className="px-3 py-1.5"></td>
              <td className="px-3 py-1.5"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4 text-xs">
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <p className="text-muted-foreground">F-statistic</p>
          <p className="font-mono text-sm font-bold">{anova.fStat.toFixed(3)}</p>
        </div>
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <p className="text-muted-foreground">F-critical (α=0.05)</p>
          <p className="font-mono text-sm font-bold">{fCritical.toFixed(3)}</p>
        </div>
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <p className="text-muted-foreground">p-value</p>
          <p className="font-mono text-sm font-bold">{pValue < 0.001 ? "< 0.001" : pValue.toFixed(4)}</p>
        </div>
        <div className={`rounded-lg p-3 text-center ${isRejected ? "bg-destructive/20" : "bg-success/20"}`}>
          <p className="text-muted-foreground">Decision</p>
          <p className="font-medium">{isRejected ? "Reject H₀" : "Fail to reject H₀"}</p>
        </div>
      </div>
    </div>
    </div>
  )
}
