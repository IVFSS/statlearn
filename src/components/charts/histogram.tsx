"use client"

import { useMemo } from "react"
import { scaleLinear } from "@visx/scale"
import { Bar } from "@visx/shape"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { GridRows } from "@visx/grid"
import { normalPDF } from "@/lib/domain/stats/distributions"
import { curveBasis } from "@visx/curve"
import { LinePath } from "@visx/shape"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { HistogramConfig } from "@/types/chart"

interface Props {
  config: HistogramConfig
  caption?: string
  width?: number
  height?: number
}

const margin = { top: 20, right: 30, bottom: 40, left: 50 }

export function Histogram({ config, caption, width: defaultWidth = 600, height = 280 }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const { bins, xDomain, yDomain, densityCurve } = useMemo(() => {
    const { data, bins: numBins = 10, binWidth, overlayDistribution } = config
    if (data.length === 0) return { bins: [], xDomain: [0, 1] as [number, number], yDomain: [0, 1] as [number, number], densityCurve: [] }

    const min = Math.min(...data)
    const max = Math.max(...data)
    const range = max - min || 1
    const width = binWidth ?? range / numBins
    const actualBins = binWidth ? Math.ceil(range / binWidth) : numBins

    const xMin = min - width * 0.5
    const xMax = max + width * 0.5

    const counts = new Array(actualBins).fill(0)
    data.forEach((v) => {
      const idx = Math.min(Math.floor((v - min) / width), actualBins - 1)
      counts[idx]++
    })

    const binEntries = counts.map((count, i) => ({
      x: min + i * width,
      count,
      width,
    }))

    const yMax = Math.max(...counts) * 1.15

    let densityPoints: { x: number; y: number }[] = []
    if (config.showDensity && data.length >= 2) {
      const mu = data.reduce((a, b) => a + b, 0) / data.length
      const sigma = Math.sqrt(data.reduce((s, v) => s + (v - mu) ** 2, 0) / (data.length - 1))
      const totalArea = data.length * width
      const step = (xMax - xMin) / 200
      for (let x = xMin; x <= xMax; x += step) {
        densityPoints.push({
          x,
          y: normalPDF(x, mu, sigma) * totalArea,
        })
      }
    }

    if (overlayDistribution) {
      const dist = overlayDistribution
      const mu = (dist.parameters.mu as number) ?? 0
      const sigma = (dist.parameters.sigma as number) ?? 1
      const totalArea = data.length * width
      const step = (xMax - xMin) / 200
      densityPoints = []
      for (let x = xMin; x <= xMax; x += step) {
        densityPoints.push({
          x,
          y: normalPDF(x, mu, sigma) * totalArea,
        })
      }
    }

    return {
      bins: binEntries,
      xDomain: [xMin, xMax] as [number, number],
      yDomain: [0, yMax] as [number, number],
      densityCurve: densityPoints,
    }
  }, [config])

  const xScale = useMemo(
    () => scaleLinear({ domain: xDomain, range: [0, innerWidth] }),
    [xDomain, innerWidth]
  )
  const yScale = useMemo(
    () => scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true }),
    [yDomain, innerHeight]
  )

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Histogram chart" preserveAspectRatio="xMidYMid meet">
        <Group left={margin.left} top={margin.top}>
          <GridRows
            scale={yScale}
            width={innerWidth}
            stroke="var(--color-border)"
            strokeOpacity={0.4}
          />
          <AxisBottom
            top={innerHeight}
            scale={xScale}
            stroke="var(--color-border)"
            tickStroke="var(--color-border)"
            tickLabelProps={() => ({
              fill: "var(--color-muted-foreground)",
              fontSize: 11,
              textAnchor: "middle",
            })}
            numTicks={6}
            label={config.xLabel ?? ""}
            labelProps={{ fill: "var(--color-muted-foreground)", fontSize: 12, textAnchor: "middle" }}
          />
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

          {bins.map((bin, i) => (
            <Bar
              key={i}
              x={xScale(bin.x)}
              y={yScale(bin.count)}
              width={Math.max(xScale(bin.width) - xScale(0), 1)}
              height={innerHeight - yScale(bin.count)}
              fill={config.color ?? "var(--color-primary)"}
              fillOpacity={0.6}
              stroke="var(--color-card)"
              strokeWidth={1}
            />
          ))}

          {densityCurve.length > 1 && (
            <LinePath
              data={densityCurve}
              x={(d) => xScale(d.x)}
              y={(d) => yScale(d.y)}
              stroke="var(--color-chart-3)"
              strokeWidth={2}
              strokeOpacity={0.8}
              curve={curveBasis}
            />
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