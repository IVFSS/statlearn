"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { FadeIn } from "@/components/shared/fade-in"
import { AsciiWaterReveal } from "@/components/shared/ascii-water-reveal"

const MATH_SYMBOLS = [
  { char: "\u03C3", x: "8%", y: "12%", size: "text-3xl" },
  { char: "\u03BC", x: "88%", y: "18%", size: "text-4xl" },
  { char: "\u03A3", x: "78%", y: "62%", size: "text-5xl" },
  { char: "\u03B2", x: "12%", y: "72%", size: "text-2xl" },
  { char: "\u03B1", x: "52%", y: "8%", size: "text-3xl" },
  { char: "\u0394", x: "92%", y: "42%", size: "text-2xl" },
  { char: "\u03C0", x: "3%", y: "42%", size: "text-4xl" },
  { char: "\u03B8", x: "62%", y: "82%", size: "text-3xl" },
  { char: "\u03BB", x: "32%", y: "22%", size: "text-2xl" },
  { char: "\u03C7", x: "42%", y: "52%", size: "text-3xl" },
]

export default function Home() {
  return (
    <main className="min-h-screen relative">
      {/* ASCII water reveal background */}
      <div className="absolute inset-0 pointer-events-auto">
        <AsciiWaterReveal
          fontSize={14}
          density={0.8}
          damping={0.96}
          velocity={0.48}
          maxOpacity={0.25}
        />
      </div>

      {/* Floating math symbols */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {MATH_SYMBOLS.map((s, i) => (
          <span
            key={i}
            className={`absolute ${s.size} text-foreground/[0.07] font-serif select-none`}
            style={{ left: s.x, top: s.y }}
          >
            {s.char}
          </span>
        ))}
      </div>

      <section className="relative z-10 pointer-events-none max-w-6xl mx-auto px-6 pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="max-w-2xl">
          <FadeIn>
            <p className="text-sm font-medium text-muted-foreground mb-4">COMP1016</p>
          </FadeIn>
          <FadeIn delay={100}>
            <h1 className="font-[family-name:var(--font-display)] text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[0.95]">
              Statistics
              <br />
              you can{" "}
              <span className="italic font-normal">see</span>
            </h1>
          </FadeIn>
          <FadeIn delay={200}>
            <p className="mt-8 text-lg text-muted-foreground leading-relaxed max-w-md">
              Interactive visualizations, hands-on practice, and intelligent problems 
              for COMP1016 — Statistics.
            </p>
          </FadeIn>
          <FadeIn delay={300}>
            <div className="mt-10 flex items-center gap-4 pointer-events-auto">
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Start Learning <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 border border-border px-6 py-3 text-sm font-medium hover:bg-muted transition-colors"
              >
                Create Account
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </main>
  )
}
