import type { Metadata } from "next"
import { Suspense } from "react"
import { PilotRecruitment } from "@/components/playground/founder-demo/pilot-recruitment"
import { PageHeading } from "@/components/playground/founder-demo/ui"

export const metadata: Metadata = { title: "Pilot recruitment" }
export default function PilotsPage() {
  return (
    <Suspense fallback={<PageHeading title="Pilot recruitment" description="Find sample prospects who fit your audience." />}>
      <PilotRecruitment />
    </Suspense>
  )
}
