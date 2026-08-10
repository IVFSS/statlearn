"use client"

import { useMemo } from "react"
import { scaleLinear } from "@visx/scale"
import { Group } from "@visx/group"
import { AxisLeft, AxisBottom } from "@visx/axis"
import { GridRows } from "@visx/grid"
import { Bar } from "@visx/shape"
import { normalPDF } from "@/lib/domain/stats/distributions"
import { useContainerWidth } from "@/hooks/use-container-width"
import type { SamplingVizConfig } from "@/types/chart"

interface Props {
  config: SamplingVizConfig
  caption?: string
  width?: number
  height?: number
}

const margin = { top: 20, right: 30, bottom: 40, left: 50 }

function generatePopulation(type: SamplingVizConfig["populationType"], size: number): number[] {
  const data: number[] = []
  for (let i = 0; i < size; i++) {
    switch (type) {
      case "uniform":
        data.push(Math.random() * 100)
        break
      case "normal":
        {
          let u = 0, v = 0
          while (u === 0) u = Math.random()
          while (v === 0) v = Math.random()
          data.push(50 + 15 * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v))
        }
        break
      case "skewed":
        {
          const r1 = Math.random(), r2 = Math.random()
          data.push(-Math.log(r1) * 20 + 10)
        }
        break
      case "bimodal":
        {
          const u1 = Math.random(), v1 = Math.random()
          const u2 = Math.random(), v2 = Math.random()
          const g1 = 30 + 8 * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * v1)
          const g2 = 70 + 8 * Math.sqrt(-2 * Math.log(u2)) * Math.cos(2 * Math.PI * v2)
          data.push(Math.random() < 0.5 ? g1 : g2)
        }
        break
      default:
        data.push(Math.random() * 100)
    }
  }
  return data
}

function sampleMeans(population: number[], sampleSize: number, numSamples: number): number[] {
  const means: number[] = []
  for (let i = 0; i < numSamples; i++) {
    const sample: number[] = []
    for (let j = 0; j < sampleSize; j++) {
      sample.push(population[Math.floor(Math.random() * population.length)])
    }
    means.push(sample.reduce((a, b) => a + b, 0) / sample.length)
  }
  return means
}

export function SamplingViz({ config, caption, width: defaultWidth = 600, height = 320 }: Props) {
  const { ref, width: measuredWidth } = useContainerWidth()
  const width = measuredWidth > 0 ? measuredWidth : defaultWidth
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const { populationData, meanData, xDomain, yDomain, meanYDomain } = useMemo(() => {
    const pop = generatePopulation(config.populationType, 2000)
    const means = sampleMeans(pop, config.sampleSize, config.numSamples || 500)

    const popMin = Math.min(...pop)
    const popMax = Math.max(...pop)
    const pad = (popMax - popMin) * 0.1

    const meanMin = Math.min(...means)
    const meanMax = Math.max(...means)
    const meanPad = (meanMax - meanMin) * 0.15

    return {
      populationData: pop,
      meanData: means,
      xDomain: [popMin - pad, popMax + pad] as [number, number],
      yDomain: [0, 1] as [number, number],
      meanYDomain: [meanMin - meanPad, meanMax + meanPad] as [number, number],
    }
  }, [config])

  const xScale = useMemo(
    () => scaleLinear({ domain: xDomain, range: [0, innerWidth], nice: true }),
    [xDomain, innerWidth]
  )

  const popBins = useMemo(() => {
    const numBins = 30
    const min = xDomain[0]
    const max = xDomain[1]
    const binWidth = (max - min) / numBins
    const counts = new Array(numBins).fill(0)
    populationData.forEach((v) => {
      const idx = Math.min(Math.floor((v - min) / binWidth), numBins - 1)
      if (idx >= 0 && idx < numBins) counts[idx]++
    })
    const maxCount = Math.max(...counts)
    return counts.map((count, i) => ({
      x: min + i * binWidth,
      count,
      height: count / maxCount,
      width: binWidth,
    }))
  }, [populationData, xDomain])

  const meanBins = useMemo(() => {
    const numBins = 30
    const min = xDomain[0]
    const max = xDomain[1]
    const binWidth = (max - min) / numBins
    const counts = new Array(numBins).fill(0)
    meanData.forEach((v) => {
      const idx = Math.min(Math.floor((v - min) / binWidth), numBins - 1)
      if (idx >= 0 && idx < numBins) counts[idx]++
    })
    const maxCount = Math.max(...counts) || 1
    return counts.map((count, i) => ({
      x: min + i * binWidth,
      count,
      height: count / maxCount,
      width: binWidth,
    }))
  }, [meanData, xDomain])

  const popYScale = useMemo(
    () => scaleLinear({ domain: [0, 1], range: [innerHeight / 2 - 10, 0], nice: true }),
    [innerHeight]
  )

  const meanYScale = useMemo(
    () => scaleLinear({ domain: [0, 1], range: [innerHeight, innerHeight / 2 + 10], nice: true }),
    [innerHeight]
  )

  const cltCurve = useMemo(() => {
    if (meanData.length === 0) return []
    const mu = meanData.reduce((a, b) => a + b, 0) / meanData.length
    const sigma = Math.sqrt(meanData.reduce((s, x) => s + (x - mu) ** 2, 0) / meanData.length) || 1
    const min = xDomain[0]
    const max = xDomain[1]
    const step = (max - min) / 200
    const maxPdf = normalPDF(mu, mu, sigma)
    const pts: { x: number; y: number }[] = []
    for (let x = min; x <= max; x += step) {
      pts.push({ x, y: normalPDF(x, mu, sigma) / maxPdf })
    }
    return pts
  }, [meanData, xDomain])

  return (
    <div ref={ref} className="my-6 rounded-xl border bg-card p-4">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Sampling distribution visualization" preserveAspectRatio="xMidYMid meet">
        <Group left={margin.left} top={margin.top}>
          <GridRows
            scale={popYScale}
            width={innerWidth}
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
            numTicks={6}
          />
          <text
            x={-10}
            y={innerHeight / 4}
            fill="var(--color-muted-foreground)"
            fontSize={10}
            textAnchor="end"
            transform={`rotate(-90, -10, ${innerHeight / 4})`}
          >
            Population
          </text>
          <text
            x={-10}
            y={(3 * innerHeight) / 4}
            fill="var(--color-muted-foreground)"
            fontSize={10}
            textAnchor="end"
            transform={`rotate(-90, -10, ${(3 * innerHeight) / 4})`}
          >
            Sampling Dist
          </text>

          {popBins.map((bin, i) => (
            <Bar
              key={`pop-${i}`}
              x={xScale(bin.x)}
              y={popYScale(bin.height)}
              width={Math.max(xScale(bin.width) - xScale(0), 1)}
              height={popYScale(0) - popYScale(bin.height)}
              fill="var(--color-primary)"
              fillOpacity={0.4}
            />
          ))}

          {meanBins.map((bin, i) => (
            <Bar
              key={`mean-${i}`}
              x={xScale(bin.x)}
              y={meanYScale(bin.height)}
              width={Math.max(xScale(bin.width) - xScale(0), 1)}
              height={meanYScale(0) - meanYScale(bin.height)}
              fill="var(--color-chart-3)"
              fillOpacity={0.5}
            />
          ))}

          <line
            x1={0}
            x2={innerWidth}
            y1={innerHeight / 2}
            y2={innerHeight / 2}
            stroke="var(--color-border)"
            strokeWidth={1}
            strokeDasharray="4 4"
          />

          <text
            x={innerWidth / 2}
            y={-5}
            fill="var(--color-foreground)"
            fontSize={12}
            fontWeight={600}
            textAnchor="middle"
          >
            CLT Demo: n = {config.sampleSize}
          </text>
        </Group>
      </svg>
      </div>
      {caption && (
        <p className="mt-3 text-center text-xs text-muted-foreground">{caption}</p>
      )}
    </div>
  )
}
