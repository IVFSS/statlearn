import Link from "next/link"

export default function NotFound() {
  return (
    <main className="min-h-[calc(100vh-2.5rem)] flex items-center justify-center px-6">
      <div className="text-center">
        <p className="font-[family-name:var(--font-display)] text-7xl font-semibold text-muted-foreground/20">404</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-sm font-medium text-foreground bg-foreground/5 px-4 py-2 rounded hover:bg-foreground/10 transition-colors"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}
