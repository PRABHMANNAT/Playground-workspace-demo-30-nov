"use server"

import { redirect } from "next/navigation"
import { getRole, homePathForRole } from "@/lib/auth"
import { clearLocalDemoSession, createLocalDemoSession } from "@/lib/playground/local-demo"
import { clearPreviewSession, startPreviewSession } from "@/lib/playground/preview-session"
import { isPlaygroundWorkspacePath, safeReturnPath, workspaceForPath, workspaceHome } from "@/lib/playground/routes"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export async function signInToLocalDemo(_state: { error: string }, form: FormData) {
  const email = String(form.get("email") ?? "").trim()
  const password = String(form.get("password") ?? "")
  if (email.length > 254 || password.length > 200) return { error: "That email or password didn’t match." }
  const role = await createLocalDemoSession(email, password)
  if (!role) return { error: "That email or password didn’t match a local demo account." }

  const next = safeReturnPath(String(form.get("next") ?? ""))
  const isWorkspacePage = next && (/^\/(founder|tester)(?:[/?#]|$)/.test(next) || /^\/settings(?:[?#]|$)/.test(next))
  redirect(isWorkspacePage && workspaceForPath(next) === role ? next : workspaceHome[role])
}

export async function signInToPlayground(_state: { error: string }, form: FormData) {
  const email = String(form.get("email") ?? "").trim()
  const password = String(form.get("password") ?? "")
  const error = { error: "That email or password didn’t match." }
  if (!email || !password || email.length > 254 || password.length > 200) return error

  const next = safeReturnPath(String(form.get("next") ?? ""))
  const role = await startPreviewSession(email, password)
  if (role) {
    redirect(next && isPlaygroundWorkspacePath(next) && workspaceForPath(next) === role ? next : workspaceHome[role])
  }
  if (!isSupabaseConfigured()) return error

  const client = await createClient()
  const { data, error: signInError } = await client.auth.signInWithPassword({ email, password })
  if (signInError || !data.user) return error
  await clearPreviewSession()
  redirect(next ?? homePathForRole(getRole(data.user)))
}

export async function signOutOfPlayground() {
  await clearPreviewSession()
  await clearLocalDemoSession()
  if (isSupabaseConfigured()) {
    const client = await createClient()
    const { error } = await client.auth.signOut({ scope: "local" })
    if (error) throw new Error("Could not sign out. Try again.")
  }
  redirect("/")
}
