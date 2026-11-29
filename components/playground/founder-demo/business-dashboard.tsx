"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Box, ChartNoAxesCombined, ClipboardList, Compass, FileSearch, Folder, MessageCircle, Newspaper, Pencil, Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { evidenceFor, evidenceSources, formatRate, nextDecision, productMetrics, type DemoProduct } from "@/lib/playground/founder-demo"
import { audiences, marketSnapshots, type Audience } from "@/lib/playground/founder-demo-fixtures"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { DashboardCalendar, DashboardDate } from "./dashboard-calendar"
import { EmptyState, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import styles from "./founder-demo.module.css"

function ProductEditor({ current }: { current?: DemoProduct }) {
  const { dispatch } = useFounderDemo()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get("name") ?? "").trim()
    const goal = String(fields.get("goal") ?? "").trim()
    if (!name || !goal) {
      setError("Enter a product name and a validation goal.")
      return
    }
    dispatch({
      type: "save-product",
      id: current?.id ?? crypto.randomUUID(),
      product: { name, goal, audience: fields.get("audience") as Audience },
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setError(""); setOpen(next) }}>
      <DialogTrigger asChild>
        <button type="button" className={styles.iconButton} aria-label={current ? "Edit product" : "New product"} title={current ? "Edit product" : "New product"}>
          {current ? <Pencil size={15} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
        </button>
      </DialogTrigger>
      <DialogContent className={styles.dialog}>
        <DialogTitle>{current ? "Edit product" : "New product"}</DialogTitle>
        <DialogDescription>Set the audience and the question you want to answer.</DialogDescription>
        <form className={styles.form} onSubmit={save}>
          <div className={styles.field}>
            <label htmlFor="demo-product-name">Product name</label>
            <input id="demo-product-name" name="name" defaultValue={current?.name} maxLength={64} required />
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-product-audience">Target audience</label>
            <select id="demo-product-audience" name="audience" defaultValue={current?.audience ?? "clinic"}>
              {Object.entries(audiences).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-product-goal">Validation goal</label>
            <textarea id="demo-product-goal" name="goal" defaultValue={current?.goal} rows={3} maxLength={240} required />
          </div>
          {error && <p className={styles.formError} role="alert">{error}</p>}
          <button type="submit" className={styles.primary}>{current ? "Save changes" : "Create product"}</button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function BusinessDashboard() {
  const { state, product, dispatch } = useFounderDemo()
  const metrics = productMetrics(product)
  const next = nextDecision(product)
  const evidence = evidenceFor(product)
  const snapshot = marketSnapshots[state.snapshot] ?? marketSnapshots[0]
  const card = `${styles.panel} ${styles.homeCard}`

  return (
    <>
      <header className={styles.dashboardHero} data-enter="">
        <p>Your Playground</p>
        <h1>Dashboard<span aria-hidden="true">.</span></h1>
        <DashboardDate />
      </header>
      <div className={styles.dashboardOverview}>
        <section className={card} aria-label="Recent projects">
          <SectionHeading title="Recent projects" description={state.products.length + " total · Founder demo"} icon={Folder} action={<ProductEditor />} />
          <ul className={styles.projectList} aria-label="Projects">
            {state.products.map((item) => (
              <li key={item.id}>
                <button type="button" aria-pressed={item.id === product.id} onClick={() => dispatch({ type: "select-product", id: item.id })}>
                  <span className={styles.iconTile}><Box size={15} aria-hidden="true" /></span>
                  <span><strong>{item.name}</strong><small>{audiences[item.audience]}</small></span>
                </button>
                {item.id === product.id && <ProductEditor current={item} />}
              </li>
            ))}
          </ul>
          <div className={styles.projectLinks}>
            <Link href={routes.campaigns}><ClipboardList size={15} aria-hidden="true" /><span>Validation campaigns</span><ArrowUpRight size={14} aria-hidden="true" /></Link>
            <Link href={next.href} title={next.detail}><Compass size={15} aria-hidden="true" /><span>{next.action}</span><ArrowUpRight size={14} aria-hidden="true" /></Link>
          </div>
        </section>
        <section className={card} aria-label="Feedback">
          <SectionHeading title="Feedback" description={evidence.length + (evidence.length === 1 ? " record" : " records")} icon={MessageCircle}
            action={<Link href={routes.evidence} className={styles.iconButton} aria-label="View all feedback" title="View all feedback"><ArrowUpRight size={16} aria-hidden="true" /></Link>} />
          {evidence.length
            ? <ul className={styles.feedbackList}>
                {evidence.slice(0, 2).map((record) => <li key={record.id}>
                  <p className={styles.rowMeta}>{evidenceSources[record.source]}</p>
                  <Link href={record.href}>{record.title}</Link>
                  <p>{record.detail}</p>
                </li>)}
              </ul>
            : <EmptyState icon={FileSearch} title="No feedback yet" description="Add a simulation or campaign response to start the record." />}
        </section>
        <section className={card} aria-label="Results">
          <SectionHeading title="Results" description="Sample product metrics" icon={ChartNoAxesCombined}
            action={<Link href={routes.evidence} className={styles.iconButton} aria-label="Open evidence dashboard" title="Open evidence dashboard"><ArrowUpRight size={16} aria-hidden="true" /></Link>} />
          <dl className={styles.resultRows}>
            <div><dt>People reached</dt><dd>{metrics.reached}</dd></div>
            <div><dt>Showed interest</dt><dd>{metrics.interested} <small>· {formatRate(metrics.interestRate)}</small></dd></div>
            <div><dt>Confirmed pilots</dt><dd>{metrics.confirmed}</dd></div>
          </dl>
          <Link className={styles.homeLink} href={routes.pilots}>Pilot recruitment <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
      </div>
      <div className={styles.dashboardDetails}>
        <DashboardCalendar />
        <section className={card} aria-label="Industry news">
          <SectionHeading title="Industry news" description="MedTech sample feed" icon={Newspaper}
            action={<Link href={routes.market} className={styles.iconButton} aria-label="Open market intelligence" title="Open market intelligence"><ArrowUpRight size={16} aria-hidden="true" /></Link>} />
          <ul className={styles.newsRows}>
            {snapshot.updates.map(({ title, category }) => (
              <li key={title}>
                <Link href={routes.market}>
                  <span className={styles.iconTile}><Newspaper size={18} aria-hidden="true" /></span>
                  <span><strong>{title}</strong><small>{category} · {snapshot.label}</small></span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
