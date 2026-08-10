"use client"

import { usePathname } from "next/navigation"

export function useIsActive() {
  const pathname = usePathname()

  return (href: string) => {
    if (href === "/learn/comp1016") {
      return pathname.startsWith("/learn/comp1016")
    }
    return pathname === href || pathname.startsWith(href + "/")
  }
}
