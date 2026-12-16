import Link from "next/link"
import { AuthCard, FormMessage } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"

export default function AuthErrorPage() {
  return (
    <AuthCard title="Sign-in problem">
      <div className="space-y-4">
        <FormMessage tone="error">Something went wrong while signing you in. Please try again.</FormMessage>
        <Button asChild className="w-full">
          <Link href="/login">Back to sign in</Link>
        </Button>
      </div>
    </AuthCard>
  )
}
