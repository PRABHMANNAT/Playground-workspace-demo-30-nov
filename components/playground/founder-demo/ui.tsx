import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpRight, ChartNoAxesColumn, FlaskConical, UsersRound, type LucideIcon } from "lucide-react"
import { evidenceSources, formatRate, type EvidenceRecord, type EvidenceSource, type productMetrics, shortDate } from "@/lib/playground/founder-demo"
import styles from "./founder-demo.module.css"

export function PageHeading({ title, description, action, scenery }: {
  title: string
  description: string
  action?: ReactNode
  scenery?: "wildflowers" | "rail" | "winter"
}) {
  return (
    <header className={styles.pageHeading} data-enter="" data-scenery={scenery}>
      <div><h1>{title}<span aria-hidden="true">.</span></h1><p>{description}</p></div>
      {action}
    </header>
  )
}

export function SectionHeading({ title, description, action, icon: Icon }: { title: string; description?: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <header className={styles.sectionHeading}>
      <div className={styles.sectionTitle}>
        {Icon && <span className={styles.iconTile}><Icon size={18} aria-hidden="true" /></span>}
        <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      </div>
      {action}
    </header>
  )
}

export function EmptyState({ title, description, icon: Icon }: { title: string; description: string; icon: LucideIcon }) {
  return (
    <div className={styles.empty}>
      <span className={styles.iconTile}><Icon size={19} aria-hidden="true" /></span>
      <div><h3>{title}</h3><p>{description}</p></div>
    </div>
  )
}

export function MetricStrip({ metrics }: { metrics: ReturnType<typeof productMetrics> }) {
  return (
    <dl className={styles.metrics} aria-label="Product metrics">
      <div><dt>People reached</dt><dd>{metrics.reached}<small>Across demo campaigns</small></dd></div>
      <div><dt>Showed interest</dt><dd>{metrics.interested}<small>Asked for a next step</small></dd></div>
      <div><dt>Interest rate</dt><dd>{formatRate(metrics.interestRate)}<small>Interested ÷ reached</small></dd></div>
      <div><dt>Pilots confirmed</dt><dd>{metrics.confirmed}<small>Of {metrics.invited} demo {metrics.invited === 1 ? "invite" : "invites"}</small></dd></div>
    </dl>
  )
}

const evidenceIcons = {
  campaign: ChartNoAxesColumn,
  simulation: FlaskConical,
  pilot: UsersRound,
} satisfies Record<EvidenceSource, LucideIcon>

export function EvidenceRows({ records }: { records: EvidenceRecord[] }) {
  return (
    <ul>
      {records.map((record) => {
        const Icon = evidenceIcons[record.source]
        return (
          <li key={record.id} className={styles.evidenceRow}>
            <span className={styles.iconTile}><Icon size={16} aria-hidden="true" /></span>
            <div className={styles.evidenceText}>
              <p className={styles.rowMeta}>{evidenceSources[record.source]} <span aria-hidden="true">·</span> {record.context}</p>
              <h3>{record.title}</h3>
              <p>{record.detail}</p>
            </div>
            <time className={styles.rowDate} dateTime={record.at}>{shortDate(record.at)}</time>
            <Link href={record.href} className={styles.iconButton} aria-label={`Open source for ${record.title} · ${record.context}`} title="Open source">
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function FilterButtons<T extends string>({
  options, active, select, label,
}: {
  options: readonly { id: T; label: string }[]
  active: T
  select: (id: T) => void
  label: string
}) {
  return (
    <div className={styles.filters} role="group" aria-label={label}>
      {options.map(({ id, label: title }) => (
        <button key={id} type="button" aria-pressed={active === id} onClick={() => select(id)}>{title}</button>
      ))}
    </div>
  )
}
