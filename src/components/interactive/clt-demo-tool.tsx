"use client"

import { useState } from "react"
import dynamic from "next/dynamic"

const SamplingViz = dynamic(
  () => import("@/components/charts/sampling-viz").then((m) => m.SamplingViz),
  { ssr: false }
)

const populationTypes = [
  { id: "uniform", label: "Uniform" },
  { id: "normal", label: "Normal" },
  { id: "skewed", label: "Skewed" },
  { id: "bimodal", label: "Bimodal" },
] as const

export function CLTDemoTool() {
  const [popType, setPopType] = useState<"uniform" | "normal" | "skewed" | "bimodal">("uniform")
  const [sampleSize, setSampleSize] = useState(5)
  const [numSamples, setNumSamples] = useState(500)
  const [key, setKey] = useState(0)

  const regenerate = () => setKey((k) => k + 1)

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5">
        <div>
          <label className="text-sm font-medium">Population Shape</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {populationTypes.map((p) => (
              <button
                key={p.id}
                onClick={() => { setPopType(p.id); regenerate(); }}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  popType === p.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card hover:bg-muted"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Sample Size (n)</span>
            <span>{sampleSize}</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            value={sampleSize}
            onChange={(e) => { setSampleSize(parseInt(e.target.value)); regenerate(); }}
            className="w-full"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Number of Samples</span>
            <span>{numSamples}</span>
          </div>
          <input
            type="range"
            min={100}
            max={2000}
            step={100}
            value={numSamples}
            onChange={(e) => { setNumSamples(parseInt(e.target.value)); regenerate(); }}
            className="w-full"
          />
        </div>

        <button
          onClick={regenerate}
          className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Regenerate Samples
        </button>

        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Key insight:</p>
          <p className="mt-1">As n increases, the sampling distribution becomes more normal and tightly clustered around the population mean — even when the population itself is skewed or bimodal.</p>
        </div>
      </div>

      <div className="lg:col-span-2 min-w-0">
        <SamplingViz
          key={key}
          config={{
            populationType: popType,
            populationParams: {},
            sampleSize,
            numSamples,
          }}
          caption={`Top: population (${popType}). Bottom: sampling distribution of the mean with n=${sampleSize}`}
        />
      </div>
    </div>
  )
}
