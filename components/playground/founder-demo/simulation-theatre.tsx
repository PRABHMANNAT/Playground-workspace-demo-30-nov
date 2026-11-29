"use client"

import { useEffect, useState } from "react"
import { ArrowDownRight, Clapperboard, MousePointer2, RotateCcw } from "lucide-react"
import { PersonAvatar } from "../person-avatar"
import { personas, reactions, scenarios, type PersonaId, type ScenarioId } from "@/lib/playground/founder-demo-fixtures"
import type { SimulationRun } from "@/lib/playground/founder-demo"
import css from "./simulation-theatre.module.css"

type Props = { run?: SimulationRun; animate: boolean; persona: PersonaId; scenario: ScenarioId; assumption: string }
const captions = ["Reading the assumption", "Listening to the customer", "Planning the next test"]

export function SimulationTheatre({ run, animate, persona, scenario, assumption }: Props) {
  const [step, setStep] = useState(animate ? 0 : 3)
  useEffect(() => {
    if (step >= 3) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStep(3); return }
    const timer = window.setTimeout(() => setStep(step + 1), 950)
    return () => window.clearTimeout(timer)
  }, [step])
  const who = run?.persona ?? persona
  const scene = scenarios[run?.scenario ?? scenario]
  const reaction = run && reactions[run.scenario][who]
  const avatar = { operations: "vibrent_2", patient: "vibrent_10", buyer: "vibrent_11" }[who]

  return <div className={css.theatre}>
    <header><Clapperboard size={19} /><h2>Simulation theatre</h2>
      {run && <button type="button" disabled={step < 3} onClick={() => setStep(0)}><RotateCcw size={14} /> Replay</button>}
    </header>
    <div className={css.board} data-step={step}>
      <article className={css.note}><small>Assumption · {scene.title}</small><p>{run?.assumption || assumption.trim() || "What do you expect this customer to do?"}</p></article>
      <ArrowDownRight className={css.arrow} aria-hidden="true" />
      <article className={css.customer}><div className={css.person}><PersonAvatar avatar={avatar} size={32}/><strong>{personas[who].label}</strong></div>
        {reaction && step >= 1 ? <><small>{reaction.verdict}</small><blockquote>“{reaction.quote}”</blockquote></> : <p>{personas[who].priority}</p>}
      </article>
      <ArrowDownRight className={css.arrow} aria-hidden="true" />
      <article className={css.test}><small>Next test</small>{reaction && step >= 2 ? <><strong>{reaction.friction}</strong><p>{scene.nextTest}</p></> : <p>Run the scene to reveal what to test.</p>}</article>
      {run && step < 3 && <span aria-hidden="true" className={css.cursor}><MousePointer2 size={18} fill="currentColor" /> Sherlock</span>}
    </div>
    <footer role="status">{!run ? "Ready to simulate" : step < 3 ? captions[step] : "Simulation complete"}<span>Scripted scene</span></footer>
  </div>
}
