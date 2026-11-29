"use client"

import { useState } from "react"
import { Bell, BellOff, Radio, RefreshCw } from "lucide-react"
import { benchmarks, marketSnapshots } from "@/lib/playground/founder-demo-fixtures"
import { EmptyState, FilterButtons, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import { WorkspaceViews } from "./workspace-views"
import styles from "./founder-demo.module.css"

const filters = [{ id: "all", label: "All updates" }, { id: "watchlist", label: "Watched only" }] as const

export function MarketIntelligence() {
  const { state, dispatch } = useFounderDemo()
  const [filter, setFilter] = useState<"all" | "watchlist">("all")
  const snapshotIndex = marketSnapshots[state.snapshot] ? state.snapshot : 0
  const snapshot = marketSnapshots[snapshotIndex]
  const updates = snapshot.updates.filter(({ source }) => filter === "all" || (source !== "market" && state.watchlist.includes(source)))

  return (
    <>
      <PageHeading
        title="Market intelligence"
        scenery="rail"
        description="Compare sample competitor offers and follow changes on your watchlist."
        action={<button type="button" className={styles.primary} onClick={() => dispatch({ type: "set-snapshot", snapshot: (snapshotIndex + 1) % marketSnapshots.length })}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh sample feed
        </button>}
      />
      <WorkspaceViews />
      <div className={styles.marketLayout}>
        <section className={styles.panel} aria-label="Market feed">
          <SectionHeading title="Market feed" description="Simulated snapshots for the home monitoring market." />
          <div className={styles.feedTools}>
            <FilterButtons options={filters} active={filter} select={setFilter} label="Market update filter" />
            <p className={styles.snapshotLabel} role="status">Snapshot {snapshotIndex + 1} of {marketSnapshots.length} <span aria-hidden="true">·</span> {snapshot.label}</p>
          </div>
          {updates.length ? (
            <ul className={styles.marketFeed}>
              {updates.map((update) => (
                <li key={update.title}>
                  <span className={styles.iconTile}><Radio size={17} aria-hidden="true" /></span>
                  <div><p className={styles.rowMeta}>{update.category}</p><h3>{update.title}</h3><p>{update.detail}</p></div>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No watched updates in this snapshot" description="Watch a competitor or switch to all updates." icon={BellOff} />}
        </section>
        <section className={styles.panel} aria-label="Competitor watchlist">
          <SectionHeading title="Competitor watchlist" description={state.watchlist.length + " watched · Sample companies"} />
          <ul className={styles.watchList}>
            {benchmarks.map((benchmark) => {
              const watched = state.watchlist.includes(benchmark.id)
              return (
                <li key={benchmark.id}>
                  <div className={styles.watchHeader}>
                    <span className={styles.initials} aria-hidden="true">{benchmark.initials}</span>
                    <div><h3>{benchmark.name}</h3><p className={styles.rowMeta}>{benchmark.segment}</p></div>
                    <button className={styles.iconButton} type="button" aria-pressed={watched} aria-label={`Watch ${benchmark.name}`}
                      title={watched ? "Remove from watchlist" : "Add to watchlist"} onClick={() => dispatch({ type: "toggle-watch", id: benchmark.id })}>
                      {watched ? <Bell size={17} fill="currentColor" aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
                    </button>
                  </div>
                  <p><strong>{benchmark.position}</strong> · {benchmark.offer}</p>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </>
  )
}
