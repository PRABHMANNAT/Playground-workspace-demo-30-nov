"use server"

import { redirect } from "next/navigation"
import { createLocalDemoSession } from "@/lib/playground/local-demo"
import { safeReturnPath, workspaceForPath, workspaceHome } from "@/lib/playground/routes"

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
