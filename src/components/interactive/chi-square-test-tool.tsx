"use client"

import { useState, useMemo } from "react"
import { FormulaInline } from "./formula-inline"
import { chiSquareCDF, logGamma } from "@/lib/math/stats"

interface Props {
  initialTable?: number[][]
}

function chiSquareTest(table: number[][]) {
  const rows = table.length
  const cols = table[0]?.length || 0
  const rowTotals = table.map((r) => r.reduce((a, b) => a + b, 0))
  const colTotals = Array.from({ length: cols }, (_, j) => table.reduce((a, r) => a + r[j], 0))
  const grandTotal = rowTotals.reduce((a, b) => a + b, 0)

  const expected = table.map((r, i) => r.map((_, j) => (rowTotals[i] * colTotals[j]) / grandTotal))

  let chiSq = 0
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (expected[i][j] > 0) {
        chiSq += (table[i][j] - expected[i][j]) ** 2 / expected[i][j]
      }
    }
  }

  const df = (rows - 1) * (cols - 1)
  const allExpectedOk = expected.flat().every((e) => e >= 5)
  const cramerV = Math.sqrt(chiSq / (grandTotal * Math.min(rows - 1, cols - 1)))

  return { expected, rowTotals, colTotals, grandTotal, chiSq, df, allExpectedOk, cramerV }
}

function chiSquareCrit(alpha: number, df: number): number {
  let x = df
  for (let i = 0; i < 30; i++) {
    const cdf = chiSquareCDF(x, df)
    const err = cdf - (1 - alpha)
    if (Math.abs(err) < 0.001) break
    const cdfHi = chiSquareCDF(x + 0.1, df)
    const deriv = (cdfHi - cdf) / 0.1
    if (Math.abs(deriv) < 1e-15) break
    x -= err / deriv
    if (x <= 0) x = 0.1
  }
  return x
}

export function ChiSquareTestTool({ initialTable }: Props) {
  const [table, setTable] = useState<number[][]>(
    initialTable || [
      [25, 35, 40],
      [45, 30, 25],
    ]
  )
  const [rowLabels, setRowLabels] = useState(["Male", "Female"])
  const [colLabels, setColLabels] = useState(["Prefer A", "Prefer B", "No Pref"])

  const result = useMemo(() => chiSquareTest(table), [table])
  const pValue = useMemo(() => 1 - chiSquareCDF(result.chiSq, result.df), [result.chiSq, result.df])
  const critVal = useMemo(() => chiSquareCrit(0.05, result.df), [result.df])

  const handleCellChange = (i: number, j: number, val: string) => {
    const num = parseInt(val) || 0
    setTable((prev) => prev.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? num : c))))
  }

  const addRow = () => {
    if (table.length >= 5) return
    const newLabel = `Row ${table.length + 1}`
    setTable([...table, Array(table[0].length).fill(0)])
    setRowLabels([...rowLabels, newLabel])
  }

  const addCol = () => {
    if (table[0].length >= 5) return
    const newLabel = `Col ${table[0].length + 1}`
    setTable(table.map((r) => [...r, 0]))
    setColLabels([...colLabels, newLabel])
  }

  const removeRow = () => {
    if (table.length <= 2) return
    setTable(table.slice(0, -1))
    setRowLabels(rowLabels.slice(0, -1))
  }

  const removeCol = () => {
    if (table[0].length <= 2) return
    setTable(table.map((r) => r.slice(0, -1)))
    setColLabels(colLabels.slice(0, -1))
  }

  const colors = ["var(--color-primary)", "var(--color-success)", "var(--color-warning)", "var(--color-destructive)", "var(--color-chart-5)"]
  const maxVal = Math.max(...table.flat(), 1)
  const innerH = 200

  return (
    <div className="space-y-4">
      {/* Formula reference */}
      <div className="flex items-baseline gap-3 text-sm">
        <FormulaInline asciimath="chi^2 = sum (O - E)^2 / E" />
        <span className="text-xs text-muted-foreground">
          E = (row total × col total) / grand total, df = (rows−1)(cols−1)
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Contingency Table</h3>
          <div className="flex gap-1">
            <button onClick={addRow} disabled={table.length >= 5} className="text-xs px-2 py-0.5 border rounded hover:bg-muted disabled:opacity-30">+ Row</button>
            <button onClick={addCol} disabled={table[0].length >= 5} className="text-xs px-2 py-0.5 border rounded hover:bg-muted disabled:opacity-30">+ Col</button>
            {table.length > 2 && <button onClick={removeRow} className="text-xs px-2 py-0.5 border rounded hover:bg-muted text-destructive">- Row</button>}
            {table[0].length > 2 && <button onClick={removeCol} className="text-xs px-2 py-0.5 border rounded hover:bg-muted text-destructive">- Col</button>}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-2 py-1.5"></th>
                {colLabels.map((label, j) => (
                  <th key={j} className="px-2 py-1.5 text-center font-medium">{label}</th>
                ))}
                <th className="px-2 py-1.5 text-center font-medium text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {table.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="px-2 py-1 font-medium">{rowLabels[i]}</td>
                  {row.map((val, j) => (
                    <td key={j} className="px-1 py-1">
                      <input type="number" min={0} value={val}
                        onChange={(e) => handleCellChange(i, j, e.target.value)}
                        className="w-full text-center border rounded px-1 py-0.5 bg-background text-xs font-mono" />
                    </td>
                  ))}
                  <td className="px-2 py-1 text-center font-mono text-muted-foreground">{result.rowTotals[i]}</td>
                </tr>
              ))}
              <tr className="bg-muted/30 font-medium">
                <td className="px-2 py-1">Total</td>
                {result.colTotals.map((t, j) => (
                  <td key={j} className="px-2 py-1 text-center font-mono">{t}</td>
                ))}
                <td className="px-2 py-1 text-center font-mono">{result.grandTotal}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Expected frequencies */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Expected Frequencies</p>
          <table className="w-full text-xs border">
            <tbody>
              {result.expected.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  {row.map((val, j) => (
                    <td key={j} className={`px-2 py-1 text-center font-mono ${val < 5 ? "text-destructive font-bold" : "text-muted-foreground"}`}>
                      {val.toFixed(1)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!result.allExpectedOk && (
            <p className="mt-1 text-[10px] text-destructive font-medium">⚠ Some expected frequencies &lt; 5. Chi-square test may not be reliable.</p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* Bar chart comparison */}
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium mb-3">Observed vs Expected</p>
          <svg width="100%" viewBox="0 0 320 220" className="block">
            {table.map((row, i) =>
              row.map((val, j) => {
                const x = (j * table[0].length + i) * (320 / (table.length * table[0].length + 1))
                const w = Math.min(25, 320 / (table.length * table[0].length + 1) * 0.8)
                const hObs = (val / maxVal) * innerH
                const hExp = (result.expected[i][j] / maxVal) * innerH
                return (
                  <g key={`${i}-${j}`}>
                    <rect x={x} y={innerH - hObs} width={w / 2} height={hObs} fill={colors[i % colors.length]} opacity={0.8} rx={1} />
                    <rect x={x + w / 2} y={innerH - hExp} width={w / 2} height={hExp} fill={colors[i % colors.length]} opacity={0.3} rx={1} />
                  </g>
                )
              })
            )}
            <line x1={0} y1={innerH} x2={320} y2={innerH} stroke="var(--color-border)" />
          </svg>
          <div className="flex items-center gap-4 text-[10px] text-muted-foreground mt-2">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-primary opacity-80" /> Observed</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-primary opacity-30" /> Expected</div>
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">χ² statistic</p>
            <p className="font-mono text-sm font-bold">{result.chiSq.toFixed(3)}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">df = ({table.length}-1)×({table[0].length}-1)</p>
            <p className="font-mono text-sm font-bold">{result.df}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">Critical value (α=0.05)</p>
            <p className="font-mono text-sm font-bold">{critVal.toFixed(3)}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">p-value</p>
            <p className="font-mono text-sm font-bold">{pValue < 0.001 ? "< 0.001" : pValue.toFixed(4)}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">Cramér's V</p>
            <p className="font-mono text-sm font-bold">{result.cramerV.toFixed(4)}</p>
            <p className="text-[10px] text-muted-foreground">{result.cramerV < 0.1 ? "Negligible" : result.cramerV < 0.3 ? "Weak" : result.cramerV < 0.5 ? "Moderate" : "Strong"}</p>
          </div>
          <div className={`rounded-lg p-3 text-center ${pValue < 0.05 ? "bg-destructive/20" : "bg-success/20"}`}>
            <p className="text-xs text-muted-foreground">Decision (α=0.05)</p>
            <p className="font-medium">{pValue < 0.05 ? "Reject H₀" : "Fail to reject H₀"}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{pValue < 0.05 ? "Variables are dependent" : "No evidence of dependence"}</p>
          </div>
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Hypothesis Test</p>
          <p className="mt-1">H₀: The two variables are independent</p>
          <p>H₁: The two variables are dependent</p>
          <p className="mt-1">Assumptions: All expected frequencies ≥ 5{result.allExpectedOk ? " ✓" : " ✗"}</p>
        </div>
      </div>
    </div>
    </div>
  )
}
