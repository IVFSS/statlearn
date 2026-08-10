"use client"

import dynamic from "next/dynamic"

const FormulaPlayground = dynamic(
  () => import("@/components/interactive/formula-playground").then((m) => ({ default: m.FormulaPlayground })),
  { ssr: false, loading: () => <div className="my-4 h-20 animate-pulse rounded bg-muted" /> }
)

export { FormulaPlayground }
