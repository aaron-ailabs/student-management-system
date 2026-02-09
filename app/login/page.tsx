"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Shield, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [setupDone, setSetupDone] = useState(false)
  const [setupLoading, setSetupLoading] = useState(true)

  React.useEffect(() => {
    // Run setup on mount and wait for it
    async function runSetup() {
      try {
        console.log("[v0] Running setup...")
        const res = await fetch("/api/setup", { method: "POST" })
        const data = await res.json()
        console.log("[v0] Setup response:", data)
      } catch (err) {
        console.error("[v0] Setup error:", err)
      } finally {
        setSetupLoading(false)
        setSetupDone(true)
      }
    }

    runSetup()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Login failed")
        console.log("[v0] Login failed:", data)
        return
      }

      console.log("[v0] Login successful, redirecting to dashboard")
      // Small delay to ensure cookie is set
      await new Promise((resolve) => setTimeout(resolve, 100))
      router.push("/dashboard")
    } catch (err) {
      console.error("[v0] Login error:", err)
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm border-border bg-card">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-xl text-foreground">
            ISMS Admin Portal
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Sign in to manage student records
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@isms.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="border-input bg-secondary text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-foreground">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="border-input bg-secondary text-foreground placeholder:text-muted-foreground"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={loading || setupLoading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {setupLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Initializing...
                </>
              ) : loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
          <div className="mt-4 rounded-lg border border-border bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Demo credentials:</span>
              <br />
              Admin: admin@isms.edu / admin123
              <br />
              Staff: staff@isms.edu / staff123
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
