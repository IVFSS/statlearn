"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [studentId, setStudentId] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, studentId }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Registration failed")
        setLoading(false)
        return
      }

      router.push("/auth/login?registered=true")
    } catch {
      setError("Something went wrong")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight mb-2">
          Create account
        </h1>
        <p className="text-sm text-muted-foreground mb-8">
          Join to track your progress
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="text-xs font-medium uppercase tracking-widest text-muted-foreground block mb-2">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-border/50 px-4 py-3 text-sm bg-background outline-none focus:ring-2 focus:ring-foreground/20"
              placeholder="Your name (optional)"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-xs font-medium uppercase tracking-widest text-muted-foreground block mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-border/50 px-4 py-3 text-sm bg-background outline-none focus:ring-2 focus:ring-foreground/20"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="student-id" className="text-xs font-medium uppercase tracking-widest text-muted-foreground block mb-2">
              Student ID
            </label>
            <input
              id="student-id"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full border border-border/50 px-4 py-3 text-sm bg-background outline-none focus:ring-2 focus:ring-foreground/20"
              placeholder="Optional"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-xs font-medium uppercase tracking-widest text-muted-foreground block mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-border/50 px-4 py-3 text-sm bg-background outline-none focus:ring-2 focus:ring-foreground/20"
              placeholder="Min. 8 characters"
            />
          </div>

          <div>
            <label htmlFor="confirm-password" className="text-xs font-medium uppercase tracking-widest text-muted-foreground block mb-2">
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full border border-border/50 px-4 py-3 text-sm bg-background outline-none focus:ring-2 focus:ring-foreground/20"
              placeholder="Repeat your password"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-foreground text-background px-6 py-3 text-sm font-medium uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-foreground hover:opacity-70 transition-opacity">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
