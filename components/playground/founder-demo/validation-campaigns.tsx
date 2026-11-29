"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, CircleCheck, ClipboardList, Pencil, Play, Plus, Target } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { campaignHref, campaignStatuses, formatRate, shortDate, summarizeRounds, type Campaign } from "@/lib/playground/founder-demo"
import { audiences, methods, sampleRounds, type Audience, type CampaignMethod } from "@/lib/playground/founder-demo-fixtures"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { EmptyState, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import { WorkspaceViews } from "./workspace-views"
import styles from "./founder-demo.module.css"

function CampaignEditor({ current }: { current?: Campaign }) {
  const { product, dispatch } = useFounderDemo()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get("name") ?? "").trim()
    const assumption = String(fields.get("assumption") ?? "").trim()
    if (!name || !assumption) {
      setError("Enter a campaign name and the assumption it will test.")
      return
    }
    const id = current?.id ?? crypto.randomUUID()
    dispatch({
      type: "save-campaign", productId: product.id, id,
      campaign: { name, assumption, target: Number(fields.get("target")), audience: fields.get("audience") as Audience, method: fields.get("method") as CampaignMethod },
    })
    setOpen(false)
    if (!current) router.push(campaignHref(id), { scroll: false })
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setError(""); setOpen(next) }}>
      <DialogTrigger asChild>
        <button type="button" className={current ? styles.secondary : styles.primary}>
          {current ? <Pencil size={16} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
          {current ? "Edit draft" : "New campaign"}
        </button>
      </DialogTrigger>
      <DialogContent className={styles.dialog}>
        <DialogTitle>{current ? "Edit campaign draft" : "New campaign"}</DialogTitle>
        <DialogDescription>Choose a method and set an interest target before launching the demo.</DialogDescription>
        <form className={styles.form} onSubmit={save}>
          <div className={styles.field}>
            <label htmlFor="demo-campaign-name">Campaign name</label>
            <input id="demo-campaign-name" name="name" defaultValue={current?.name} maxLength={72} required />
          </div>
          <div className={styles.fieldGrid}>
            <div className={styles.field}>
              <label htmlFor="demo-campaign-audience">Target audience</label>
              <select id="demo-campaign-audience" name="audience" defaultValue={current?.audience ?? product.audience}>
                {Object.entries(audiences).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="demo-campaign-method">Experiment method</label>
              <select id="demo-campaign-method" name="method" defaultValue={current?.method ?? "waitlist"}>
                {Object.entries(methods).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-campaign-assumption">Assumption</label>
            <textarea id="demo-campaign-assumption" name="assumption" defaultValue={current?.assumption} rows={3} maxLength={280} required />
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-campaign-target">Interest target (%)</label>
            <input id="demo-campaign-target" name="target" type="number" inputMode="numeric" min={1} max={100} defaultValue={current?.target ?? 25} required />
            <p>Share of people reached who ask to take the next step.</p>
          </div>
          {error && <p role="alert" className={styles.formError}>{error}</p>}
          <button type="submit" className={styles.primary}>{current ? "Save draft" : "Create draft"}</button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function CampaignDetail({ campaign }: { campaign: Campaign }) {
  const { product, dispatch } = useFounderDemo()
  const metrics = summarizeRounds(campaign.rounds)
  const batchesLeft = sampleRounds[campaign.method].length - campaign.rounds.length
  const running = campaign.status === "running"
  const completed = campaign.status === "completed"
  const pendingFocus = useRef(false)
  const addResponses = useRef<HTMLButtonElement>(null)
  const outcome = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    if (running) addResponses.current?.focus()
    if (completed) outcome.current?.focus()
  }, [running, completed])

  function changeStatus(status: "running" | "completed") {
    pendingFocus.current = true
    dispatch({ type: "campaign-status", productId: product.id, id: campaign.id, status })
  }

  return (
    <section className={styles.panel} aria-label="Campaign details">
      <header className={styles.detailHeading}>
        <span className={styles.iconTile}><Target size={19} aria-hidden="true" /></span>
        <div><p className={styles.rowMeta}>{methods[campaign.method]} <span aria-hidden="true">·</span> {audiences[campaign.audience]}</p><h2>{campaign.name}</h2></div>
        <span className={styles.status} data-tint={campaign.status === "draft" ? "neutral" : "blue"} role="status">{campaignStatuses[campaign.status]}</span>
      </header>
      <div className={styles.assumptionBox}>
        <h3>Assumption</h3>
        <p>{campaign.assumption}</p>
      </div>
      <dl className={styles.inlineMetrics} aria-label="Campaign results">
        <div><dt>Reached</dt><dd>{metrics.reached}</dd></div>
        <div><dt>Interested</dt><dd>{metrics.interested}</dd></div>
        <div><dt>Interest rate</dt><dd>{formatRate(metrics.interestRate)}</dd></div>
        <div><dt>Target</dt><dd>{campaign.target}%</dd></div>
      </dl>

      {campaign.status === "draft" && (
        <div className={styles.buttonRow}>
          <button className={styles.primary} type="button" onClick={() => changeStatus("running")}>
            <Play size={16} aria-hidden="true" /> Launch demo campaign
          </button>
          <CampaignEditor current={campaign} />
        </div>
      )}
      {running && (
        <>
          <div className={styles.buttonRow}>
            <button className={styles.primary} type="button" ref={addResponses} disabled={batchesLeft <= 0} onClick={() =>
              dispatch({ type: "campaign-round", productId: product.id, campaignId: campaign.id, id: crypto.randomUUID(), at: new Date().toISOString() })
            }><Plus size={17} aria-hidden="true" /> Add sample responses</button>
            <button className={styles.secondary} type="button" disabled={!campaign.rounds.length} onClick={() => changeStatus("completed")}>
              <CircleCheck size={16} aria-hidden="true" /> Complete campaign
            </button>
          </div>
          <p className={styles.muted} role="status">{batchesLeft > 0 ? `${batchesLeft} sample ${batchesLeft === 1 ? "batch" : "batches"} available.` : "All sample batches are recorded."}</p>
        </>
      )}
      {completed && metrics.interestRate !== null && (
        <p className={styles.outcome} role="status" ref={outcome} tabIndex={-1}><CircleCheck size={17} aria-hidden="true" />
          {metrics.interestRate >= campaign.target ? "Interest target met." : "Interest target missed."} {formatRate(metrics.interestRate)} recorded against a {campaign.target}% target.
        </p>
      )}

      <div className={styles.responseSection}>
        <h3>Response batches</h3>
        {campaign.rounds.length ? (
          <ul className={styles.rounds}>
            {[...campaign.rounds].reverse().map((round) => (
              <li key={round.id}>
                <div><strong>{round.interested} of {round.reached} showed interest</strong><time dateTime={round.at}>{shortDate(round.at)}</time></div>
                <p>{round.note}</p>
              </li>
            ))}
          </ul>
        ) : <p className={styles.muted}>Responses will appear here after you launch and add a sample batch.</p>}
        {!!campaign.rounds.length && <Link className={styles.textButton} href={routes.pilots}>Find pilot candidates <ArrowRight size={16} aria-hidden="true" /></Link>}
      </div>
    </section>
  )
}

export function ValidationCampaigns() {
  const { product } = useFounderDemo()
  const searchParams = useSearchParams()
  const requested = searchParams.get("campaign")
  const active = product.campaigns.find(({ id }) => id === requested) ?? product.campaigns[0]

  return (
    <>
      <PageHeading title="Validation campaigns" description="Set an interest target, launch a sample experiment and review its results." action={<CampaignEditor />} />
      <WorkspaceViews />
      <div className={styles.detailLayout}>
        <section className={styles.panel} aria-label="Campaigns">
          <SectionHeading title="Campaigns" description={`${product.campaigns.length} for ${product.name}`} />
          {product.campaigns.length ? (
            <ul className={styles.selectList}>
              {product.campaigns.map((campaign) => (
                <li key={campaign.id}>
                  <Link href={campaignHref(campaign.id)} aria-current={active?.id === campaign.id ? "true" : undefined} scroll={false}>
                    <span className={styles.iconTile}><ClipboardList size={17} aria-hidden="true" /></span>
                    <span><strong>{campaign.name}</strong><small>{methods[campaign.method]}</small></span>
                    <span className={styles.status} data-tint={campaign.status === "draft" ? "neutral" : "blue"}>{campaignStatuses[campaign.status]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No campaigns yet" description="Create a draft or turn a sandbox run into an experiment." icon={Target} />}
        </section>
        {active && <CampaignDetail key={active.id} campaign={active} />}
      </div>
    </>
  )
}
