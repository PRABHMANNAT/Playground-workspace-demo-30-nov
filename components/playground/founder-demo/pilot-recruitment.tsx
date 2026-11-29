"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, Check, ChevronRight, CircleCheck, Search, UserPlus, UsersRound } from "lucide-react"
import { PersonAvatar } from "@/components/playground/person-avatar"
import { pilotStages, productMetrics, stageFor, type PilotStage } from "@/lib/playground/founder-demo"
import { audiences, candidates, type CandidateId } from "@/lib/playground/founder-demo-fixtures"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { SherlockRecruitment } from "./sherlock-recruitment"
import { EmptyState, FilterButtons, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import styles from "./founder-demo.module.css"

const filters = [
  { id: "qualified", label: "Qualified" },
  { id: "all", label: "All prospects" },
  { id: "pipeline", label: "In pipeline" },
] as const

type ProspectFilter = (typeof filters)[number]["id"]

export function PilotRecruitment() {
  const requested = useSearchParams().get("candidate")
  return <PilotWorkspace key={requested} requested={requested} />
}

function PilotWorkspace({ requested }: { requested: string | null }) {
  const [view, setView] = useState<"search" | "directory">(requested ? "directory" : "search")
  return (
    <>
      <PageHeading title="Pilot recruitment" description="Find testers and specialists for your next pilot with Sherlock." scenery="winter" />

      <FilterButtons label="Recruitment view" options={[{ id: "search", label: "Sherlock search" }, { id: "directory", label: "Pilot pipeline" }]} active={view} select={setView} />
      {view === "search" ? <SherlockRecruitment /> : <PilotDirectory requested={requested} />}
    </>
  )
}

function PilotDirectory({ requested }: { requested: string | null }) {
  const { product, dispatch } = useFounderDemo()
  const [filter, setFilter] = useState<ProspectFilter>(requested ? "all" : "qualified")
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState<CandidateId>()
  const keyword = search.trim().toLowerCase()
  const matches = candidates.filter((candidate) => {
    if (filter === "qualified" && candidate.audience !== product.audience) return false
    if (filter === "pipeline" && !stageFor(product, candidate.id)) return false
    return [candidate.name, candidate.role, candidate.organization].some((value) => value.toLowerCase().includes(keyword))
  })
  const selected = matches.find(({ id }) => id === (selectedId ?? requested)) ?? matches[0]
  const stage = selected && stageFor(product, selected.id)
  const nextStage: PilotStage = stage === "invited" ? "confirmed" : stage === "shortlisted" ? "invited" : "shortlisted"
  const metrics = productMetrics(product)
  const pendingFocus = useRef(false)
  const outcomeRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (stage !== "confirmed" || !pendingFocus.current) return
    pendingFocus.current = false
    outcomeRef.current?.focus()
  }, [stage])

  return (
    <>
      <dl className={`${styles.metrics} ${styles.pipelineMetrics}`} aria-label="Pilot pipeline">
        <div><dt>Qualified prospects</dt><dd>{candidates.filter(({ audience }) => audience === product.audience).length}</dd></div>
        <div><dt>Shortlisted</dt><dd>{metrics.shortlisted}</dd></div>
        <div><dt>Demo invites logged</dt><dd>{metrics.invited}</dd></div>
        <div><dt>Confirmed pilots</dt><dd>{metrics.confirmed}</dd></div>
      </dl>

      <div className={styles.detailLayout}>
        <section className={styles.panel} aria-label="Sample prospects">
          <SectionHeading title="Sample prospects" description={`Audience · ${audiences[product.audience]}`} />
          <div className={styles.searchField}>
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="demo-pilot-search">Search prospects</label>
            <input id="demo-pilot-search" type="search" placeholder="Search prospects" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <FilterButtons options={filters} active={filter} select={setFilter} label="Prospect filter" />
          {matches.length ? (
            <ul className={styles.selectList}>
              {matches.map((candidate) => {
                const progress = stageFor(product, candidate.id)
                return (
                  <li key={candidate.id}>
                    <button type="button" aria-pressed={selected?.id === candidate.id} onClick={() => setSelectedId(candidate.id)}>
                      <PersonAvatar avatar={candidate.avatar} />
                      <span><strong>{candidate.name}</strong><small>{progress ? pilotStages[progress] : candidate.role}</small></span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : <EmptyState title="No matching prospects" description="Try a different search or change the prospect filter." icon={UsersRound} />}
        </section>

        {selected && (
          <section className={styles.panel} aria-label="Prospect details">
            <header className={styles.detailHeading}>
              <PersonAvatar avatar={selected.avatar} />
              <div><p className={styles.rowMeta}>{selected.organization}</p><h2>{selected.name}</h2></div>
              <span className={styles.status} data-tint={stage ? "blue" : "neutral"} role="status">{stage ? pilotStages[stage] : "Sample prospect"}</span>
            </header>
            <p className={styles.detailCopy}>{selected.detail}</p>
            <dl className={styles.factList}>
              <div><dt>Role</dt><dd>{selected.role}</dd></div>
              <div><dt>Audience</dt><dd>{audiences[selected.audience]}</dd></div>
              <div><dt>Pilot readiness</dt><dd>{selected.readiness}</dd></div>
            </dl>
            {stage === "confirmed" ? (
              <p className={styles.outcome} ref={outcomeRef} tabIndex={-1}><CircleCheck size={18} aria-hidden="true" /> Pilot commitment recorded in Evidence.</p>
            ) : (selected.audience === product.audience || stage) ? (
              <button className={styles.primary} type="button" onClick={() => {
                pendingFocus.current = nextStage === "confirmed"
                dispatch({ type: "pilot-stage", productId: product.id, event: { candidateId: selected.id, stage: nextStage, at: new Date().toISOString() } })
              }}>
                {stage === "invited" ? <Check size={17} aria-hidden="true" /> : <UserPlus size={17} aria-hidden="true" />}
                {stage === "invited" ? "Record acceptance" : stage === "shortlisted" ? "Log demo invite" : "Shortlist prospect"}
              </button>
            ) : <p className={styles.muted}>This prospect is outside the product’s target audience.</p>}
            {stage === "confirmed" && <Link className={styles.textButton} href={routes.evidence}>Review pilot evidence <ArrowRight size={16} aria-hidden="true" /></Link>}
          </section>
        )}
      </div>
    </>
  )
}
