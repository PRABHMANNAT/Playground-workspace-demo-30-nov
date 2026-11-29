import type { Metadata } from "next"
import { Suspense } from "react"
import { AISandbox } from "@/components/playground/founder-demo/ai-sandbox"
import { PageHeading } from "@/components/playground/founder-demo/ui"

export const metadata: Metadata = { title: "Sherlock Sandbox" }
export default function SandboxPage() {
  return (
    <Suspense fallback={<PageHeading title="Sherlock Sandbox" description="Try an assumption with a sample customer." />}>
      <AISandbox />
    </Suspense>
  )
}
