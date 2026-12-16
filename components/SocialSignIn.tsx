"use client"

import { useEffect, useState } from "react"
import { getProviders, signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"

const BUTTONS = [
  { id: "google", label: "Continue with Google" },
  { id: "github", label: "Continue with GitHub" },
]

// Shows social sign-in buttons only for providers configured in NextAuth,
// so the login page doesn't offer buttons that can't work.
export default function SocialSignIn() {
  const [available, setAvailable] = useState<string[]>([])

  useEffect(() => {
    getProviders()
      .then((providers) => setAvailable(Object.keys(providers ?? {})))
      .catch(() => setAvailable([]))
  }, [])

  const buttons = BUTTONS.filter((b) => available.includes(b.id))
  if (buttons.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      {buttons.map((b) => (
        <Button key={b.id} type="button" variant="outline" className="w-full" onClick={() => signIn(b.id)}>
          {b.label}
        </Button>
      ))}
    </div>
  )
}
