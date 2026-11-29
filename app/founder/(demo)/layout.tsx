import type { ReactNode } from "react"
import { FounderDemoWorkspace } from "@/components/playground/founder-demo/workspace"

export default function FounderDemoLayout({ children }: { children: ReactNode }) {
  return <FounderDemoWorkspace>{children}</FounderDemoWorkspace>
}
