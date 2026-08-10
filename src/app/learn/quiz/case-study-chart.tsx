"use client"

import { useState, useMemo, useRef, useLayoutEffect, useCallback } from "react"
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react"
import type { ChartConfig } from "./quiz-config"
import { normalPDF, tPDF, chiSquarePDF, fPDF } from "@/lib/domain/stats/distributions"

interface Props {
  config: ChartConfig
}

interface TooltipData {
  svgX: number
  svgY: number
  lines: string[]
}

const CHART_W = 480
const CHART_H = 240
const MARGIN = { top: 20, right: 20, bottom: 35, left: 45 }

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function useContainerSize(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ w: CHART_W, h: CHART_H })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

function Tooltip({ data, containerRef }: { data: TooltipData | null; containerRef: React.RefObject<HTMLDivElement | null> }) {
  const size = useContainerSize(containerRef)
  if (!data) return null
  const scaleX = size.w / CHART_W
  const scaleY = size.h / CHART_H
  const left = clamp(data.svgX * scaleX + 12, 0, size.w - 120)
  const top = clamp(data.svgY * scaleY - 10, 0, size.h - 40)
  return (
    <div
      className="pointer-events-none absolute z-50 rounded border bg-background px-2 py-1 text-[11px] shadow-sm"
      style={{ left, top }}
    >
      {data.lines.map((line, i) => (
        <div key={i} className="whitespace-nowrap">{line}</div>
      ))}
    </div>
  )
}

function getSvgCoords(e: React.MouseEvent<SVGSVGElement>, svg: SVGSVGElement | null): { x: number; y: number } | null {
  if (!svg) return null
  const rect = svg.getBoundingClientRect()
  const scaleX = CHART_W / rect.width
  const scaleY = CHART_H / rect.height
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  }
}

function ScatterChart({ config }: Props) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const points = config.points || []
  if (points.length === 0) return null

  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const xMin = Math.min(...xs), xMax = Math.max(...xs)
  const yMin = Math.min(...ys), yMax = Math.max(...ys)
  const xPad = (xMax - xMin) * 0.1 || 1
  const yPad = (yMax - yMin) * 0.1 || 1
  const innerW = CHART_W - MARGIN.left - MARGIN.right
  const innerH = CHART_H - MARGIN.top - MARGIN.bottom

  const sx = (v: number) => MARGIN.left + ((v - xMin + xPad) / (xMax - xMin + 2 * xPad)) * innerW
  const sy = (v: number) => MARGIN.top + innerH - ((v - yMin + yPad) / (yMax - yMin + 2 * yPad)) * innerH

  const trendPoints = config.trendLine
    ? [xMin, xMax].map((x) => ({ x: sx(x), y: sy(config.trendLine!.slope * x + config.trendLine!.intercept) }))
    : null

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const pt = getSvgCoords(e, svg)
    if (!pt) return

    let closest = -1
    let minDist = Infinity
    points.forEach((p, i) => {
      const dx = sx(p.x) - pt.x
      const dy = sy(p.y) - pt.y
      const d = dx * dx + dy * dy
      if (d < minDist) { minDist = d; closest = i }
    })

    if (closest >= 0 && minDist < 900) {
      const p = points[closest]
      setTooltip({ svgX: sx(p.x), svgY: sy(p.y), lines: [`(${p.x}, ${p.y})`] })
    } else {
      setTooltip(null)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Tooltip data={tooltip} containerRef={containerRef} />
      <svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="block" role="img" aria-label={config.title || "Scatter plot"}
        onMouseMove={handleMouseMove} onMouseLeave={() => setTooltip(null)}>
        <line x1={MARGIN.left} y1={CHART_H - MARGIN.bottom} x2={CHART_W - MARGIN.right} y2={CHART_H - MARGIN.bottom} stroke="var(--color-border)" />
        <line x1={MARGIN.left} y1={MARGIN.top} x2={MARGIN.left} y2={CHART_H - MARGIN.bottom} stroke="var(--color-border)" />

        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const v = xMin + frac * (xMax - xMin)
          return (
            <g key={frac}>
              <line x1={sx(v)} y1={CHART_H - MARGIN.bottom} x2={sx(v)} y2={CHART_H - MARGIN.bottom + 4} stroke="var(--color-border)" />
              <text x={sx(v)} y={CHART_H - MARGIN.bottom + 14} textAnchor="middle" fontSize={9} fill="var(--color-muted-foreground)">{Math.round(v * 10) / 10}</text>
            </g>
          )
        })}

        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const v = yMin + frac * (yMax - yMin)
          return (
            <g key={frac}>
              <line x1={MARGIN.left - 4} y1={sy(v)} x2={MARGIN.left} y2={sy(v)} stroke="var(--color-border)" />
              <text x={MARGIN.left - 6} y={sy(v) + 3} textAnchor="end" fontSize={9} fill="var(--color-muted-foreground)">{Math.round(v * 10) / 10}</text>
            </g>
          )
        })}

        {trendPoints && (
          <line x1={trendPoints[0].x} y1={trendPoints[0].y} x2={trendPoints[1].x} y2={trendPoints[1].y} stroke="var(--color-primary)" strokeWidth={2} strokeDasharray="4 2" opacity={0.7} />
        )}

        {points.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill="var(--color-primary)" opacity={0.8} className="cursor-pointer" />
        ))}

        {config.xLabel && <text x={CHART_W / 2} y={CHART_H - 2} textAnchor="middle" fontSize={10} fill="var(--color-muted-foreground)">{config.xLabel}</text>}
        {config.yLabel && <text x={10} y={CHART_H / 2} textAnchor="middle" fontSize={10} fill="var(--color-muted-foreground)" transform={`rotate(-90, 10, ${CHART_H / 2})`}>{config.yLabel}</text>}
      </svg>
    </div>
  )
}

function BarChart({ config }: Props) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const bars = config.bars || []
  if (bars.length === 0) return null

  const maxVal = Math.max(...bars.map((b) => b.value))
  const innerW = CHART_W - MARGIN.left - MARGIN.right
  const innerH = CHART_H - MARGIN.top - MARGIN.bottom
  const barW = innerW / bars.length * 0.6
  const gap = innerW / bars.length * 0.4

  const colors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"]

  return (
    <div ref={containerRef} className="relative">
      <Tooltip data={tooltip} containerRef={containerRef} />
      <svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="block" role="img" aria-label={config.title || "Bar chart"}
        onMouseLeave={() => setTooltip(null)}>
        <line x1={MARGIN.left} y1={CHART_H - MARGIN.bottom} x2={CHART_W - MARGIN.right} y2={CHART_H - MARGIN.bottom} stroke="var(--color-border)" />

        {[0, 0.5, 1].map((frac) => {
          const v = maxVal * frac
          const y = CHART_H - MARGIN.bottom - (frac * innerH)
          return (
            <g key={frac}>
              <line x1={MARGIN.left - 4} y1={y} x2={CHART_W - MARGIN.right} y2={y} stroke="var(--color-border)" strokeDasharray={frac === 0 ? "" : "2 2"} strokeOpacity={0.3} />
              <text x={MARGIN.left - 6} y={y + 3} textAnchor="end" fontSize={9} fill="var(--color-muted-foreground)">{Math.round(v * 10) / 10}</text>
            </g>
          )
        })}

        {bars.map((bar, i) => {
          const x = MARGIN.left + (innerW / bars.length) * i + gap / 2
          const h = (bar.value / maxVal) * innerH
          const y = CHART_H - MARGIN.bottom - h
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={h} rx={2} fill={bar.color || colors[i % colors.length]} opacity={0.85}
                onMouseMove={(e) => {
                  const svg = e.currentTarget.closest("svg")
                  if (!svg) return
                  const rect = svg.getBoundingClientRect()
                  const px = clamp((e.clientX - rect.left) * (CHART_W / rect.width), 0, CHART_W - 100)
                  const py = clamp((e.clientY - rect.top) * (CHART_H / rect.height), 0, CHART_H - 30)
                  setTooltip({ svgX: px, svgY: py, lines: [bar.label, `Value: ${Math.round(bar.value * 10) / 10}`] })
                }}
                onMouseLeave={() => setTooltip(null)}
                className="cursor-pointer"
              />
              <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize={9} fontWeight={600} fill="var(--color-foreground)" pointerEvents="none">{Math.round(bar.value * 10) / 10}</text>
              <text x={x + barW / 2} y={CHART_H - MARGIN.bottom + 14} textAnchor="middle" fontSize={8} fill="var(--color-muted-foreground)" pointerEvents="none">{bar.label}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function DistributionChart({ config }: Props) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const dist = config.distribution || "normal"
  const params = config.parameters || {}

  const { lo, hi, pdfFn, label } = useMemo(() => {
    switch (dist) {
      case "t": {
        const df = (params.df as number) ?? 10
        return { lo: -4, hi: 4, pdfFn: (x: number) => tPDF(x, df), label: `t(df=${df})` }
      }
      case "chi-square": {
        const df = (params.df as number) ?? 5
        return { lo: 0, hi: Math.max(df + 8 * Math.sqrt(2 * df), 10), pdfFn: (x: number) => chiSquarePDF(x, df), label: `χ²(df=${df})` }
      }
      case "f": {
        const df1 = (params.df1 as number) ?? 5
        const df2 = (params.df2 as number) ?? 10
        return { lo: 0, hi: 5, pdfFn: (x: number) => fPDF(x, df1, df2), label: `F(${df1},${df2})` }
      }
      default: {
        const mu = (params.mu as number) ?? 0
        const sigma = (params.sigma as number) ?? 1
        return { lo: mu - 4 * sigma, hi: mu + 4 * sigma, pdfFn: (x: number) => normalPDF(x, mu, sigma), label: `N(${mu}, ${sigma}²)` }
      }
    }
  }, [dist, params])

  const innerW = CHART_W - MARGIN.left - MARGIN.right
  const innerH = CHART_H - MARGIN.top - MARGIN.bottom
  const steps = 100
  const dx = (hi - lo) / steps

  const maxPdf = useMemo(() => {
    let m = 0
    for (let x = lo; x <= hi; x += dx) { const v = pdfFn(x); if (v > m) m = v }
    return m || 1
  }, [lo, hi, dx, pdfFn])

  const sx = (v: number) => MARGIN.left + ((v - lo) / (hi - lo)) * innerW
  const sy = (v: number) => CHART_H - MARGIN.bottom - (v / maxPdf) * innerH

  const pathD = useMemo(() => {
    let d = `M ${sx(lo)} ${sy(0)}`
    for (let i = 0; i <= steps; i++) {
      const x = lo + i * dx
      d += ` L ${sx(x)} ${sy(pdfFn(x))}`
    }
    d += ` L ${sx(hi)} ${sy(0)} Z`
    return d
  }, [lo, hi, dx, pdfFn, sx, sy])

  const shadedD = useMemo(() => {
    if (!config.shadedRegion) return ""
    const { from, to } = config.shadedRegion
    let d = `M ${sx(from)} ${sy(0)}`
    for (let x = from; x <= to; x += dx) {
      d += ` L ${sx(x)} ${sy(pdfFn(x))}`
    }
    d += ` L ${sx(to)} ${sy(0)} Z`
    return d
  }, [config.shadedRegion, dx, pdfFn, sx, sy])

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const pt = getSvgCoords(e, svg)
    if (!pt) return
    const dataX = lo + ((pt.x - MARGIN.left) / innerW) * (hi - lo)
    if (dataX < lo || dataX > hi) { setTooltip(null); return }
    const pdf = pdfFn(dataX)
    setTooltip({ svgX: pt.x, svgY: pt.y, lines: [`x = ${dataX.toFixed(2)}`, `f(x) = ${pdf.toFixed(4)}`] })
  }

  const tickValues = dist === "normal"
    ? [-3, -2, -1, 0, 1, 2, 3].map((z) => ({ pos: (params.mu ?? 0) + z * (params.sigma ?? 1), label: z === 0 ? "μ" : `${z > 0 ? "+" : ""}${z}σ` }))
    : Array.from({ length: 7 }, (_, i) => ({ pos: lo + (i / 6) * (hi - lo), label: (lo + (i / 6) * (hi - lo)).toFixed(1) }))

  return (
    <div ref={containerRef} className="relative">
      <Tooltip data={tooltip} containerRef={containerRef} />
      <svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="block" role="img" aria-label={config.title || `Distribution: ${label}`}
        onMouseMove={handleMouseMove} onMouseLeave={() => setTooltip(null)}>
        <line x1={MARGIN.left} y1={CHART_H - MARGIN.bottom} x2={CHART_W - MARGIN.right} y2={CHART_H - MARGIN.bottom} stroke="var(--color-border)" />
        <line x1={MARGIN.left} y1={MARGIN.top} x2={MARGIN.left} y2={CHART_H - MARGIN.bottom} stroke="var(--color-border)" />

        <path d={pathD} fill="var(--color-primary)" opacity={0.1} />
        {shadedD && <path d={shadedD} fill="var(--color-primary)" opacity={0.35} />}
        <path d={pathD.replace(`L ${sx(hi)} ${sy(0)} Z`, "")} fill="none" stroke="var(--color-primary)" strokeWidth={2} />

        {tickValues.map((t, i) => (
          <g key={i}>
            <line x1={sx(t.pos)} y1={CHART_H - MARGIN.bottom} x2={sx(t.pos)} y2={CHART_H - MARGIN.bottom + 4} stroke="var(--color-border)" />
            <text x={sx(t.pos)} y={CHART_H - MARGIN.bottom + 14} textAnchor="middle" fontSize={9} fill="var(--color-muted-foreground)">{t.label}</text>
          </g>
        ))}

        {dist === "normal" && (
          <line x1={sx(params.mu ?? 0)} y1={MARGIN.top} x2={sx(params.mu ?? 0)} y2={CHART_H - MARGIN.bottom} stroke="var(--color-primary)" strokeDasharray="3 2" opacity={0.5} />
        )}
      </svg>
    </div>
  )
}

function ZoomableChart({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1)
  const transformRef = useRef<{ x: number; y: number; scale: number }>({ x: 0, y: 0, scale: 1 })
  const containerRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (scale === 1) return
    isDraggingRef.current = true
    startPosRef.current = { x: e.clientX, y: e.clientY }
    e.preventDefault()
  }, [scale])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDraggingRef.current || scale === 1 || !containerRef.current) return
    const dx = e.clientX - startPosRef.current.x
    const dy = e.clientY - startPosRef.current.y
    transformRef.current.x += dx
    transformRef.current.y += dy
    startPosRef.current = { x: e.clientX, y: e.clientY }
    const { x, y } = transformRef.current
    containerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
  }, [scale])

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false
  }, [])

  const resetZoom = () => {
    setScale(1)
    transformRef.current = { x: 0, y: 0, scale: 1 }
    if (containerRef.current) {
      containerRef.current.style.transform = "translate(0px, 0px) scale(1)"
    }
  }

  const zoomIn = () => {
    if (scale >= 2.5) return
    const newScale = Math.min(scale + 0.3, 2.5)
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      const cx = rect.width / 2
      const cy = rect.height / 2
      transformRef.current.x = (transformRef.current.x - cx * (newScale - scale)) / newScale * scale
      transformRef.current.y = (transformRef.current.y - cy * (newScale - scale)) / newScale * scale
    }
    setScale(newScale)
    if (containerRef.current) {
      const { x, y } = transformRef.current
      containerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${newScale})`
    }
  }

  const zoomOut = () => {
    if (scale <= 1) return
    const newScale = Math.max(scale - 0.3, 1)
    setScale(newScale)
    if (containerRef.current) {
      const { x, y } = transformRef.current
      containerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${newScale})`
    }
  }

  return (
    <div className="relative group/chart">
      <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover/chart:opacity-100 transition-opacity">
        <button
          onClick={zoomIn}
          disabled={scale >= 2.5}
          className="p-1.5 rounded bg-background/80 border border-border/40 hover:bg-muted disabled:opacity-40 text-xs"
          aria-label="Zoom in"
        >
          <ZoomIn className="size-3.5" />
        </button>
        <button
          onClick={zoomOut}
          disabled={scale <= 1}
          className="p-1.5 rounded bg-background/80 border border-border/40 hover:bg-muted disabled:opacity-40 text-xs"
          aria-label="Zoom out"
        >
          <ZoomOut className="size-3.5" />
        </button>
        <button
          onClick={resetZoom}
          disabled={scale === 1}
          className="p-1.5 rounded bg-background/80 border border-border/40 hover:bg-muted disabled:opacity-40 text-xs"
          aria-label="Reset zoom"
        >
          <RotateCcw className="size-3.5" />
        </button>
      </div>
      <div
        ref={containerRef}
        className="inline-block transition-transform duration-150"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {children}
      </div>
    </div>
  )
}

export function CaseStudyChart({ config }: Props) {
  return (
    <div className="my-4 rounded-lg border border-border/60 bg-gradient-to-br from-muted/30 to-muted/10 p-4 shadow-sm">
      {config.title && (
        <div className="flex items-center gap-2 mb-3">
          <div className="h-1.5 w-1.5 rounded-full bg-primary/70" />
          <p className="text-xs font-semibold text-foreground/80 tracking-wide">{config.title}</p>
        </div>
      )}
      <div className="rounded-md bg-background/80 border border-border/40 p-2 overflow-hidden">
        <ZoomableChart>
          {config.type === "scatter" && <ScatterChart config={config} />}
          {config.type === "bar" && <BarChart config={config} />}
          {config.type === "distribution" && <DistributionChart config={config} />}
        </ZoomableChart>
      </div>
    </div>
  )
}
