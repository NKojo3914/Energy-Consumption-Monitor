"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"

const linkClass = "hover:text-emerald-300 transition-colors"

export function TopNav() {
  const { user, initialLoading, logout } = useAuth()
  const router = useRouter()

  return (
    <nav className="w-full bg-gradient-to-r from-blue-900 to-emerald-700 text-white px-6 py-3 min-h-12 flex items-center justify-end shadow-md z-50">
      {/* Render nothing until the stored session has been checked, so the
          signed-out links don't flash for a signed-in user. */}
      {!initialLoading && (
        <div className="flex gap-4 items-center text-base">
          {user ? (
            <>
              <span className="text-white/80">
                Signed in as <span className="font-medium text-white">{user.name || user.email}</span>
              </span>
              <Link href="/" className={linkClass}>Dashboard</Link>
              <button
                type="button"
                className={linkClass}
                onClick={() => {
                  logout()
                  router.push("/login")
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={linkClass}>Login</Link>
              <Link href="/register" className={linkClass}>Register</Link>
              <Link href="/forgot-password" className={linkClass}>Forgot Password?</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
