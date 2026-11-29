"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, FlaskConical, MessageSquareQuote, Plus } from "lucide-react"
import { campaignHref, shortDate, simulationHref, type SimulationRun } from "@/lib/playground/founder-demo"
import { audiences, personas, reactions, scenarios, type PersonaId, type ScenarioId } from "@/lib/playground/founder-demo-fixtures"
import { EmptyState, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import { WorkspaceViews } from "./workspace-views"
import styles from "./founder-demo.module.css"

export function AISandbox() {
  const { product, dispatch } = useFounderDemo()
  const router = useRouter()
  const selectedId = useSearchParams().get("run")
  const [persona, setPersona] = useState<PersonaId>(() => product.runs[0]?.persona ??
    (Object.keys(personas) as PersonaId[]).find((id) => personas[id].audience === product.audience) ?? "operations")
  const [scenario, setScenario] = useState<ScenarioId>(product.runs[0]?.scenario ?? "setup")
  const [assumption, setAssumption] = useState(product.runs[0]?.assumption ?? "")
  const [error, setError] = useState("")
  const run = product.runs.find(({ id }) => id === selectedId) ?? product.runs[0]
  const result = run && reactions[run.scenario][run.persona]
  const draft = run && product.campaigns.find(({ sourceRunId }) => sourceRunId === run.id)
  const example = product.id === "home-monitoring-kit"
    ? scenarios[scenario].assumption
    : `${audiences[product.audience]} can explain when and why they would use ${product.name}.`

  function simulate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = assumption.trim()
    if (!text) {
      setError("Enter an assumption to test.")
      return
    }
    const entry: SimulationRun = { id: crypto.randomUUID(), at: new Date().toISOString(), assumption: text, persona, scenario }
    dispatch({ type: "save-run", productId: product.id, run: entry })
    router.replace(simulationHref(entry.id), { scroll: false })
    setError("")
  }

  function createCampaign() {
    if (!run) return
    const id = crypto.randomUUID()
    const setup = scenarios[run.scenario]
    dispatch({
      type: "save-campaign", productId: product.id, id, sourceRunId: run.id,
      campaign: {
        name: setup.title + " experiment",
        audience: personas[run.persona].audience,
        assumption: run.assumption,
        method: setup.method,
        target: 25,
      },
    })
    router.push(campaignHref(id))
  }

  return (
    <>
      <PageHeading title="Sherlock Sandbox" description="Test a product assumption with a simulated customer." scenery="wildflowers" />
      <WorkspaceViews />
      <div className={styles.twoColumn}>
        <section className={styles.panel} aria-label="Simulation setup">
          <SectionHeading title="Simulation setup" description="Scripted reactions vary by persona and scenario." />
          <form className={styles.form} onSubmit={simulate}>
            <div className={styles.field}>
              <label htmlFor="demo-persona">Customer persona</label>
              <select id="demo-persona" value={persona} onChange={(event) => setPersona(event.target.value as PersonaId)}>
                {Object.entries(personas).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
              </select>
              <p>{personas[persona].priority}</p>
            </div>
            <div className={styles.field}>
              <label htmlFor="demo-scenario">Scenario</label>
              <select id="demo-scenario" value={scenario} onChange={(event) => setScenario(event.target.value as ScenarioId)}>
                {Object.entries(scenarios).map(([id, item]) => <option key={id} value={id}>{item.title}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <div className={styles.fieldHeading}>
                <label htmlFor="demo-assumption">Assumption</label>
                <button className={styles.textButton} type="button" onClick={() => { setAssumption(example); setError("") }}>Use example</button>
              </div>
              <textarea id="demo-assumption" rows={4} maxLength={280} value={assumption} onChange={(event) => { setAssumption(event.target.value); setError("") }} required />
            </div>
            {error && <p className={styles.formError} role="alert">{error}</p>}
            <button type="submit" className={styles.primary}><FlaskConical size={17} aria-hidden="true" /> Run simulation</button>
          </form>
        </section>

        <section className={styles.panel} aria-label="Simulated reaction">
          <SectionHeading title="Simulated reaction" />
          {run && result ? (
            <div className={styles.simulationResult} aria-live="polite">
              <div className={styles.quoteBlock}>
                <div className={styles.quoteHeader}>
                  <span className={styles.iconTile}><MessageSquareQuote size={18} aria-hidden="true" /></span>
                  <div><p className={styles.rowMeta}>{scenarios[run.scenario].title}</p><h3>{personas[run.persona].label}</h3></div>
                  <span className={styles.status} data-tint="blue">{result.verdict}</span>
                </div>
                <blockquote>“{result.quote}”</blockquote>
              </div>
              <dl className={styles.factList}>
                <div><dt>Assumption tested</dt><dd>{run.assumption}</dd></div>
                <div><dt>Friction to investigate</dt><dd>{result.friction}</dd></div>
                <div><dt>Suggested next test</dt><dd>{scenarios[run.scenario].nextTest}</dd></div>
              </dl>
              {draft ? (
                <Link href={campaignHref(draft.id)} className={styles.primary}>Open linked campaign <ArrowRight size={16} aria-hidden="true" /></Link>
              ) : (
                <button type="button" className={styles.primary} onClick={createCampaign}><Plus size={17} aria-hidden="true" /> Create campaign draft</button>
              )}
            </div>
          ) : <EmptyState title="No simulation yet" description="Choose a persona and run an assumption to see a scripted reaction." icon={MessageSquareQuote} />}
        </section>
      </div>

      {!!product.runs.length && (
        <section className={styles.panel} aria-label="Recent simulations">
          <SectionHeading title="Recent simulations" description="Runs are saved to Evidence for this product." />
          <ul className={styles.selectList}>
            {product.runs.slice(0, 6).map((item) => (
              <li key={item.id}>
                <Link href={simulationHref(item.id)} aria-current={run?.id === item.id ? "true" : undefined} scroll={false}>
                  <span className={styles.iconTile}><FlaskConical size={16} aria-hidden="true" /></span>
                  <span><strong>{scenarios[item.scenario].title}</strong><small>{personas[item.persona].label}</small></span>
                  <time dateTime={item.at}>{shortDate(item.at)}</time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
