"use client"

import { useState } from "react"
import { BarChart3, FlaskConical, TrendingUp, CircleDot, Sigma } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { DistributionsTab, HypothesisTab, EstimationTab, ModelingTab, ChiSquareTab } from "./lab-tabs"

interface Tab {
  id: string
  label: string
  icon: LucideIcon
  description: string
}

const tabs: Tab[] = [
  { id: "distributions", label: "Distributions", icon: BarChart3, description: "Explore probability distributions and the Central Limit Theorem" },
  { id: "hypothesis", label: "Hypothesis Testing", icon: FlaskConical, description: "Visualize rejection regions, p-values, and F-tests" },
  { id: "estimation", label: "Estimation", icon: CircleDot, description: "Understand confidence intervals through simulation" },
  { id: "modeling", label: "Regression", icon: TrendingUp, description: "Explore regression and variable relationships" },
  { id: "chi-square", label: "Chi-Square", icon: Sigma, description: "Test independence of categorical variables" },
]

export default function StatisticsLabPage() {
  const [activeTab, setActiveTab] = useState("distributions")
  const active = tabs.find((t) => t.id === activeTab)!

  const renderTab = () => {
    switch (activeTab) {
      case "distributions": return <DistributionsTab />
      case "hypothesis": return <HypothesisTab />
      case "estimation": return <EstimationTab />
      case "modeling": return <ModelingTab />
      case "chi-square": return <ChiSquareTab />
      default: return <DistributionsTab />
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <header className="mb-12">
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4">Interactive</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold tracking-tight">
          Statistics Lab
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-xl">
          Hands-on visualizations for every topic in COMP1016. Pick a tool, adjust parameters, see what happens.
        </p>
      </header>

      <div className="flex gap-0 pb-0 border-b border-border/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-widest transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="size-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        {active.description}
      </p>

      <div className="mt-8">
        {renderTab()}
      </div>
    </div>
  )
}
