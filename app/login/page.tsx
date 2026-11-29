import { redirect } from "next/navigation"
import { firstParam, isPlaygroundWorkspacePath, safeReturnPath, workspaceHome } from "@/lib/playground/routes"

export default async function FormerLoginPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[]; workspace?: string | string[] }>
}) {
  const params = await searchParams
  const next = safeReturnPath(firstParam(params.next))
  if (next && isPlaygroundWorkspacePath(next)) redirect(next)
  redirect(firstParam(params.workspace) === "tester" ? workspaceHome.tester : workspaceHome.founder)
}
