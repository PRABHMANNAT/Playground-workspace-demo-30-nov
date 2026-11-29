"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ChartNoAxesCombined, Compass, FlaskConical, UsersRound } from "lucide-react"
import { formatRate, nextDecision, productMetrics } from "@/lib/playground/founder-demo"
import { audiences } from "@/lib/playground/founder-demo-fixtures"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { FilterButtons, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import { WorkspaceViews } from "./workspace-views"
import styles from "./founder-demo.module.css"

const topics = [
  { id: "demand", label: "Demand", icon: ChartNoAxesCombined },
  { id: "assumption", label: "Assumptions", icon: FlaskConical },
  { id: "pilots", label: "Pilot readiness", icon: UsersRound },
] as const

type Topic = (typeof topics)[number]["id"]

export function ValidationAgent() {
  const { product } = useFounderDemo()
  const [topic, setTopic] = useState<Topic>("demand")
  const metrics = productMetrics(product)
  const next = nextDecision(product)
  const challenges = {
    demand: {
      question: "What would convince you there’s demand?",
      observation: metrics.reached
        ? `${metrics.interested} of ${metrics.reached} people in the sample campaigns showed interest (${formatRate(metrics.interestRate)}).`
        : "There are no campaign responses for this product yet.",
      challenge: "Count prospects who agree to a dated follow-up. Asking for more information is a different signal from giving you time.",
      href: routes.evidence, action: "Review demand evidence",
    },
    assumption: {
      question: "Which assumption could change your plan?",
      observation: product.runs.length
        ? `The latest simulation tested “${product.runs[0].assumption}”`
        : `The product goal is “${product.goal}”`,
      challenge: "Write down the observation that would make you revise the plan. Use it to set a threshold before running a campaign.",
      href: routes.sandbox, action: "Open Sherlock Sandbox",
    },
    pilots: {
      question: "Can a prospect commit to a first use?",
      observation: metrics.invited
        ? `${metrics.confirmed} of ${metrics.invited} invited prospects confirmed.`
        : `There are no demo invites yet. The current audience is ${audiences[product.audience].toLowerCase()}.`,
      challenge: "Ask a prospect to name a trial owner, a first task and a date to review what happened.",
      href: routes.pilots, action: "Review pilot candidates",
    },
  }
  const selected = challenges[topic]
  const TopicIcon = (topics.find(({ id }) => id === topic) ?? topics[0]).icon

  return (
    <>
      <PageHeading title="Decision review" description="Get a next step and challenge the decision you’re about to make." scenery="wildflowers" />
      <WorkspaceViews />
      <div className={styles.agentLayout}>
        <section className={`${styles.recommendation} ${styles.agentRecommendation}`} aria-label="Current recommendation">
          <p className={styles.overline}><Compass size={17} aria-hidden="true" /> Current recommendation</p>
          <h2>{next.title}</h2>
          <p>{next.detail}</p>
          <Link className={styles.recommendationLink} href={next.href}>{next.action}<ArrowRight size={17} aria-hidden="true" /></Link>
        </section>
        <section className={styles.panel} aria-label="Challenge a decision">
          <SectionHeading title="Challenge a decision" />
          <FilterButtons options={topics} active={topic} select={setTopic} label="Decision topic" />
          <div className={styles.agentAnswer} aria-live="polite">
            <span className={styles.iconTile}><TopicIcon size={18} aria-hidden="true" /></span>
            <h3>{selected.question}</h3>
            <p>{selected.observation}</p>
            <p>{selected.challenge}</p>
            <Link className={styles.textButton} href={selected.href}>{selected.action}<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </div>

      <section className={styles.signalStrip} aria-label="Inputs used by the demo agent">
        <div><FlaskConical size={18} aria-hidden="true" /><span><strong>{product.runs.length}</strong> saved simulations</span></div>
        <div><ChartNoAxesCombined size={18} aria-hidden="true" /><span><strong>{metrics.interested}</strong> interested prospects</span></div>
        <div><UsersRound size={18} aria-hidden="true" /><span><strong>{metrics.confirmed}</strong> confirmed demo pilots</span></div>
        <p>Recommendations update when you change the demo’s evidence.</p>
      </section>
    </>
  )
}
