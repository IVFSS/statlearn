"use client"

import { useMemo } from "react"
import { scaleLinear } from "@visx/scale"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { GridRows, GridColumns } from "@visx/grid"
import { LinePath } from "@visx/shape"
import { curveLinear } from "@visx/curve"
import { Tooltip, useTooltip } from "@visx/tooltip"
import { localPoint } from "@visx/event"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { ScatterPlotConfig } from "@/types/chart"

interface Props {
  config: ScatterPlotConfig
  caption?: string
  width?: number
  height?: number
}

const margin = { top: 20, right: 30, bottom: 45, left: 55 }

export function ScatterPlot({ config, caption, width: defaultWidth = 600, height = 320 }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const { xDomain, yDomain, regressionLine } = useMemo(() => {
    const { data, showRegressionLine, regressionParams } = config
    if (data.length === 0) return { xDomain: [0, 1] as [number, number], yDomain: [0, 1] as [number, number], regressionLine: [] }

    const xs = data.map((d) => d.x)
    const ys = data.map((d) => d.y)
    const xMin = Math.min(...xs)
    const xMax = Math.max(...xs)
    const yMin = Math.min(...ys)
    const yMax = Math.max(...ys)
    const xPad = (xMax - xMin) * 0.1 || 0.5
    const yPad = (yMax - yMin) * 0.15 || 0.5

    let regLine: { x: number; y: number }[] = []
    if (showRegressionLine && data.length >= 2) {
      const n = data.length
      const sumX = xs.reduce((a, b) => a + b, 0)
      const sumY = ys.reduce((a, b) => a + b, 0)
      const sumXY = data.reduce((a, d) => a + d.x * d.y, 0)
      const sumX2 = xs.reduce((a, x) => a + x * x, 0)

      const m = regressionParams?.slope ?? (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
      const b = regressionParams?.intercept ?? (sumY - m * sumX) / n

      regLine = [
        { x: xMin - xPad, y: m * (xMin - xPad) + b },
        { x: xMax + xPad, y: m * (xMax + xPad) + b },
      ]
    }

    return {
      xDomain: [xMin - xPad, xMax + xPad] as [number, number],
      yDomain: [yMin - yPad, yMax + yPad] as [number, number],
      regressionLine: regLine,
    }
  }, [config])

  const xScale = useMemo(
    () => scaleLinear({ domain: xDomain, range: [0, innerWidth], nice: true }),
    [xDomain, innerWidth]
  )
  const yScale = useMemo(
    () => scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true }),
    [yDomain, innerHeight]
  )

  const {
    showTooltip,
    hideTooltip,
    tooltipData,
    tooltipLeft = 0,
    tooltipTop = 0,
  } = useTooltip<{ x: number; y: number }>()

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Scatter plot with regression line" preserveAspectRatio="xMidYMid meet">
          <Group left={margin.left} top={margin.top}>
          <GridRows
            scale={yScale}
            width={innerWidth}
            stroke="var(--color-border)"
            strokeOpacity={0.3}
          />
          <GridColumns
            scale={xScale}
            height={innerHeight}
            stroke="var(--color-border)"
            strokeOpacity={0.3}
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
            label={config.xLabel ?? "x"}
            labelOffset={10}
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
            label={config.yLabel ?? "y"}
            labelOffset={10}
            labelProps={{ fill: "var(--color-muted-foreground)", fontSize: 12, textAnchor: "end" }}
          />

          {config.data.map((d, i) => (
            <circle
              key={i}
              cx={xScale(d.x)}
              cy={yScale(d.y)}
              r={4}
              fill="var(--color-primary)"
              fillOpacity={0.7}
              stroke="var(--color-card)"
              strokeWidth={1}
              onMouseMove={(e) => {
                const pt = localPoint(e)
                if (!pt) return
                showTooltip({
                  tooltipData: d,
                  tooltipLeft: pt.x,
                  tooltipTop: pt.y,
                })
              }}
              onMouseLeave={hideTooltip}
            />
          ))}

          {regressionLine.length === 2 && (
            <LinePath
              data={regressionLine}
              x={(d) => xScale(d.x)}
              y={(d) => yScale(d.y)}
              stroke="var(--color-chart-3)"
              strokeWidth={2}
              strokeOpacity={0.8}
              curve={curveLinear}
            />
          )}
        </Group>
      </svg>
      </div>
      {tooltipData && (
        <Tooltip left={tooltipLeft} top={tooltipTop}>
          <div className="rounded-md bg-popover px-3 py-2 text-xs shadow-lg">
            ({tooltipData.x.toFixed(2)}, {tooltipData.y.toFixed(2)})
          </div>
        </Tooltip>
      )}
      {caption && (
        <p className="mt-3 text-center text-xs text-muted-foreground">{caption}</p>
      )}
    </div>
  )
}