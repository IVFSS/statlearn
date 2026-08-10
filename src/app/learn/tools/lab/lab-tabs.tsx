"use client"

import { useState } from "react"
import { BarChart3, FlaskConical, Target, TrendingUp, Microscope, CircleDot, Sigma } from "lucide-react"
import { normalRandom } from "@/lib/random"
import {
  DistributionExplorerTool,
  CLTDemoTool,
  HypothesisTestVizTool,
  AnovaSimulator,
  CISimulator,
  InteractiveScatterSandbox,
  FormulaSync,
  ChiSquareTestTool,
} from "@/lib/lazy-tools"

export function DistributionsTab() {
  return (
    <div className="space-y-6">
      <div className="border rounded p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <BarChart3 className="size-4 text-muted-foreground" />
          Distribution Explorer
        </h3>
        <p className="mt-1.5 text-xs text-muted-foreground">Adjust parameters to see distributions change shape in real time.</p>
        <div className="mt-4">
          <DistributionExplorerTool />
        </div>
      </div>

      <div className="border rounded p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Target className="size-4 text-muted-foreground" />
          Central Limit Theorem Demo
        </h3>
        <p className="mt-1.5 text-xs text-muted-foreground">Watch sampling distributions converge to normality regardless of population shape.</p>
        <div className="mt-4">
          <CLTDemoTool />
        </div>
      </div>
    </div>
  )
}

export function HypothesisTab() {
  return (
    <div className="space-y-6">
      <div className="border rounded p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <FlaskConical className="size-4 text-muted-foreground" />
          Hypothesis Test Visualizer
        </h3>
        <p className="mt-1.5 text-xs text-muted-foreground">Visualize rejection regions and critical values for Z-tests and t-tests.</p>
        <div className="mt-4">
          <HypothesisTestVizTool />
        </div>
      </div>

      <div className="border rounded p-5">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Microscope className="size-4 text-muted-foreground" />
          ANOVA Simulator
        </h3>
        <p className="mt-1.5 text-xs text-muted-foreground">Drag sliders to adjust group means and watch the F-statistic cross the critical threshold.</p>
        <div className="mt-4 grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 min-w-0">
            <AnovaSimulator
              initialGroups={[
                { name: "Control", mean: 50, std: 10, n: 20 },
                { name: "Treatment A", mean: 55, std: 10, n: 20 },
                { name: "Treatment B", mean: 65, std: 10, n: 20 },
              ]}
            />
          </div>
          <div className="space-y-4">
            <FormulaSync
              asciimath="F = MSB / MSW"
              label="ANOVA F-Statistic"
              plainEnglish="The F-statistic compares between-group variance to within-group variance"
              variables={[
                { symbol: "MSB", name: "Mean Square Between", description: "Variance between group means" },
                { symbol: "MSW", name: "Mean Square Within", description: "Variance within groups (error)" },
              ]}
            />
            <div className="border rounded p-3 text-xs text-muted-foreground">
              <ul className="space-y-1.5">
                <li>Drag μ sliders apart to increase between-group variance</li>
                <li>Lower σ sliders to reduce within-group variance</li>
                <li>When F exceeds the critical value (α=0.05), reject H₀</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function EstimationTab() {
  return (
    <div className="border rounded p-5">
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <CircleDot className="size-4 text-muted-foreground" />
        Confidence Interval Simulator
      </h3>
      <p className="mt-1.5 text-xs text-muted-foreground">Generate confidence intervals and see how often they capture the true population mean μ.</p>
      <div className="mt-4">
        <CISimulator />
      </div>
    </div>
  )
}

export function ModelingTab() {
  const SAMPLE_DATA = [
    { studyHours: 2, sleepHours: 5, testScore: 52, iq: 95 },
    { studyHours: 3, sleepHours: 6, testScore: 65, iq: 102 },
    { studyHours: 4, sleepHours: 7, testScore: 72, iq: 108 },
    { studyHours: 5, sleepHours: 8, testScore: 83, iq: 112 },
    { studyHours: 6, sleepHours: 6, testScore: 78, iq: 105 },
    { studyHours: 7, sleepHours: 9, testScore: 88, iq: 115 },
    { studyHours: 8, sleepHours: 7, testScore: 91, iq: 118 },
    { studyHours: 9, sleepHours: 8, testScore: 95, iq: 122 },
    { studyHours: 1, sleepHours: 4, testScore: 45, iq: 90 },
    { studyHours: 10, sleepHours: 8, testScore: 98, iq: 125 },
  ]

  const [data, setData] = useState(SAMPLE_DATA)
  const [newStudy, setNewStudy] = useState("")
  const [newSleep, setNewSleep] = useState("")
  const [newScore, setNewScore] = useState("")
  const [newIQ, setNewIQ] = useState("")

  const addPoint = () => {
    const study = parseFloat(newStudy)
    const sleep = parseFloat(newSleep)
    const score = parseFloat(newScore)
    const iq = parseFloat(newIQ)
    if (!isNaN(study) && !isNaN(sleep) && !isNaN(score) && !isNaN(iq)) {
      setData((prev) => [...prev, { studyHours: study, sleepHours: sleep, testScore: score, iq }])
      setNewStudy(""); setNewSleep(""); setNewScore(""); setNewIQ("")
    }
  }

  const generateRandom = () => {
    const newData = Array.from({ length: 12 }, () => {
      const study = Math.random() * 8 + 1
      const sleep = Math.random() * 5 + 4
      const iq = Math.random() * 30 + 90
      const score = 20 + 5 * study + 2 * sleep + 0.3 * iq + normalRandom(0, 8)
      return {
        studyHours: Math.round(study * 10) / 10,
        sleepHours: Math.round(sleep * 10) / 10,
        testScore: Math.round(score),
        iq: Math.round(iq),
      }
    })
    setData(newData)
  }

  const X_OPTIONS = [
    { key: "studyHours", label: "Study Hours", unit: "hrs" },
    { key: "sleepHours", label: "Sleep Hours", unit: "hrs" },
    { key: "iq", label: "IQ", unit: "" },
  ]

  const Y_OPTIONS = [
    { key: "testScore", label: "Test Score", unit: "%" },
    { key: "studyHours", label: "Study Hours", unit: "hrs" },
    { key: "sleepHours", label: "Sleep Hours", unit: "hrs" },
  ]

  return (
    <div className="border rounded p-5">
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <TrendingUp className="size-4 text-muted-foreground" />
        Regression Playground
      </h3>
      <p className="mt-1.5 text-xs text-muted-foreground">Explore relationships between variables with interactive scatter plots and OLS regression.</p>
      <div className="mt-4 grid gap-5 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="border rounded p-3">
            <h4 className="text-xs font-semibold text-muted-foreground mb-2">Data Management</h4>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <input type="text" placeholder="Study hrs" value={newStudy} onChange={(e) => setNewStudy(e.target.value)} className="border bg-background px-2 py-1.5 text-xs outline-none focus:border-primary" />
                <input type="text" placeholder="Sleep hrs" value={newSleep} onChange={(e) => setNewSleep(e.target.value)} className="border bg-background px-2 py-1.5 text-xs outline-none focus:border-primary" />
                <input type="text" placeholder="Test score" value={newScore} onChange={(e) => setNewScore(e.target.value)} className="border bg-background px-2 py-1.5 text-xs outline-none focus:border-primary" />
                <input type="text" placeholder="IQ" value={newIQ} onChange={(e) => setNewIQ(e.target.value)} className="border bg-background px-2 py-1.5 text-xs outline-none focus:border-primary" />
              </div>
              <div className="flex gap-2">
                <button onClick={addPoint} className="flex-1 bg-primary px-2 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">Add</button>
                <button onClick={generateRandom} className="flex-1 border px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors">Random</button>
              </div>
            </div>
          </div>
          <div className="border rounded p-3 text-xs text-muted-foreground">
            <ul className="space-y-1.5">
              <li>Switch X/Y axes to explore different relationships</li>
              <li>Toggle OLS to see the regression line</li>
              <li>Add points to see how they affect the fit</li>
            </ul>
          </div>
        </div>
        <div className="lg:col-span-2 space-y-4 min-w-0">
          <InteractiveScatterSandbox
            data={data}
            xOptions={X_OPTIONS}
            yOptions={Y_OPTIONS}
            width={640}
            height={400}
          />
          <FormulaSync
            asciimath="y = beta_0 + beta_1 x"
            label="Simple Linear Regression"
            plainEnglish="The regression equation relates the dependent variable to the independent variable"
            variables={[
              { symbol: "β₀", name: "Intercept", description: "Value of y when x = 0" },
              { symbol: "β₁", name: "Slope", description: "Change in y per unit change in x" },
              { symbol: "x", name: "Independent variable", description: "The predictor variable" },
              { symbol: "y", name: "Dependent variable", description: "The response variable" },
            ]}
          />
        </div>
      </div>
    </div>
  )
}

export function ChiSquareTab() {
  return (
    <div className="border rounded p-5">
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <Sigma className="size-4 text-muted-foreground" />
        Chi-Square Independence Test
      </h3>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Test whether two categorical variables are independent using a contingency table.
      </p>
      <div className="mt-4">
        <ChiSquareTestTool />
      </div>
    </div>
  )
}
