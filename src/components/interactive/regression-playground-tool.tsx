"use client"

import { InteractiveScatterSandbox } from "./interactive-scatter-sandbox"

const DEFAULT_DATA = [
  { height: 150, weight: 50, age: 18 },
  { height: 160, weight: 55, age: 20 },
  { height: 165, weight: 60, age: 22 },
  { height: 170, weight: 65, age: 24 },
  { height: 175, weight: 70, age: 26 },
  { height: 180, weight: 75, age: 28 },
  { height: 155, weight: 52, age: 19 },
  { height: 162, weight: 58, age: 21 },
  { height: 168, weight: 62, age: 23 },
  { height: 173, weight: 68, age: 25 },
  { height: 178, weight: 73, age: 27 },
  { height: 183, weight: 78, age: 29 },
  { height: 152, weight: 48, age: 17 },
  { height: 158, weight: 53, age: 20 },
  { height: 163, weight: 57, age: 22 },
  { height: 167, weight: 63, age: 23 },
  { height: 172, weight: 67, age: 25 },
  { height: 177, weight: 72, age: 27 },
  { height: 182, weight: 77, age: 30 },
  { height: 185, weight: 82, age: 32 },
]

const X_OPTIONS = [
  { key: "height", label: "Height (cm)", unit: "cm" },
  { key: "age", label: "Age (years)", unit: "yrs" },
]

const Y_OPTIONS = [
  { key: "weight", label: "Weight (kg)", unit: "kg" },
  { key: "height", label: "Height (cm)", unit: "cm" },
]

export function RegressionPlaygroundTool() {
  return (
    <InteractiveScatterSandbox
      data={DEFAULT_DATA}
      xOptions={X_OPTIONS}
      yOptions={Y_OPTIONS}
    />
  )
}
