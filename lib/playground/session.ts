import "server-only"
import { cache } from "react"
import { getSessionUser } from "@/lib/auth"
export const getWorkspaceSession = cache(async () => {
  const user = await getSessionUser()
  if (user) return { kind: "supabase" as const, user, email: user.email }
  return null
})
