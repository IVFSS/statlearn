"use client"

import Link from "next/link"
import { useState, useEffect, useRef, useCallback } from "react"
import { LogOut, Menu, X } from "lucide-react"
import { signOut } from "next-auth/react"
import { ThemeToggle } from "./theme-toggle"
import { StreakBar } from "@/components/gamification/streak-bar"
import { useIsActive } from "@/hooks/use-is-active"
import { NAV_ITEMS } from "@/lib/nav-config"

export function Navbar() {
  const [user, setUser] = useState<{ name?: string | null; email?: string | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const isActive = useIsActive()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setUser(data.user)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  useEffect(() => {
    if (!mobileOpen) return
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMobile()
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") closeMobile()
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [mobileOpen, closeMobile])

  if (isActive("/auth")) return null

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between px-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/" className="font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-widest">
            StatLearn
          </Link>

          {!loading && user && (
            <nav className="hidden md:flex items-center gap-6">
              {NAV_ITEMS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-medium uppercase tracking-widest transition-colors ${
                    isActive(link.href)
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!loading && user && <StreakBar />}
          <ThemeToggle />
          {loading ? (
            <div className="hidden md:block w-20 h-4 bg-muted animate-pulse rounded" />
          ) : user ? (
            <div className="hidden md:flex items-center gap-3">
              <span className="text-xs text-muted-foreground truncate max-w-[120px]">
                {user.name || user.email}
              </span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="hidden md:block text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div ref={menuRef} className="md:hidden border-t border-border/50 bg-background">
          <nav className="flex flex-col px-6 py-4 gap-4">
            {user && NAV_ITEMS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMobile}
                className={`text-sm font-medium uppercase tracking-widest transition-colors ${
                  isActive(link.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link
                href="/auth/login"
                onClick={closeMobile}
                className="text-sm font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign in
              </Link>
            )}
            {user && (
              <button
                type="button"
                onClick={() => { closeMobile(); signOut({ callbackUrl: "/" }) }}
                className="text-left text-sm font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
