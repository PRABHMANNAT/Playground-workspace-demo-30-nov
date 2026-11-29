import type { ReactNode } from "react"
import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { getWorkspaceSession } from "@/lib/playground/session"

export default async function TesterLayout({ children }: { children: ReactNode }) {
  const session = await getWorkspaceSession()
  return <PlaygroundWorkspace workspace="tester" signedIn={Boolean(session)}>{children}</PlaygroundWorkspace>
}
