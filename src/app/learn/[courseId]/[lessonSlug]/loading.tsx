export default function LessonLoading() {
  return (
    <div className="mx-auto max-w-3xl px-8 py-10 animate-pulse">
      <div className="mb-10">
        <div className="h-4 w-48 rounded bg-muted" />
        <div className="mt-3 h-8 w-3/4 rounded bg-muted" />
        <div className="mt-4 rounded-lg border bg-card p-4">
          <div className="h-3 w-32 rounded bg-muted" />
          <div className="mt-2 space-y-1.5">
            <div className="h-3 w-full rounded bg-muted" />
            <div className="h-3 w-5/6 rounded bg-muted" />
            <div className="h-3 w-4/6 rounded bg-muted" />
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="h-6 w-1/3 rounded bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-5/6 rounded bg-muted" />
        </div>
        <div className="rounded-lg border bg-card p-5">
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="mt-2 h-3 w-full rounded bg-muted" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-3/4 rounded bg-muted" />
        </div>
      </div>
    </div>
  )
}
