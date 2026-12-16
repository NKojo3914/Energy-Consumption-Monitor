"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import SocialSignIn from "@/components/SocialSignIn"
import { AuthCard, FormMessage } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

function getPasswordStrength(pw: string) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[a-z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

const STRENGTH_LABELS = ["Too short", "Weak", "Weak", "Fair", "Good", "Strong"]

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { register, loading, error: authError } = useAuth()
  const router = useRouter()
  const strength = getPasswordStrength(password)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return setError("Please enter your name.")
    if (password.length < 8) return setError("Use at least 8 characters for your password.")
    if (password !== confirmPassword) return setError("The two passwords don't match.")
    if (!agreed) return setError("Please accept the terms to continue.")
    setSubmitted(true)
    const ok = await register(email, name.trim(), password)
    if (ok) {
      setSuccess(true)
      setTimeout(() => router.push("/login"), 2000)
    }
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start tracking your home's energy in a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleRegister} className="space-y-4">
        {error && <FormMessage tone="error">{error}</FormMessage>}
        {!error && submitted && !loading && !success && (
          <FormMessage tone="error">{authError || "We couldn't create your account. Please try again."}</FormMessage>
        )}
        {success && <FormMessage tone="success">Account created. Taking you to sign in…</FormMessage>}
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="password-strength"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {password && (
            <div id="password-strength" className="flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      i <= strength ? (strength >= 4 ? "bg-success" : strength >= 3 ? "bg-warning" : "bg-destructive") : "bg-secondary",
                    )}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-xs text-muted-foreground">{STRENGTH_LABELS[strength]}</span>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input
            id="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        <div className="flex items-start gap-2">
          <Checkbox id="agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5" />
          <Label htmlFor="agree" className="text-sm font-normal leading-snug text-muted-foreground">
            I agree to the terms and conditions
          </Label>
        </div>
        <Button type="submit" className="w-full" disabled={loading || success}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Creating account…" : "Create account"}
        </Button>
        <SocialSignIn />
      </form>
    </AuthCard>
  )
}
