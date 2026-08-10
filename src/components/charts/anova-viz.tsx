"use client"

import { useMemo } from "react"
import { scaleLinear, scaleBand } from "@visx/scale"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { GridRows } from "@visx/grid"
import { Bar } from "@visx/shape"
import { fPDF } from "@/lib/domain/stats/distributions"
import { curveBasis } from "@visx/curve"
import { LinePath } from "@visx/shape"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { AnovaVizConfig } from "@/types/chart"

interface Props {
  config: AnovaVizConfig
  caption?: string
  width?: number
  height?: number
}

const margin = { top: 20, right: 30, bottom: 40, left: 50 }

export function AnovaViz({ config, caption, width: defaultWidth = 600, height = 320 }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const { groupStats, yDomain } = useMemo(() => {
    const stats = config.groups.map((g) => {
      const sorted = [...g.data].sort((a, b) => a - b)
      const n = sorted.length
      const mean = sorted.reduce((a, b) => a + b, 0) / n
      const variance = sorted.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1)
      const half = Math.floor(n / 2)
      const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[half]
      const q1Idx = Math.floor(half / 2)
      const q1 = half % 2 === 0 ? (sorted[q1Idx - 1] + sorted[q1Idx]) / 2 : sorted[q1Idx]
      const q3Idx = n % 2 === 0 ? n / 2 + Math.floor(half / 2) : half + Math.floor(half / 2)
      const q3 = n % 2 === 0 ? (sorted[q3Idx] + sorted[q3Idx - 1]) / 2 : sorted[q3Idx]
      return {
        label: g.label,
        data: g.data,
        color: g.color ?? "var(--color-primary)",
        mean,
        median,
        q1,
        q3,
        min: sorted[0],
        max: sorted[n - 1],
      }
    })

    const allValues = stats.flatMap((s) => s.data)
    const yMin = Math.min(...allValues)
    const yMax = Math.max(...allValues)
    const pad = (yMax - yMin) * 0.15 || 1

    return {
      groupStats: stats,
      yDomain: [yMin - pad, yMax + pad] as [number, number],
    }
  }, [config])

  const bandScale = useMemo(() => {
    if (groupStats.length === 0) return undefined
    return scaleBand<string>({
      domain: groupStats.map((s) => s.label),
      range: [0, innerWidth],
      padding: 0.3,
    })
  }, [groupStats, innerWidth])

  const yScale = useMemo(
    () => scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true }),
    [yDomain, innerHeight]
  )

  const grandMean = useMemo(() => {
    const all = groupStats.flatMap((s) => s.data)
    return all.reduce((a, b) => a + b, 0) / all.length
  }, [groupStats])

  const jitterValues = useMemo(() => {
    const seed = 42
    const jitterMap: Record<string, number[]> = {}
    for (const stat of groupStats) {
      jitterMap[stat.label] = stat.data.map((_, i) => {
        const x = Math.sin(seed + i * 127.1) * 43758.5453
        return (x - Math.floor(x)) - 0.5
      })
    }
    return jitterMap
  }, [groupStats])

  const fDistCurve = useMemo(() => {
    if (!config.showFDistribution) return []
    const df1 = config.groups.length - 1 || 1
    const df2 = config.groups.reduce((sum, g) => sum + g.data.length, 0) - config.groups.length || 1
    const xMax = 5
    const step = xMax / 200
    const pts: { x: number; y: number }[] = []
    let maxY = 0
    for (let x = 0; x <= xMax; x += step) {
      const y = fPDF(x, df1, df2)
      pts.push({ x, y })
      if (y > maxY) maxY = y
    }
    const fScale = scaleLinear({ domain: [0, maxY * 1.1], range: [innerHeight * 0.3, 0] })
    return pts.map((p) => ({ x: p.x, y: fScale(p.y) }))
  }, [config, innerHeight])

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="ANOVA comparison chart" preserveAspectRatio="xMidYMid meet">
        <Group left={margin.left} top={margin.top}>
          <GridRows
            scale={yScale}
            width={innerWidth}
            stroke="var(--color-border)"
            strokeOpacity={0.3}
          />
          {bandScale && (
            <AxisBottom
              top={innerHeight}
              scale={bandScale}
              stroke="var(--color-border)"
              tickStroke="var(--color-border)"
              tickLabelProps={() => ({
                fill: "var(--color-muted-foreground)",
                fontSize: 11,
                textAnchor: "middle",
              })}
            />
          )}
          <AxisLeft
            scale={yScale}
            stroke="var(--color-border)"
            tickStroke="var(--color-border)"
            tickLabelProps={() => ({
              fill: "var(--color-muted-foreground)",
              fontSize: 11,
              textAnchor: "end",
              dx: -4,
            })}
            numTicks={5}
          />

          {groupStats.map((stat) => {
            if (!bandScale) return null
            const x = (bandScale(stat.label) ?? 0) + bandScale.bandwidth() / 2
            const hw = bandScale.bandwidth() * 0.35

            return (
              <g key={stat.label}>
                <line x1={x} x2={x} y1={yScale(stat.min)} y2={yScale(stat.q1)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <line x1={x} x2={x} y1={yScale(stat.q3)} y2={yScale(stat.max)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <line x1={x - bandScale.bandwidth() * 0.25} x2={x + bandScale.bandwidth() * 0.25} y1={yScale(stat.min)} y2={yScale(stat.min)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <line x1={x - bandScale.bandwidth() * 0.25} x2={x + bandScale.bandwidth() * 0.25} y1={yScale(stat.max)} y2={yScale(stat.max)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <rect x={x - hw} y={yScale(stat.q3)} width={hw * 2} height={yScale(stat.q1) - yScale(stat.q3)} fill={stat.color} fillOpacity={0.3} stroke={stat.color} strokeWidth={1.5} />
                <line x1={x - hw} x2={x + hw} y1={yScale(stat.median)} y2={yScale(stat.median)} stroke={stat.color} strokeWidth={2} />
                <line x1={x - hw} x2={x + hw} y1={yScale(stat.mean)} y2={yScale(stat.mean)} stroke={stat.color} strokeWidth={1.5} strokeDasharray="4 4" />
                {stat.data.map((v, i) => (
                  <circle key={i} cx={x + (jitterValues[stat.label]?.[i] ?? 0) * hw} cy={yScale(v)} r={2.5} fill={stat.color} fillOpacity={0.5} />
                ))}
              </g>
            )
          })}

          <line x1={0} x2={innerWidth} y1={yScale(grandMean)} y2={yScale(grandMean)} stroke="var(--color-muted-foreground)" strokeWidth={1} strokeDasharray="6 3" strokeOpacity={0.6} />
          <text x={innerWidth + 5} y={yScale(grandMean) + 4} fill="var(--color-muted-foreground)" fontSize={9}>grand</text>

          {config.showFDistribution && fDistCurve.length > 1 && (
            <g transform={`translate(0, ${innerHeight - innerHeight * 0.35})`}>
              <LinePath
                data={fDistCurve}
                x={(d) => scaleLinear({ domain: [0, 5], range: [0, innerWidth] })(d.x)}
                y={(d) => d.y}
                stroke="var(--color-chart-4)"
                strokeWidth={2}
                strokeOpacity={0.7}
                curve={curveBasis}
              />
              {config.fStat != null && (
                <circle
                  cx={scaleLinear({ domain: [0, 5], range: [0, innerWidth] })(config.fStat)}
                  cy={0}
                  r={5}
                  fill="var(--color-destructive)"
                  stroke="white"
                  strokeWidth={2}
                />
              )}
              {config.criticalF != null && (
                <line
                  x1={scaleLinear({ domain: [0, 5], range: [0, innerWidth] })(config.criticalF)}
                  x2={scaleLinear({ domain: [0, 5], range: [0, innerWidth] })(config.criticalF)}
                  y1={0}
                  y2={innerHeight * 0.35}
                  stroke="var(--color-destructive)"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              )}
            </g>
          )}
        </Group>
      </svg>
      </div>
      {caption && (
        <p className="mt-3 text-center text-xs text-muted-foreground">{caption}</p>
      )}
    </div>
  )
}
