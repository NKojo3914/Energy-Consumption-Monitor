"use client"

import { useEffect, useState } from "react"
import { getProviders, signIn } from "next-auth/react"

const BUTTONS = [
  {
    id: "google",
    label: "Continue with Google",
    className:
      "w-full bg-gradient-to-r from-pink-500 via-cyan-400 to-emerald-400 hover:from-pink-600 hover:to-emerald-500 text-slate-900 font-bold py-2 rounded-xl shadow-md border-2 border-cyan-400/40 hover:scale-[1.02] focus:ring-2 focus:ring-emerald-400 transition-all duration-200",
  },
  {
    id: "github",
    label: "Continue with GitHub",
    className:
      "w-full bg-gradient-to-r from-gray-800 via-gray-900 to-cyan-400 hover:from-gray-900 hover:to-emerald-500 text-cyan-100 font-bold py-2 rounded-xl shadow-md border-2 border-cyan-400/40 hover:scale-[1.02] focus:ring-2 focus:ring-emerald-400 transition-all duration-200",
  },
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
    <div className="flex flex-col gap-2 mt-4">
      {buttons.map((b) => (
        <button key={b.id} type="button" className={b.className} onClick={() => signIn(b.id)}>
          {b.label}
        </button>
      ))}
    </div>
  )
}
