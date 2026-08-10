"use client"

import { useMemo } from "react"
import { scaleLinear, scaleBand } from "@visx/scale"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { GridRows } from "@visx/grid"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { BoxPlotConfig } from "@/types/chart"

interface Props {
  config: BoxPlotConfig
  caption?: string
  width?: number
  height?: number
}

const margin = { top: 20, right: 30, bottom: 40, left: 60 }

function quartiles(data: number[]) {
  const sorted = [...data].sort((a, b) => a - b)
  const n = sorted.length
  const half = Math.floor(n / 2)
  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[half]
  const q1Idx = Math.floor(half / 2)
  const q1 = half % 2 === 0
    ? (sorted[q1Idx - 1] + sorted[q1Idx]) / 2
    : sorted[q1Idx]
  const q3Idx = n % 2 === 0 ? n / 2 + Math.floor(half / 2) : half + Math.floor(half / 2)
  const q3 = n % 2 === 0
    ? (sorted[q3Idx] + sorted[q3Idx - 1]) / 2
    : sorted[q3Idx]
  const iqr = q3 - q1
  const lowerFence = q1 - 1.5 * iqr
  const upperFence = q3 + 1.5 * iqr
  const whiskerMin = Math.min(...sorted.filter((v) => v >= lowerFence))
  const whiskerMax = Math.max(...sorted.filter((v) => v <= upperFence))
  return { min: whiskerMin, q1, median, q3, max: whiskerMax }
}

interface BoxData {
  label: string
  stats: ReturnType<typeof quartiles>
  color: string
}

export function BoxPlot({ config, caption, width: defaultWidth = 600, height = 300 }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const { yDomain, boxes } = useMemo(() => {
    const { datasets } = config
    const allValues = datasets.flatMap((d) => d.data)
    if (allValues.length === 0) {
      return { yDomain: [0, 1] as [number, number], boxes: [] as BoxData[] }
    }
    const yMin = Math.min(...allValues)
    const yMax = Math.max(...allValues)
    const pad = (yMax - yMin) * 0.1 || 1

    const bx: BoxData[] = datasets.map((ds) => ({
      label: ds.label,
      stats: quartiles(ds.data),
      color: ds.color ?? "var(--color-primary)",
    }))

    return {
      yDomain: [yMin - pad, yMax + pad] as [number, number],
      boxes: bx,
    }
  }, [config])

  const labels = boxes.map((b) => b.label)

  const yScale = useMemo(
    () => scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true }),
    [yDomain, innerHeight]
  )

  const bandScale = useMemo(() => {
    if (labels.length === 0) return undefined
    return scaleBand<string>({
      domain: labels,
      range: [0, innerWidth],
      padding: 0.40,
    })
  }, [labels, innerWidth])

  const bWidth = bandScale?.bandwidth() ?? 0

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Box plot comparison chart" preserveAspectRatio="xMidYMid meet">
        <Group left={margin.left} top={margin.top}>
          <GridRows
            scale={yScale}
            width={innerWidth}
            stroke="var(--color-border)"
            strokeOpacity={0.4}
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

          {boxes.map((box) => {
            if (!bandScale) return null
            const x = (bandScale(box.label) ?? 0) + bWidth / 2
            const s = box.stats
            const halfw = bWidth * 0.35

            return (
              <g key={box.label}>
                <line x1={x} x2={x} y1={yScale(s.min)} y2={yScale(s.q1)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <line x1={x} x2={x} y1={yScale(s.q3)} y2={yScale(s.max)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <line x1={x - bWidth * 0.25} x2={x + bWidth * 0.25} y1={yScale(s.min)} y2={yScale(s.min)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <line x1={x - bWidth * 0.25} x2={x + bWidth * 0.25} y1={yScale(s.max)} y2={yScale(s.max)} stroke="var(--color-muted-foreground)" strokeWidth={1} />
                <rect x={x - halfw} y={yScale(s.q3)} width={halfw * 2} height={yScale(s.q1) - yScale(s.q3)} fill={box.color} fillOpacity={0.3} stroke={box.color} strokeWidth={1.5} />
                <line x1={x - halfw} x2={x + halfw} y1={yScale(s.median)} y2={yScale(s.median)} stroke={box.color} strokeWidth={2} />
              </g>
            )
          })}
        </Group>
      </svg>
      </div>
      {caption && (
        <p className="mt-3 text-center text-xs text-muted-foreground">{caption}</p>
      )}
    </div>
  )
}