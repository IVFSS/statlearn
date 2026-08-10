"use client"

import { useEffect, useRef } from "react"
import katex from "katex"
import AsciiMathParser from "asciimath2tex"
import "katex/dist/katex.min.css"

const parser = new AsciiMathParser()

interface Props {
  formula: string
  className?: string
}

export function StepFormula({ formula, className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (ref.current && formula) {
      try {
        const normalized = formula
          .replace(/√\(([^)]+)\)/g, "sqrt($1)")
          .replace(/√/g, "sqrt()")
          .replace(/\u2212/g, "-")
          .replace(/−/g, "-")
          .replace(/\u00b1/g, "+-")
        const latex = parser.parse(normalized)
        katex.render(latex, ref.current, { throwOnError: false, displayMode: false })
      } catch {
        if (ref.current) ref.current.textContent = formula
      }
    }
  }, [formula])

  return <span ref={ref} className={className} />
}
