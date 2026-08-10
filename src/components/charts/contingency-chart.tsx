"use client"

import { useMemo } from "react"
import { scaleLinear, scaleBand } from "@visx/scale"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { ContingencyChartConfig } from "@/types/chart"

interface Props {
  config: ContingencyChartConfig
  caption?: string
  width?: number
  height?: number
}

const margin = { top: 30, right: 30, bottom: 40, left: 80 }

export function ContingencyChart({ config, caption, width: defaultWidth = 600, height = 300 }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const { cellWidth, cellHeight } = useMemo(() => {
    const cols = config.colLabels.length
    const rows = config.rowLabels.length
    return {
      cellWidth: innerWidth / cols,
      cellHeight: innerHeight / rows,
    }
  }, [config, innerWidth, innerHeight])

  const { rowTotals, colTotals, grandTotal } = useMemo(() => {
    const rowTotals = config.observed.map((row) => row.reduce((a, b) => a + b, 0))
    const colTotals = config.observed[0].map((_, ci) =>
      config.observed.reduce((sum, row) => sum + row[ci], 0)
    )
    const grandTotal = rowTotals.reduce((a, b) => a + b, 0)
    return { rowTotals, colTotals, grandTotal }
  }, [config])

  const maxVal = useMemo(() => {
    let max = 0
    config.observed.forEach((row) => row.forEach((v) => { if (v > max) max = v }))
    if (config.showExpected) {
      config.observed.forEach((row, ri) =>
        row.forEach((_, ci) => {
          const expected = (rowTotals[ri] * colTotals[ci]) / grandTotal
          if (expected > max) max = expected
        })
      )
    }
    return max
  }, [config, rowTotals, colTotals, grandTotal])

  const colorScale = useMemo(
    () => scaleLinear({ domain: [0, maxVal], range: [0.1, 0.9] }),
    [maxVal]
  )

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Contingency table chart" preserveAspectRatio="xMidYMid meet">
        <Group left={margin.left} top={margin.top}>
          {config.rowLabels.map((rowLabel, ri) =>
            config.colLabels.map((colLabel, ci) => {
              const x = ci * cellWidth
              const y = ri * cellHeight
              const obs = config.observed[ri]?.[ci] ?? 0
              const expected = (rowTotals[ri] * colTotals[ci]) / grandTotal
              const intensity = colorScale(obs)
              const r = Math.round(30 + intensity * 80)
              const g = Math.round(100 + (1 - intensity) * 100)
              const b = Math.round(200 - intensity * 80)

              return (
                <g key={`${ri}-${ci}`}>
                  <rect
                    x={x + 2}
                    y={y + 2}
                    width={cellWidth - 4}
                    height={cellHeight - 4}
                    fill={`rgb(${r},${g},${b})`}
                    fillOpacity={0.7}
                    stroke="var(--color-card)"
                    strokeWidth={2}
                    rx={4}
                  />
                  <text
                    x={x + cellWidth / 2}
                    y={y + cellHeight / 2 - (config.showExpected ? 6 : 0)}
                    fill="var(--color-foreground)"
                    fontSize={14}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {obs}
                  </text>
                  {config.showExpected && (
                    <text
                      x={x + cellWidth / 2}
                      y={y + cellHeight / 2 + 12}
                      fill="var(--color-muted-foreground)"
                      fontSize={10}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      (exp: {expected.toFixed(1)})
                    </text>
                  )}
                </g>
              )
            })
          )}

          {config.rowLabels.map((label, ri) => (
            <text
              key={`row-${ri}`}
              x={-8}
              y={ri * cellHeight + cellHeight / 2}
              fill="var(--color-foreground)"
              fontSize={11}
              textAnchor="end"
              dominantBaseline="middle"
            >
              {label}
            </text>
          ))}

          {config.colLabels.map((label, ci) => (
            <text
              key={`col-${ci}`}
              x={ci * cellWidth + cellWidth / 2}
              y={-8}
              fill="var(--color-foreground)"
              fontSize={11}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {label}
            </text>
          ))}
        </Group>
      </svg>
      </div>
      {caption && (
        <p className="mt-3 text-center text-xs text-muted-foreground">{caption}</p>
      )}
    </div>
  )
}
