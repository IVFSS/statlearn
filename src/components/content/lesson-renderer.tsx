"use client"

import { useState, useEffect } from "react"
import type { LessonContent, ContentSection } from "@/types/content"
import type { ExerciseDefinition } from "@/types/exercise"
import Link from "next/link"
import { FormulaBlock } from "./formula-block-lazy"
import { CalloutBox } from "./callout-box"
import { DefinitionBox } from "./definition-box"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { LazyChart } from "@/components/charts/lazy-chart"
import { ExerciseSection } from "./exercise-section"
import { MiniExercise } from "@/components/exercises/mini-exercise"
import { FormulaPlayground } from "./formula-playground-lazy"
import { StepFormula } from "./step-formula"
import { FormattedText } from "./formatted-text"
import { InteractiveToolRenderer } from "./interactive-tool-renderer"
import { ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react"
import { FadeIn } from "@/components/shared/fade-in"

interface Props {
  lesson: LessonContent
  exercises?: ExerciseDefinition[]
  courseId?: string
  lessonSlug?: string
  nextSlug?: string | null
  prevSlug?: string | null
}

function useActiveHeading(headings: string[]) {
  const [active, setActive] = useState("")
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id)
          }
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    )
    for (const id of headings) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [headings])
  return active
}

function headingToId(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

export function LessonRenderer({ lesson, exercises = [], courseId = "comp1016", lessonSlug = "", nextSlug, prevSlug }: Props) {
  const headings = lesson.sections
    .filter((s): s is ContentSection & { type: "heading"; text: string } => s.type === "heading" && s.level === 2)
    .map((s) => s.text)
  const headingIds = headings.map(headingToId)
  const activeHeading = useActiveHeading(headingIds)

  return (
    <>
      <div className="sticky top-14 z-40 border-b border-border/50 bg-background/90 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <Link
            href={`/learn/${courseId}`}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-medium tracking-widest uppercase text-muted-foreground">{lesson.lectureNumber}</p>
            <p className="text-xs font-medium truncate">{lesson.title}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-8 max-w-5xl mx-auto px-6 py-16 md:py-24">
        <article className="min-w-0 flex-1 max-w-3xl">
          <header className="mb-12">
            <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4">
              {lesson.lectureNumber}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              {lesson.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground uppercase tracking-widest">{lesson.unit}</p>

            {lesson.learningObjectives.length > 0 && (
              <div className="mt-8 border-l-2 border-foreground pl-5 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  You will learn
                </p>
                <ul className="space-y-2 text-sm text-foreground/80">
                  {lesson.learningObjectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-1.5 size-1.5 rounded-full bg-foreground shrink-0" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </header>

          <div className="space-y-2">
            {lesson.sections.map((section, idx) => (
              <FadeIn key={idx} delay={Math.min(idx * 50, 300)}>
                <SectionRenderer section={section} exercises={exercises} lessonSlug={lessonSlug} />
              </FadeIn>
            ))}
          </div>

          <nav className="mt-16 flex items-center justify-between border-t border-border/50 pt-8">
            {prevSlug ? (
              <Link
                href={`/learn/${courseId}/${prevSlug}`}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Link>
            ) : (
              <div />
            )}
            {nextSlug ? (
              <Link
                href={`/learn/${courseId}/${nextSlug}`}
                className="flex items-center gap-1.5 text-sm font-medium text-foreground hover:opacity-70 transition-opacity"
              >
                Next
                <ChevronRight className="size-4" />
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </article>

        {headings.length > 2 && (
          <aside className="hidden lg:block w-56 shrink-0">
            <nav className="sticky top-24 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">On this page</p>
              {headings.map((heading, i) => {
                const id = headingIds[i]
                const isActive = activeHeading === id
                return (
                  <a
                    key={id}
                    href={`#${id}`}
                    className={`block text-xs py-1.5 pl-3 border-l transition-colors ${
                      isActive
                        ? "border-foreground text-foreground font-medium"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {heading}
                  </a>
                )
              })}
            </nav>
          </aside>
        )}
      </div>
    </>
  )
}

function SectionRenderer({ section, exercises = [], lessonSlug = "" }: { section: ContentSection; exercises?: ExerciseDefinition[]; lessonSlug?: string }) {
  switch (section.type) {
    case "heading": {
      const id = headingToId(section.text)
      const Tag = section.level === 3 ? "h3" : section.level === 4 ? "h4" : "h2"
      const cls = section.level === 3
        ? "mt-10 mb-3 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight"
        : section.level === 4
        ? "mt-8 mb-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight"
        : "mt-12 mb-4 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight"
      return <Tag id={id} className={cls}>{section.text}</Tag>
    }

    case "prose":
      return <FormattedText content={section.content} className="text-[15px] leading-relaxed text-foreground/80" />

    case "definition":
      return (
        <DefinitionBox
          term={section.term}
          content={section.content}
          examples={section.examples}
        />
      )

    case "formula":
      if (!section.asciimath) return null
      return (
        <FormulaBlock
          asciimath={section.asciimath}
          label={section.label ?? ""}
          plainEnglish={section.plainEnglish ?? ""}
          variables={section.variables}
        />
      )

    case "callout":
      return (
        <CalloutBox
          variant={section.variant}
          title={section.title}
          content={section.content}
        />
      )

    case "example":
      return (
        <div className="my-6 border border-border/50 px-5 py-4">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{section.title}</h4>
          <ol className="mt-3 space-y-3">
            {section.steps.map((step, i) => (
              <li key={i} className="text-sm leading-relaxed">
                <span className="font-medium">{step.label}:</span>{" "}
                <FormattedText content={step.content} className="text-sm text-foreground/80" inline />
                {step.formula && (
                  <span className="mt-1 block text-sm text-muted-foreground">
                    <StepFormula formula={step.formula} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      )

    case "table":
      return (
        <div className="my-6 overflow-x-auto border border-border/50">
          {section.title && (
            <p className="border-b border-border/50 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{section.title}</p>
          )}
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                {section.headers.map((h, i) => (
                  <th key={i} className="px-5 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-widest">
                    <FormattedText content={h} inline className="font-inherit" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((row, ri) => (
                <tr key={ri} className="border-b border-border/50 last:border-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-5 py-3 text-sm">
                      <FormattedText content={cell} inline className="text-inherit" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {section.caption && (
            <p className="border-t border-border/50 px-5 py-3 text-xs text-muted-foreground">{section.caption}</p>
          )}
        </div>
      )

    case "chart":
      return (
        <ErrorBoundary>
          <LazyChart
            chartType={section.chartType}
            config={section.config}
            caption={section.caption}
          />
        </ErrorBoundary>
      )

    case "interactive":
      return (
        <InteractiveToolRenderer
          toolType={section.toolType}
          caption={section.caption}
          config={section.config}
        />
      )

    case "exercise-ref":
      return (
        <ExerciseSection
          exerciseId={section.exerciseId}
          prompt={section.prompt}
          exercises={exercises}
          lessonSlug={lessonSlug}
        />
      )

    case "mini-exercise":
      return (
        <MiniExercise
          question={section.question}
          options={section.options}
          correctIndex={section.correctIndex}
          explanation={section.explanation}
          lessonSlug={lessonSlug}
          exerciseId={section.exerciseId}
        />
      )

    case "formula-playground":
      return (
        <FormulaPlayground
          template={section.template}
          variables={section.variables}
          label={section.label}
        />
      )

    default:
      return null
  }
}
