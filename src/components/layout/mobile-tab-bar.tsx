"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { useIsActive } from "@/hooks/use-is-active"
import { NAV_ITEMS } from "@/lib/nav-config"

export function MobileTabBar() {
  const isActive = useIsActive()
  const pathname = usePathname()
  const [user, setUser] = useState<{ name?: string | null } | null>(null)

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setUser(data.user)
      })
      .catch(() => {})
  }, [])

  if (pathname === "/" || pathname.startsWith("/auth") || !user) return null

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 border-t bg-background/95 backdrop-blur md:hidden">
      <div className="flex items-center justify-around py-2">
        {NAV_ITEMS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-md text-[10px] font-medium transition-colors ${
              isActive(tab.href)
                ? "text-primary"
                : "text-muted-foreground"
            }`}
          >
            <tab.icon className="size-5" />
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
