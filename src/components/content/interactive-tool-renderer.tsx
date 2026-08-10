"use client"

import {
  DistributionExplorerTool,
  CLTDemoTool,
  HypothesisTestVizTool,
  AnovaSimulator,
  CISimulator,
  RegressionPlaygroundTool,
} from "@/lib/lazy-tools"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { Wrench } from "lucide-react"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TOOL_COMPONENTS: Record<string, React.ComponentType<any>> = {
  "distribution-explorer": DistributionExplorerTool,
  "clt-demo": CLTDemoTool,
  "hypothesis-test-viz": HypothesisTestVizTool,
  "anova-simulator": AnovaSimulator,
  "ci-simulator": CISimulator,
  "regression-playground": RegressionPlaygroundTool,
}

interface Props {
  toolType: string
  caption?: string
  config?: Record<string, unknown>
}

export function InteractiveToolRenderer({ toolType, caption, config }: Props) {
  const ToolComponent = TOOL_COMPONENTS[toolType]
  if (ToolComponent) {
    return (
      <div className="my-8 rounded-xl border border-primary/20 bg-card overflow-hidden transition-shadow hover:shadow-lg hover:shadow-primary/5">
        <div className="flex items-center gap-2 px-5 py-3 border-b bg-primary/5">
          <Wrench className="size-4 text-primary" />
          <p className="text-sm font-medium text-primary">Try It Yourself</p>
          {caption && <span className="text-xs text-muted-foreground ml-auto">{caption}</span>}
        </div>
        <div className="p-5">
          <ErrorBoundary>
            <ToolComponent {...config} />
          </ErrorBoundary>
        </div>
      </div>
    )
  }
  return (
    <div className="my-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Wrench className="size-5 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-primary">Interactive Tool Available</p>
          <p className="text-xs text-muted-foreground mt-0.5">{caption}</p>
        </div>
      </div>
    </div>
  )
}
