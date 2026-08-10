"use client"

import dynamic from "next/dynamic"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import type { DistributionCurveConfig, HistogramConfig, ScatterPlotConfig, BoxPlotConfig, SamplingVizConfig, AnovaVizConfig, ContingencyChartConfig } from "@/types/chart"

const DistributionCurve = dynamic(() => import("@/components/charts/distribution-curve").then(m => m.DistributionCurve), { ssr: false })
const Histogram = dynamic(() => import("@/components/charts/histogram").then(m => m.Histogram), { ssr: false })
const ScatterPlot = dynamic(() => import("@/components/charts/scatter-plot").then(m => m.ScatterPlot), { ssr: false })
const BoxPlot = dynamic(() => import("@/components/charts/box-plot").then(m => m.BoxPlot), { ssr: false })
const SamplingViz = dynamic(() => import("@/components/charts/sampling-viz").then(m => m.SamplingViz), { ssr: false })
const AnovaViz = dynamic(() => import("@/components/charts/anova-viz").then(m => m.AnovaViz), { ssr: false })
const ContingencyChart = dynamic(() => import("@/components/charts/contingency-chart").then(m => m.ContingencyChart), { ssr: false })

function ChartPlaceholder({ type }: { type: string }) {
  return (
    <div className="my-6 rounded-xl border bg-card/50 p-8 text-center">
      <div className="animate-pulse text-sm text-muted-foreground">Loading chart...</div>
    </div>
  )
}

interface Props {
  chartType: string
  config: Record<string, unknown>
  caption: string
}

export function LazyChart({ chartType, config, caption }: Props) {
  let chart: React.ReactNode
  switch (chartType) {
    case "distribution-curve":
      chart = <DistributionCurve config={config as unknown as DistributionCurveConfig} caption={caption} />
      break
    case "histogram":
      chart = <Histogram config={config as unknown as HistogramConfig} caption={caption} />
      break
    case "scatter-plot":
      chart = <ScatterPlot config={config as unknown as ScatterPlotConfig} caption={caption} />
      break
    case "box-plot":
      chart = <BoxPlot config={config as unknown as BoxPlotConfig} caption={caption} />
      break
    case "sampling-viz":
      chart = <SamplingViz config={config as unknown as SamplingVizConfig} caption={caption} />
      break
    case "anova-viz":
      chart = <AnovaViz config={config as unknown as AnovaVizConfig} caption={caption} />
      break
    case "contingency-chart":
      chart = <ContingencyChart config={config as unknown as ContingencyChartConfig} caption={caption} />
      break
    default:
      return (
        <div className="my-6 rounded-xl border bg-card/50 p-5 text-center text-sm text-muted-foreground">
          [Chart: {chartType}] — {caption}
        </div>
      )
  }
  return (
    <ErrorBoundary fallback={
      <div className="my-6 rounded-xl border bg-card/50 p-5 text-center text-sm text-muted-foreground">
        Failed to render chart: {caption}
      </div>
    }>
      {chart}
    </ErrorBoundary>
  )
}
