import type { Metadata } from "next"
import { WorkspaceSettings } from "@/components/playground/workspace-settings"

export const metadata: Metadata = { title: "Settings" }

export default function TesterSettingsPage() {
  return <WorkspaceSettings workspace="tester" />
}
