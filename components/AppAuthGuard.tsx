"use client"
import { useAuth } from "@/hooks/use-auth"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"

// Pages reachable without logging in (reset and verify links arrive by email).
const PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/reset-password", "/verify-email", "/auth/error"]

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname.startsWith(p))
}

export default function AppAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, initialLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Only redirect if not on an auth page
    if (!initialLoading && !user && !isPublicPath(pathname)) {
      router.push("/login")
    }
  }, [user, initialLoading, router, pathname])

  if (initialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-live="polite">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
        <span className="sr-only">Loading</span>
      </div>
    )
  }

  return <>{children}</>
}
