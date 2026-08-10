"use client"

import { useEffect, useRef, useState } from "react"
import katex from "katex"
import AsciiMathParser from "asciimath2tex"
import "katex/dist/katex.min.css"

const parser = new AsciiMathParser()

interface FormulaVariable {
  symbol: string
  name: string
  description: string
  value?: number
}

interface Props {
  asciimath: string
  label: string
  plainEnglish: string
  variables: FormulaVariable[]
  highlightedVariable?: string
  className?: string
}

export function FormulaSync({
  asciimath,
  label,
  plainEnglish,
  variables,
  highlightedVariable,
  className = "",
}: Props) {
  const [animating, setAnimating] = useState<string | null>(null)
  const prevHighlighted = useRef<string | undefined>(undefined)
  const formulaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (highlightedVariable && highlightedVariable !== prevHighlighted.current) {
      setAnimating(highlightedVariable)
      const timer = setTimeout(() => setAnimating(null), 600)
      prevHighlighted.current = highlightedVariable
      return () => clearTimeout(timer)
    }
    prevHighlighted.current = highlightedVariable
  }, [highlightedVariable])

  useEffect(() => {
    if (formulaRef.current) {
      const latex = parser.parse(asciimath)
      katex.render(latex, formulaRef.current, {
        throwOnError: false,
        displayMode: true,
      })
    }
  }, [asciimath])

  return (
    <div className={`rounded-xl border bg-card/50 p-5 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-primary">{label}</h4>
      </div>

      <div className="flex justify-center py-4">
        <div ref={formulaRef} />
      </div>

      <p className="text-xs text-muted-foreground text-center mt-2">{plainEnglish}</p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {variables.map((v) => {
          const isActive = highlightedVariable === v.symbol || animating === v.symbol
          return (
            <div
              key={v.symbol}
              className={`rounded-lg p-2 text-xs transition-all duration-300 ${
                isActive
                  ? "bg-primary/10 border border-primary/30 scale-105"
                  : "bg-muted/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-bold text-primary">{v.symbol}</span>
                {v.value !== undefined && (
                  <span className="text-muted-foreground">= {v.value}</span>
                )}
              </div>
              <p className="text-muted-foreground mt-0.5">{v.description}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
