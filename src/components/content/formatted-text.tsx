"use client"

import { useEffect, useRef, useMemo } from "react"
import katex from "katex"
import AsciiMathParser from "asciimath2tex"
import "katex/dist/katex.min.css"

const parser = new AsciiMathParser()

function InlineMath({ asciimath }: { asciimath: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (ref.current && asciimath) {
      try {
        const latex = parser.parse(asciimath)
        katex.render(latex, ref.current, { throwOnError: false, displayMode: false })
      } catch {
        if (ref.current) ref.current.textContent = asciimath
      }
    }
  }, [asciimath])
  return <span ref={ref} className="text-foreground" />
}

function DisplayMath({ asciimath }: { asciimath: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current && asciimath) {
      try {
        const latex = parser.parse(asciimath)
        katex.render(latex, ref.current, { throwOnError: false, displayMode: true })
      } catch {
        if (ref.current) ref.current.textContent = asciimath
      }
    }
  }, [asciimath])
  return <div ref={ref} className="my-2 text-foreground" />
}

interface Props {
  content: string
  className?: string
  inline?: boolean
}

export function FormattedText({ content, className, inline }: Props) {
  const parts = useMemo(() => {
    const segments: { type: "text" | "inline" | "display"; value: string }[] = []
    const regex = /`([^`]+)`/g
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ type: "text", value: content.slice(lastIndex, match.index) })
      }
      const inner = match[1]
      if (inner.includes("\n")) {
        segments.push({ type: "display", value: inner })
      } else {
        segments.push({ type: "inline", value: inner })
      }
      lastIndex = regex.lastIndex
    }
    if (lastIndex < content.length) {
      segments.push({ type: "text", value: content.slice(lastIndex) })
    }
    return segments
  }, [content])

  const content2 = (
    <>
      {parts.map((part, i) => {
        if (part.type === "inline") {
          return <InlineMath key={i} asciimath={part.value} />
        }
        if (part.type === "display") {
          return <DisplayMath key={i} asciimath={part.value} />
        }
        return <span key={i}>{part.value}</span>
      })}
    </>
  )

  if (inline) {
    return <span className={className}>{content2}</span>
  }
  return <p className={className}>{content2}</p>
}
