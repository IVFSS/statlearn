"use client"

import { FileText } from "lucide-react"
import { FormattedText } from "@/components/content/formatted-text"

interface Props {
  question: string
  value: string
  onAnswer: (val: string) => void
}

export function WorkShowingQuestion({ question, value, onAnswer }: Props) {
  return (
    <div className="space-y-4">
      <FormattedText content={question} className="text-sm leading-relaxed text-foreground/85" />

      <div className="rounded-xl border bg-card p-1">
        <div className="flex items-center gap-2 px-3 py-2 border-b">
          <FileText className="size-4 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Show your work</span>
        </div>
        <label htmlFor="work-showing-textarea" className="sr-only">Show your work</label>
        <textarea
          id="work-showing-textarea"
          placeholder={"Show your step-by-step solution here...\n\nExample:\n1. State the formula\n2. Substitute values\n3. Compute the result\n4. Interpret the answer"}
          value={value}
          onChange={(e) => onAnswer(e.target.value)}
          rows={8}
          className="w-full resize-y rounded-lg bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary min-h-[200px] font-mono"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Write out your full solution. After submission, compare your work with the model answer.
      </p>
    </div>
  )
}
