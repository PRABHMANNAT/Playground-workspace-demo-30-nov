import type { Metadata } from "next"
import { Suspense } from "react"
import { ValidationCampaigns } from "@/components/playground/founder-demo/validation-campaigns"
import { PageHeading } from "@/components/playground/founder-demo/ui"

export const metadata: Metadata = { title: "Validation campaigns" }

export default function CampaignsPage() {
  return (
    <Suspense fallback={<PageHeading title="Validation campaigns" description="Create an experiment and review its responses." />}>
      <ValidationCampaigns />
    </Suspense>
  )
}
