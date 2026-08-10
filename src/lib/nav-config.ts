import { BookOpen, FlaskConical, Brain, LayoutDashboard } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/learn/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/learn/comp1016", label: "Lectures", icon: BookOpen },
  { href: "/learn/tools/lab", label: "Lab", icon: FlaskConical },
  { href: "/learn/quiz", label: "Practice", icon: Brain },
]
