"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import katex from "katex"
import AsciiMathParser from "asciimath2tex"
import "katex/dist/katex.min.css"

const parser = new AsciiMathParser()

interface Variable {
  symbol: string
  name: string
  description: string
}

interface Props {
  asciimath: string
  label: string
  plainEnglish: string
  variables?: Variable[]
  variant?: "block" | "card"
  className?: string
}

export function FormulaBlock({
  asciimath,
  label,
  plainEnglish,
  variables,
  variant = "block",
  className,
}: Props) {
  const formulaRef = useRef<HTMLDivElement>(null)
  const isCard = variant === "card"

  useEffect(() => {
    if (formulaRef.current && asciimath) {
      const latex = parser.parse(asciimath)
      katex.render(latex, formulaRef.current, {
        throwOnError: false,
        displayMode: true,
      })
    }
  }, [asciimath])

  return (
    <div
      className={cn(
        "my-8 rounded-xl border border-primary/20 bg-card overflow-hidden transition-shadow hover:shadow-lg hover:shadow-primary/5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-b bg-primary/5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <svg className="size-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 7V4H6v3" />
              <path d="M12 7v14" />
              <path d="M6 21h12" />
              <path d="M4 7h16" />
            </svg>
          </div>
          <p className="text-sm font-medium text-primary">{label}</p>
        </div>
        <button
          type="button"
          className="shrink-0 p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-primary/5"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(asciimath)
            } catch {
              // Clipboard write failed silently
            }
          }}
          title="Copy formula"
        >
          <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
        </button>
      </div>
      <div className="px-5 py-4">
        <div
          ref={formulaRef}
          className="text-sm text-foreground"
        />
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{plainEnglish}</p>
        {variables && variables.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {variables.map((v) => (
              <span
                key={v.symbol}
                className="inline-flex items-center gap-1.5 border border-primary/15 bg-primary/5 px-2.5 py-1 rounded-lg text-[11px]"
                title={v.description}
              >
                <span className="font-medium font-mono text-primary">{v.symbol}</span>
                <span className="text-muted-foreground">= {v.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
