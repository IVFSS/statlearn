"use client"

import { useState, useMemo, useCallback } from "react"
import { scaleLinear } from "@visx/scale"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { Grid } from "@visx/grid"
import { Circle } from "@visx/shape"

interface DataPoint {
  [key: string]: number
}

interface AxisOption {
  key: string
  label: string
  unit: string
}

interface Props {
  data: DataPoint[]
  xOptions: AxisOption[]
  yOptions: AxisOption[]
  width?: number
  height?: number
}

function extent(arr: number[]): [number, number] {
  let min = Infinity
  let max = -Infinity
  for (const v of arr) {
    if (v < min) min = v
    if (v > max) max = v
  }
  return [min, max]
}

export function InteractiveScatterSandbox({
  data,
  xOptions,
  yOptions,
  width = 600,
  height = 400,
}: Props) {
  const [xAxisKey, setXAxisKey] = useState(xOptions[0]?.key || "x")
  const [yAxisKey, setYAxisKey] = useState(yOptions[0]?.key || "y")
  const [showRegression, setShowRegression] = useState(false)
  const [animating, setAnimating] = useState(false)

  const margin = { top: 20, right: 30, bottom: 50, left: 60 }
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const xScale = useMemo(() => {
    const xVals = data.map((d) => d[xAxisKey] ?? 0)
    const [min, max] = extent(xVals)
    const padding = (max - min) * 0.1 || 1
    return scaleLinear({
      domain: [min - padding, max + padding],
      range: [0, innerWidth],
    })
  }, [data, xAxisKey, innerWidth])

  const yScale = useMemo(() => {
    const yVals = data.map((d) => d[yAxisKey] ?? 0)
    const [min, max] = extent(yVals)
    const padding = (max - min) * 0.1 || 1
    return scaleLinear({
      domain: [min - padding, max + padding],
      range: [innerHeight, 0],
    })
  }, [data, yAxisKey, innerHeight])

  const regression = useMemo(() => {
    if (data.length < 2 || !showRegression) return null
    const n = data.length
    const xVals = data.map((d) => d[xAxisKey] ?? 0)
    const yVals = data.map((d) => d[yAxisKey] ?? 0)

    const sumX = xVals.reduce((a, b) => a + b, 0)
    const sumY = yVals.reduce((a, b) => a + b, 0)
    const sumXY = xVals.reduce((a, x, i) => a + x * yVals[i], 0)
    const sumX2 = xVals.reduce((a, x) => a + x * x, 0)

    const denom = n * sumX2 - sumX * sumX
    if (Math.abs(denom) < 1e-10) return { slope: 0, intercept: sumY / n, r2: 0 }
    const slope = (n * sumXY - sumX * sumY) / denom
    const intercept = (sumY - slope * sumX) / n

    const yMean = sumY / n
    const ssTot = yVals.reduce((a, y) => a + (y - yMean) ** 2, 0)
    const ssRes = yVals.reduce((a, y, i) => a + (y - (slope * xVals[i] + intercept)) ** 2, 0)
    const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0

    return { slope, intercept, r2 }
  }, [data, xAxisKey, yAxisKey, showRegression])

  const handleToggleRegression = useCallback(() => {
    setAnimating(true)
    setTimeout(() => {
      setShowRegression((prev) => !prev)
      setAnimating(false)
    }, 150)
  }, [])

  const xLabel = xOptions.find((o) => o.key === xAxisKey)?.label || xAxisKey
  const yLabel = yOptions.find((o) => o.key === yAxisKey)?.label || yAxisKey

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground">X Axis</label>
          <div className="mt-1 flex gap-1">
            {xOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setXAxisKey(opt.key)}
                className={`rounded-md px-2 py-1 text-xs transition-all ${
                  xAxisKey === opt.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-muted/80"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Y Axis</label>
          <div className="mt-1 flex gap-1">
            {yOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setYAxisKey(opt.key)}
                className={`rounded-md px-2 py-1 text-xs transition-all ${
                  yAxisKey === opt.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-muted/80"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <button
            onClick={handleToggleRegression}
            disabled={animating}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              showRegression
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted hover:bg-muted/80"
            } ${animating ? "scale-95" : "scale-100"}`}
          >
            {showRegression ? "OLS Line: ON" : "OLS Line: OFF"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg width={width} height={height} className="overflow-visible block">
        <Group left={margin.left} top={margin.top}>
          <Grid
            xScale={xScale}
            yScale={yScale}
            width={innerWidth}
            height={innerHeight}
            strokeDasharray="3,3"
            stroke="var(--color-border)"
            strokeOpacity={0.4}
          />
          <AxisLeft
            scale={yScale}
            stroke="var(--color-foreground)"
            tickStroke="var(--color-foreground)"
            tickLabelProps={{ fill: "var(--color-foreground)", fontSize: 11 }}
          />
          <AxisBottom
            top={innerHeight}
            scale={xScale}
            stroke="var(--color-foreground)"
            tickStroke="var(--color-foreground)"
            tickLabelProps={{ fill: "var(--color-foreground)", fontSize: 11 }}
          />
          <text x={innerWidth / 2} y={innerHeight + 40} textAnchor="middle" fontSize={11} fill="var(--color-foreground)">{xLabel}</text>
          <text x={-innerHeight / 2} y={-45} textAnchor="middle" fontSize={11} fill="var(--color-foreground)" transform="rotate(-90)">{yLabel}</text>
          {showRegression && regression && (
            <line
              x1={xScale(xScale.domain()[0])}
              y1={yScale(regression.slope * xScale.domain()[0] + regression.intercept)}
              x2={xScale(xScale.domain()[1])}
              y2={yScale(regression.slope * xScale.domain()[1] + regression.intercept)}
              stroke="var(--color-destructive)"
              strokeWidth={2.5}
              strokeDasharray={animating ? "5,5" : "none"}
              style={{
                transition: "all 0.3s ease-in-out",
                opacity: animating ? 0.5 : 1,
              }}
            />
          )}
          {data.map((d, i) => {
            const xVal = d[xAxisKey] ?? 0
            const yVal = d[yAxisKey] ?? 0
            return (
              <Circle
                key={i}
                cx={xScale(xVal)}
                cy={yScale(yVal)}
                r={5}
                fill="var(--color-primary)"
                fillOpacity={0.7}
                stroke="var(--color-primary)"
                strokeWidth={1.5}
                style={{
                  transition: "cx 0.4s ease-in-out, cy 0.4s ease-in-out",
                }}
              />
            )
          })}
        </Group>
      </svg>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {xLabel} vs {yLabel}
        </span>
        {regression && (
          <span className="font-mono">
            r² = {regression.r2.toFixed(4)} | ŷ = {regression.intercept.toFixed(2)} + {regression.slope.toFixed(2)}x
          </span>
        )}
      </div>
      {showRegression && regression && (
        <p className="mt-2 text-[10px] text-muted-foreground italic">Correlation ≠ causation. A high R² shows association, not a causal relationship.</p>
      )}
    </div>
  )
}