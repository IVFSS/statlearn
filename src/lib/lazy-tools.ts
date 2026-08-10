"use client"

import dynamic from "next/dynamic"

export const DistributionExplorerTool = dynamic(
  () => import("@/components/interactive/distribution-explorer").then((m) => m.DistributionExplorerTool),
  { ssr: false }
)

export const CLTDemoTool = dynamic(
  () => import("@/components/interactive/clt-demo-tool").then((m) => m.CLTDemoTool),
  { ssr: false }
)

export const HypothesisTestVizTool = dynamic(
  () => import("@/components/interactive/hypothesis-test-viz-tool").then((m) => m.HypothesisTestVizTool),
  { ssr: false }
)

export const AnovaSimulator = dynamic(
  () => import("@/components/interactive/anova-simulator").then((m) => m.AnovaSimulator),
  { ssr: false }
)

export const CISimulator = dynamic(
  () => import("@/components/interactive/ci-simulator").then((m) => m.CISimulator),
  { ssr: false }
)

export const RegressionPlaygroundTool = dynamic(
  () => import("@/components/interactive/regression-playground-tool").then((m) => m.RegressionPlaygroundTool),
  { ssr: false }
)

export const InteractiveScatterSandbox = dynamic(
  () => import("@/components/interactive/interactive-scatter-sandbox").then((m) => m.InteractiveScatterSandbox),
  { ssr: false }
)

export const FormulaSync = dynamic(
  () => import("@/components/interactive/formula-sync").then((m) => m.FormulaSync),
  { ssr: false }
)

export const ChiSquareTestTool = dynamic(
  () => import("@/components/interactive/chi-square-test-tool").then((m) => m.ChiSquareTestTool),
  { ssr: false }
)
