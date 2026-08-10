"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, CheckCircle2 } from "lucide-react"
import type { SubQuestion, ChartConfig } from "./quiz-config"
import { CaseStudyChart } from "./case-study-chart"
import { FormattedText } from "@/components/content/formatted-text"

interface Props {
  scenario: string
  subQuestions: SubQuestion[]
  answers: Record<string, string>
  onAnswer: (subId: string, val: string) => void
  chartConfig?: ChartConfig
}

export function CaseStudyQuestion({ scenario, subQuestions, answers, onAnswer, chartConfig }: Props) {
  const [expanded, setExpanded] = useState(true)
  const answeredCount = subQuestions.filter((sq) => answers[sq.id]).length
  const allDone = answeredCount === subQuestions.length

  return (
    <div className="space-y-5">
      {/* Scenario block */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-primary uppercase tracking-wider">Scenario</h4>
          <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground hover:text-foreground transition-colors">
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        </div>
        {expanded && (
          <FormattedText content={scenario} className="text-sm leading-relaxed text-foreground/85" />
        )}
        {chartConfig && expanded && (
          <div className="mt-4">
            <CaseStudyChart config={chartConfig} />
          </div>
        )}
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle2 className="size-3.5" />
          {answeredCount}/{subQuestions.length} parts answered
        </div>
      </div>

      {/* Sub-questions */}
      {subQuestions.map((sq, i) => (
        <div key={sq.id} className="rounded-xl border bg-card p-5">
          <p className="text-sm font-medium mb-3">
            <span className="text-primary font-semibold">Part {i + 1}.</span>{" "}
            <FormattedText content={sq.question} inline className="text-sm text-foreground/85" />
          </p>

          {/* MCQ sub-question */}
          {sq.type === "mcq" && sq.options && (
            <div role="radiogroup" aria-label={sq.question} className="space-y-2">
              {sq.options.map((opt, oi) => (
                <button key={oi} role="radio" aria-checked={answers[sq.id] === opt}
                  onClick={() => onAnswer(sq.id, opt)}
                  className={`w-full rounded-lg p-3 text-left text-sm transition-colors ${
                    answers[sq.id] === opt
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 hover:bg-muted text-foreground"
                  }`}>
                  <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span>
                  <FormattedText content={opt} inline className="text-sm" />
                </button>
              ))}
            </div>
          )}

          {/* Numerical sub-question */}
          {sq.type === "numerical" && (
            <div>
              <label htmlFor={`case-num-${sq.id}`} className="sr-only">Answer for Part {i + 1}</label>
              <input id={`case-num-${sq.id}`} type="text" inputMode="decimal" placeholder="Enter your answer"
                value={answers[sq.id] || ""}
                onChange={(e) => onAnswer(sq.id, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
          )}

          {/* Formula-match sub-question */}
          {sq.type === "formula-match" && sq.formulaOptions && (
            <div className="grid gap-2 sm:grid-cols-2">
              {sq.formulaOptions.map((fo) => (
                <button key={fo.id} onClick={() => onAnswer(sq.id, fo.id)}
                  className={`rounded-lg border p-3 text-left text-sm transition-all ${
                    answers[sq.id] === fo.id
                      ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary/30"
                      : "border-border bg-muted/30 hover:border-primary/30 text-foreground"
                  }`}>
                  <span className="font-semibold mr-2 text-primary">{fo.label}.</span>
                  <code className="text-xs">{fo.latex}</code>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
