import type { Metadata } from "next"
import { BusinessDashboard } from "@/components/playground/founder-demo/business-dashboard"

export const metadata: Metadata = { title: "Business dashboard" }

export default function FounderPage() {
  return <BusinessDashboard />
}
