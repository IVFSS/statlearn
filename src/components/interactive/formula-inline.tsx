"use client"

import { useEffect, useRef } from "react"
import katex from "katex"
import AsciiMathParser from "asciimath2tex"
import "katex/dist/katex.min.css"

const parser = new AsciiMathParser()

interface Props {
  asciimath: string
  className?: string
}

export function FormulaInline({ asciimath, className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (ref.current) {
      const latex = parser.parse(asciimath)
      katex.render(latex, ref.current, { throwOnError: false, displayMode: false })
    }
  }, [asciimath])

  return <span ref={ref} className={className} />
}
