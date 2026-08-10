import type { ReactNode } from "react"

interface Props {
  sidebar?: ReactNode
  rightPanel?: ReactNode
  children: ReactNode
}

export function ThreeColumnShell({ sidebar, rightPanel, children }: Props) {
  return (
    <div className="flex min-h-[calc(100vh-2.5rem)]">
      {sidebar && (
        <aside className="hidden w-64 shrink-0 border-r bg-sidebar lg:block">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
            {sidebar}
          </div>
        </aside>
      )}
      <main className="flex-1 min-w-0">{children}</main>
      {rightPanel && (
        <aside className="hidden w-72 shrink-0 border-l bg-sidebar/50 xl:block">
          {rightPanel}
        </aside>
      )}
    </div>
  )
}