import type { Metadata } from "next"
import { MedTechDashboard } from "@/components/playground/medtech-dashboard"

export const metadata: Metadata = { title: "MedTech founder workspace" }

export default function FounderPage() {
  return <MedTechDashboard />
}
