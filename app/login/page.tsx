import type { Metadata } from "next"
import { AuthPreview } from "@/components/playground/auth-preview"
import { getPreviewSession } from "@/lib/playground/preview-session"
import { firstParam, safeReturnPath, workspaceForPath } from "@/lib/playground/routes"

export const metadata: Metadata = { title: "Sign in" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[]; workspace?: string | string[]; next?: string | string[] }>
}) {
  const [params, session] = await Promise.all([searchParams, getPreviewSession()])
  const next = safeReturnPath(firstParam(params.next))
  const requestedWorkspace = firstParam(params.workspace)
  const workspace = requestedWorkspace === "tester" || requestedWorkspace === "founder"
    ? requestedWorkspace
    : workspaceForPath(next)

  const mode = firstParam(params.mode) === "signup" ? "signup" : "signin"
  return <AuthPreview key={mode + workspace} mode={mode} initialWorkspace={workspace} returnPath={next} signedInWorkspace={session?.role} />
}
