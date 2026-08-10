"use client"

import dynamic from "next/dynamic"

const FormulaBlock = dynamic(
  () => import("./formula-block").then((m) => ({ default: m.FormulaBlock })),
  { ssr: false, loading: () => <div className="my-4 h-10 animate-pulse rounded bg-muted" /> }
)

export { FormulaBlock }
