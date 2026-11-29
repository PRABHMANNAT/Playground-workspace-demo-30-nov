import type { Metadata } from "next"
import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { WorkspaceSettings } from "@/components/playground/workspace-settings"
import { getWorkspaceSession } from "@/lib/playground/session"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
  const session = await getWorkspaceSession()
  return (
    <PlaygroundWorkspace workspace="founder" signedIn={Boolean(session)} showStudies={isSupabaseConfigured()}>
      <WorkspaceSettings workspace="founder" />
    </PlaygroundWorkspace>
  )
}
