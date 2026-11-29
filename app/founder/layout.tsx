import type { ReactNode } from "react"
import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { getWorkspaceSession } from "@/lib/playground/session"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export default async function FounderLayout({ children }: { children: ReactNode }) {
  const session = await getWorkspaceSession()
  return <PlaygroundWorkspace workspace="founder" signedIn={Boolean(session)} showStudies={isSupabaseConfigured()}>{children}</PlaygroundWorkspace>
}
