import type { Metadata } from "next"
import { specialists } from "@/lib/playground/founder-demo-fixtures"
import { MedTechDashboard } from "@/components/playground/medtech-dashboard"

export const metadata: Metadata = { title: "MedTech connections" }
export default async function ConnectionsPage({ searchParams }: { searchParams: Promise<{ expert?: string }> }) {
  const { expert } = await searchParams
  const specialist = specialists.find(({ role }) => role === expert)
  return <MedTechDashboard key={expert} initialSpecialist={specialist} />
}
