"use client"

import { TOPICS, DIFFICULTIES } from "./quiz-config"
import { BookOpen, Zap, Trophy } from "lucide-react"

interface Props {
  selectedTopics: string[]
  toggleTopic: (id: string) => void
  toggleCategory: (cat: string) => void
  difficulty: 1 | 2 | 3
  setDifficulty: (d: 1 | 2 | 3) => void
  loading: boolean
  error: string
  onGenerate: () => void
}

const categories = [...new Set(TOPICS.map((t) => t.category))]

const categoryIcons: Record<string, React.ReactNode> = {
  Probability: <BookOpen className="h-4 w-4" />,
  Inference: <Zap className="h-4 w-4" />,
  Regression: <Trophy className="h-4 w-4" />,
}

const difficultyMeta: Record<number, { desc: string; color: string }> = {
  1: { desc: "Build foundations", color: "text-emerald-500" },
  2: { desc: "Apply concepts", color: "text-amber-500" },
  3: { desc: "Master challenges", color: "text-rose-500" },
}

export function QuizSetup({
  selectedTopics, toggleTopic, toggleCategory,
  difficulty, setDifficulty,
  loading, error, onGenerate,
}: Props) {
  const totalSelected = selectedTopics.length

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      {/* Header */}
      <div className="mb-12">
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-3">Practice</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold tracking-tight">
          Quiz
        </h1>
        <p className="mt-3 text-muted-foreground">Pick topics, set difficulty, and test yourself.</p>
      </div>

      <div className="space-y-12">
        {/* Topics */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Topics</h2>
            {totalSelected > 0 && (
              <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                {totalSelected} selected
              </span>
            )}
          </div>

          <div className="space-y-3">
            {categories.map((cat) => {
              const catTopics = TOPICS.filter((t) => t.category === cat)
              const sel = catTopics.filter((t) => selectedTopics.includes(t.id)).length
              const allSelected = sel === catTopics.length
              const someSelected = sel > 0 && !allSelected

              return (
                <div key={cat} className={`rounded-xl border transition-colors ${
                  allSelected ? "border-foreground/20 bg-foreground/[0.02]"
                  : someSelected ? "border-foreground/10 bg-foreground/[0.01]"
                  : "border-border/60 hover:border-border"
                }`}>
                  {/* Category header */}
                  <button
                    onClick={() => toggleCategory(cat)}
                    className="flex items-center gap-3 w-full text-left px-4 py-3"
                  >
                    <div className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                      allSelected ? "bg-foreground border-foreground text-background"
                      : someSelected ? "bg-foreground/20 border-foreground/40 text-foreground"
                      : "border-muted-foreground/30"
                    }`}>
                      {allSelected ? "✓" : someSelected ? "−" : ""}
                    </div>
                    <span className={`transition-colors ${categoryIcons[cat] || ""}`} />
                    <span className="font-medium text-sm">{cat}</span>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {sel}/{catTopics.length}
                    </span>
                  </button>

                  {/* Topic pills */}
                  <div className="px-4 pb-3 flex flex-wrap gap-1.5">
                    {catTopics.map((t) => {
                      const active = selectedTopics.includes(t.id)
                      return (
                        <button
                          key={t.id}
                          onClick={() => toggleTopic(t.id)}
                          role="checkbox"
                          aria-checked={active}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                            active
                              ? "bg-foreground text-background shadow-sm"
                              : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          {t.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <h2 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground mb-5">Difficulty</h2>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((d) => {
              const active = difficulty === d.value
              const meta = difficultyMeta[d.value]
              return (
                <button
                  key={d.value}
                  onClick={() => setDifficulty(d.value as 1 | 2 | 3)}
                  role="radio"
                  aria-checked={active}
                  className={`relative rounded-xl border p-4 text-center transition-all ${
                    active
                      ? "border-foreground bg-foreground text-background shadow-md scale-[1.02]"
                      : "border-border hover:border-foreground/20 hover:bg-muted/50"
                  }`}
                >
                  <span className={`font-semibold text-sm block ${active ? "" : meta.color}`}>{d.label}</span>
                  <span className={`text-[11px] block mt-1 ${active ? "text-background/70" : "text-muted-foreground"}`}>
                    {meta.desc}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className={`rounded-xl border px-4 py-3 text-sm ${
            error.startsWith("Warning")
              ? "border-yellow-500/30 bg-yellow-500/5 text-yellow-600 dark:text-yellow-400"
              : "border-destructive/30 bg-destructive/5 text-destructive"
          }`}>
            {error}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={onGenerate}
          disabled={loading || totalSelected === 0}
          className="w-full rounded-xl bg-foreground px-6 py-4 text-sm font-semibold text-background hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg hover:shadow-xl active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating...
            </span>
          ) : totalSelected === 0 ? (
            "Select topics to start"
          ) : (
            `Start Quiz · ${totalSelected} topic${totalSelected !== 1 ? "s" : ""}`
          )}
        </button>
      </div>
    </div>
  )
}
