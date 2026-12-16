"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Header } from "./header"
import { Sidebar } from "./sidebar"
import { isPublicPath } from "@/components/AppAuthGuard"
import { useAuth } from "@/hooks/use-auth"

// One frame for every signed-in page: sidebar on desktop, a single sticky
// header, and a width-capped content area. Auth pages render on their own.
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { user } = useAuth()
  if (isPublicPath(pathname)) return <>{children}</>
  // Signed out on a private page: AppAuthGuard is already redirecting.
  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-60">
        <Header />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
