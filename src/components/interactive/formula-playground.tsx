"use client"

import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import katex from "katex"
import AsciiMathParser from "asciimath2tex"
import "katex/dist/katex.min.css"

const parser = new AsciiMathParser()

interface Variable {
  symbol: string
  name: string
  min: number
  max: number
  step: number
  default: number
}

interface Props {
  template: string
  variables: Variable[]
  label?: string
}

export function FormulaPlayground({ template, variables, label }: Props) {
  const [values, setValues] = useState<Record<string, number>>(
    Object.fromEntries(variables.map((v) => [v.symbol, v.default]))
  )
  const formulaRef = useRef<HTMLDivElement>(null)

  const buildFormula = () => {
    let formula = template
    for (const v of variables) {
      formula = formula.replaceAll(`{${v.symbol}}`, String(values[v.symbol]))
    }
    return formula
  }

  useEffect(() => {
    if (formulaRef.current) {
      const asciimath = buildFormula()
      const latex = parser.parse(asciimath)
      katex.render(latex, formulaRef.current, {
        throwOnError: false,
        displayMode: true,
      })
    }
  }, [values])

  return (
    <div className="my-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
      {label && (
        <p className="text-sm font-semibold text-primary mb-3">{label}</p>
      )}

      <div
        ref={formulaRef}
        className="text-base text-foreground"
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {variables.map((v) => (
          <div key={v.symbol}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium">{v.name}</span>
              <span className="text-muted-foreground font-mono">{values[v.symbol]}</span>
            </div>
            <input
              type="range"
              min={v.min}
              max={v.max}
              step={v.step}
              value={values[v.symbol]}
              onChange={(e) => setValues((prev) => ({ ...prev, [v.symbol]: Number(e.target.value) }))}
              className="w-full h-2 rounded-full appearance-none bg-muted cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
              <span>{v.min}</span>
              <span>{v.max}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
