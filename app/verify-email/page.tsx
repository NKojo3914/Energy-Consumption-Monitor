"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { AuthCard, FormMessage } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"
import { BACKEND_URL } from "@/lib/config"

export default function VerifyEmailPage() {
  const [status, setStatus] = useState<"pending" | "success" | "error">("pending")
  const token = useSearchParams().get("token")

  useEffect(() => {
    if (!token) {
      setStatus("error")
      return
    }
    fetch(`${BACKEND_URL}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => setStatus(res.ok ? "success" : "error"))
      .catch(() => setStatus("error"))
  }, [token])

  return (
    <AuthCard title="Verify your email">
      <div className="space-y-4">
        {status === "pending" && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking your link…
          </p>
        )}
        {status === "success" && <FormMessage tone="success">Your email is verified.</FormMessage>}
        {status === "error" && <FormMessage tone="error">This verification link is invalid or has expired.</FormMessage>}
        {status !== "pending" && (
          <Button asChild className="w-full">
            <Link href="/login">Go to sign in</Link>
          </Button>
        )}
      </div>
    </AuthCard>
  )
}
