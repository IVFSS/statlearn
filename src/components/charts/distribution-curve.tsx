"use client"

import { useMemo } from "react"
import { curveBasis } from "@visx/curve"
import { scaleLinear } from "@visx/scale"
import { LinePath, AreaClosed, Bar } from "@visx/shape"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { GridRows } from "@visx/grid"
import {
  normalPDF,
  tPDF,
  chiSquarePDF,
  fPDF,
  binomialPMF,
} from "@/lib/domain/stats/distributions"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { DistributionCurveConfig, ShadedRegion } from "@/types/chart"

interface Props {
  config: DistributionCurveConfig
  caption?: string
  width?: number
  height?: number
  bare?: boolean
}

const margin = { top: 20, right: 30, bottom: 40, left: 50 }

export function DistributionCurve({ config, caption, width: defaultWidth = 560, height = 260, bare = false }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = Math.max(width - margin.left - margin.right, 100)
  const innerHeight = Math.max(height - margin.top - margin.bottom, 60)

  const { xDomain, yDomain, points } = useMemo(() => {
    const { distribution, parameters } = config
    let xMin: number, xMax: number, fn: (x: number) => number

    switch (distribution) {
      case "normal": {
        const mu = (parameters.mu as number) ?? 0
        const sigma = (parameters.sigma as number) ?? 1
        xMin = mu - 4 * sigma
        xMax = mu + 4 * sigma
        fn = (x: number) => normalPDF(x, mu, sigma)
        break
      }
      case "t": {
        const df = (parameters.df as number) ?? 10
        xMin = -4
        xMax = 4
        fn = (x: number) => tPDF(x, df)
        break
      }
      case "chi-square": {
        const df = (parameters.df as number) ?? 5
        xMin = 0
        xMax = Math.max(df + 8 * Math.sqrt(2 * df), 10)
        fn = (x: number) => chiSquarePDF(x, df)
        break
      }
      case "f": {
        const df1 = (parameters.df1 as number) ?? 5
        const df2 = (parameters.df2 as number) ?? 10
        xMin = 0
        xMax = 5
        fn = (x: number) => fPDF(x, df1, df2)
        break
      }
      case "binomial": {
        const n = (parameters.n as number) ?? 10
        const p = (parameters.p as number) ?? 0.5
        xMin = -0.5
        xMax = n + 0.5
        fn = (x: number) => {
          const k = Math.round(x)
          return k >= 0 && k <= n ? binomialPMF(k, n, p) : 0
        }
        break
      }
      default:
        xMin = -4
        xMax = 4
        fn = () => 0
    }

    const step = (xMax - xMin) / 400
    const pts: { x: number; y: number }[] = []
    const yMin = 0
    let yMax = 0

    for (let x = xMin; x <= xMax; x += step) {
      const y = fn(x)
      const safeY = Number.isFinite(y) && y > 0 ? y : 0
      pts.push({ x, y: safeY })
      if (safeY > yMax) yMax = safeY
    }

    if (distribution === "binomial") {
      yMax = Math.max(yMax * 1.1, 0.04)
    }

    if (yMax <= 0 || !Number.isFinite(yMax)) yMax = 1

    return {
      xDomain: [xMin, xMax] as [number, number],
      yDomain: distribution === "binomial" ? [0, yMax] as [number, number] : [yMin, yMax * 1.1] as [number, number],
      points: pts,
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

  const shadedRegions = config.shadedRegions ?? []

  const chart = (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={`${config.distribution} distribution chart`} preserveAspectRatio="xMidYMid meet">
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

        {shadedRegions.map((region, i) => {
          const shadedX = getShadedDomain(region, xDomain)
          if (!shadedX) return null
          const shadedPoints = points.filter(
            (p) => p.x >= shadedX[0] && p.x <= shadedX[1]
          )
          if (shadedPoints.length < 2) return null
          return (
            <AreaClosed
              key={i}
              data={shadedPoints}
              x={(d) => xScale(d.x)}
              y={(d) => yScale(d.y)}
              yScale={yScale}
              fill={region.color ?? "var(--color-primary)"}
              fillOpacity={0.25}
              curve={curveBasis}
            />
          )
        })}

        {config.distribution === "binomial" ? (
          points
            .filter((p) => Math.abs(p.x - Math.round(p.x)) < 0.02)
            .map((p, i) => (
              <Bar
                key={i}
                x={xScale(p.x) - 4}
                y={yScale(p.y)}
                width={8}
                height={innerHeight - yScale(p.y)}
                fill={config.color ?? "var(--color-primary)"}
                fillOpacity={0.7}
              />
            ))
        ) : (
          <LinePath
            data={points}
            x={(d) => xScale(d.x)}
            y={(d) => yScale(d.y)}
            stroke={config.color ?? "var(--color-primary)"}
            strokeWidth={2}
            strokeOpacity={0.8}
            curve={curveBasis}
          />
        )}

        {config.showMean && config.distribution === "normal" && (
          <line
            x1={xScale((config.parameters.mu as number) ?? 0)}
            x2={xScale((config.parameters.mu as number) ?? 0)}
            y1={0}
            y2={innerHeight}
            stroke="var(--color-muted-foreground)"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        )}

        {shadedRegions.map((region, i) => {
          const shadedX = getShadedDomain(region, xDomain)
          if (!shadedX || !region.label) return null
          const midX = (shadedX[0] + shadedX[1]) / 2
          return (
            <text
              key={`label-${i}`}
              x={xScale(midX)}
              y={innerHeight - 6}
              fill="var(--color-muted-foreground)"
              fontSize={10}
              textAnchor="middle"
            >
              {region.label}
            </text>
          )
        })}
      </Group>
    </svg>
    </div>
  )

  if (bare) {
    return (
      <>
        {chart}
        {caption && <p className="mt-3 text-center text-xs text-muted-foreground">{caption}</p>}
      </>
    )
  }

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      {chart}
      <p className="mt-3 text-center text-xs text-muted-foreground">
        {caption ?? `${config.distribution} distribution`}
      </p>
    </div>
  )
}

function getShadedDomain(
  region: ShadedRegion,
  xDomain: [number, number]
): [number, number] | null {
  switch (region.type) {
    case "tail-left":
      return [xDomain[0], region.values[0]]
    case "tail-right":
      return [region.values[0], xDomain[1]]
    case "two-tail":
      return [region.values[0], region.values[1] ?? xDomain[1]]
    case "between":
      return [region.values[0], region.values[1] ?? xDomain[1]]
    default:
      return null
  }
}