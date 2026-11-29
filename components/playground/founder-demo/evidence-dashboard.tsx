"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, FileSearch } from "lucide-react"
import { evidenceFor, formatRate, percent, productMetrics, type EvidenceSource } from "@/lib/playground/founder-demo"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { EmptyState, EvidenceRows, FilterButtons, MetricStrip, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import { WorkspaceViews } from "./workspace-views"
import styles from "./founder-demo.module.css"

const filters = [
  { id: "all", label: "All evidence" },
  { id: "campaign", label: "Campaigns" },
  { id: "simulation", label: "Sandbox" },
  { id: "pilot", label: "Pilots" },
] as const

function ConversionBar({ title, value, total, label }: { title: string; value: number; total: number; label: string }) {
  const rate = percent(value, total)
  return (
    <div className={styles.conversion}>
      <div><h3>{title}</h3><strong>{formatRate(rate)}</strong></div>
      <div className={styles.barTrack} aria-hidden="true"><div style={{ width: (rate ?? 0) + "%" }} /></div>
      <p>{label}</p>
    </div>
  )
}

export function EvidenceDashboard() {
  const { product } = useFounderDemo()
  const [filter, setFilter] = useState<EvidenceSource | "all">("all")
  const metrics = productMetrics(product)
  const evidence = evidenceFor(product)
  const visible = filter === "all" ? evidence : evidence.filter(({ source }) => source === filter)

  return (
    <>
      <PageHeading title="Product evidence" description="See what people did, what they said and who committed to a pilot." />
      <WorkspaceViews />
      <MetricStrip metrics={metrics} />
      <div className={styles.evidenceLayout}>
        <section className={styles.panel} aria-label="Demand and conversion">
          <SectionHeading title="Demand and conversion" />
          <div className={styles.conversions}>
            <ConversionBar title="Campaign interest" value={metrics.interested} total={metrics.reached} label={`${metrics.interested} interested of ${metrics.reached} reached`} />
            <ConversionBar title="Pilot conversion" value={metrics.confirmed} total={metrics.invited} label={`${metrics.confirmed} confirmed of ${metrics.invited} invited`} />
          </div>
          <p className={styles.muted}>Conversion is calculated from campaign responses and demo pilot invites.</p>
          <Link className={styles.textButton} href={routes.campaigns}>Review campaigns <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
        <section className={styles.panel} aria-label="Evidence log">
          <SectionHeading title="Evidence log" description={`Sample records for ${product.name}`} />
          <FilterButtons options={filters} active={filter} select={setFilter} label="Evidence source" />
          <p className={styles.resultCount} role="status">{visible.length} {visible.length === 1 ? "record" : "records"}</p>
          {visible.length
            ? <EvidenceRows records={visible} />
            : <EmptyState title="No evidence in this view" description="Run a simulation, add campaign responses or record a pilot step to populate this log." icon={FileSearch} />}
        </section>
      </div>
    </>
  )
}
