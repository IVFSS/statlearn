interface Props {
  term: string
  content: string
  examples?: string[]
}

export function DefinitionBox({ term, content, examples }: Props) {
  return (
    <div className="my-6 border border-border/50 px-5 py-4">
      <h4 className="font-[family-name:var(--font-display)] text-sm font-bold">{term}</h4>
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">{content}</p>
      {examples && examples.length > 0 && (
        <div className="mt-4 space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Examples</p>
          <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
            {examples.map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
