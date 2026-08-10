"use client"

import Link from "next/link"
import { useState, useEffect } from "react"

export function Footer() {
  const [user, setUser] = useState<{ name?: string | null } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setUser(data.user)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <footer className="border-t border-border py-8 mt-auto">
      <div className="mx-auto max-w-6xl px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-muted-foreground">
          StatLearn — Built for COMP1016
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          {!loading && !user && (
            <>
              <Link href="/auth/login" className="hover:text-foreground transition-colors">Sign In</Link>
              <Link href="/auth/register" className="hover:text-foreground transition-colors">Register</Link>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}