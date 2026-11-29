"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, Check, CornerDownLeft, MapPin, RotateCcw, ScanLine, Telescope } from "lucide-react"
import { PersonAvatar } from "@/components/playground/person-avatar"
import { findSampleMatches, focusLabels, previewPeople, questions, readFocus, type SearchFocus } from "@/lib/playground/sherlock-recruitment"
import { useFounderDemo } from "./workspace"
import ui from "./founder-demo.module.css"
import styles from "./sherlock-recruitment.module.css"

type Brief = { answers: string[]; followup: string }
const blank: Brief = { answers: [], followup: "" }
const firstQuestion = "What do you need to find out before your Sydney pilot?"
const starters = ["Find a medical device lawyer", "Find clinic testers", "Check hardware feasibility"]

function SearchPreview({ focus, detail, scanning, ready }: {
  focus: SearchFocus; detail: string; scanning: boolean; ready: boolean
}) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!scanning) return
    const start = performance.now()
    const timer = window.setInterval(() => setTick(Math.min(99, Math.floor((performance.now() - start) / 48))), 160)
    return () => window.clearInterval(timer)
  }, [scanning])
  const count = ready ? 2200 : Math.floor(2200 * tick / 100)
  const matches = findSampleMatches(focus, detail)
  const status = !scanning ? ready ? "Review complete" : "Awaiting brief" :
    tick < 30 ? "Filtering by location" : tick < 65 ? "Reading profile experience" : "Matching the brief"
  return <section className={styles.preview} aria-label="Sherlock search preview">
    <header className={styles.windowBar}><span><ScanLine size={16} /> Search preview</span><span className={styles.location}><MapPin size={13} /> Sydney</span></header>
    <div className={styles.instrument}>
      <div className={styles.scanLabel}><span>Simulated tester network</span><span>{ready ? "Complete" : scanning ? "Scanning" : "Standby"}</span></div>
      <p className={styles.readout}>{count.toLocaleString("en-AU")} <span>/ 2,200</span></p>
      <div className={styles.track} aria-hidden="true"><i style={{ width: (ready ? 100 : tick) + "%" }} /></div>
      <p className={styles.phase} role="status">{status}</p>
      <div className={styles.film} aria-hidden="true" data-scanning={scanning}>
        <div className={styles.reel}>
          {[0, 1].map(copy => <div className={styles.frames} key={copy}>
            {previewPeople.map(person => <div key={person.name} className={styles.frame}>
              <PersonAvatar avatar={person.avatar} size={38} /><span>{person.name.split(" ")[0]}</span>
            </div>)}
          </div>)}
        </div>
        {scanning && <i className={styles.beam} />}
      </div>
    </div>
    <div className={styles.matchArea}>
      <h3>{ready ? focusLabels[focus] + " matches" : "Profile matches"}</h3>
      {ready ? <ul>{matches.map(person => <li key={person.name}>
        <PersonAvatar avatar={person.avatar} size={36} />
        <div><strong>{person.name}</strong><small>{person.role}</small><p>{person.reason}</p>
          <Link href={person.href} aria-label={person.action + " with " + person.name}>{person.action} <ArrowRight size={13} /></Link>
        </div>
      </li>)}</ul> : <p>{scanning ? "Sherlock is comparing sample profiles with your brief." : "Answer three questions to see who could help and why."}</p>}
    </div>
  </section>
}

export function SherlockRecruitment() {
  const { product } = useFounderDemo()
  const storageKey = "playground:sherlock-brief:" + product.id
  const [brief, setBrief] = useState<Brief>(blank)
  const [loaded, setLoaded] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [showFirst, setShowFirst] = useState(false)
  const [draft, setDraft] = useState("")
  const [hint, setHint] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const conversation = useRef<HTMLDivElement>(null)
  const { answers, followup } = brief
  const step = answers.length
  const initialFocus = readFocus(answers[0] ?? "")
  const secondFocus = initialFocus === "hardware" ? "claims" : "hardware"
  const activeFocus = followup && !showFirst ? secondFocus : initialFocus
  const prompts = questions[initialFocus]
  const questionsAsked = [firstQuestion, prompts.artifact, prompts.decision]
  const followupPrompt = secondFocus === "hardware"
    ? "A pilot can surface design issues. Shall I look for Sydney engineers who can check the enclosure and component supply?"
    : "Before involving a clinic, would you like someone to review the product claims and pilot paperwork?"
  const followupLabel = secondFocus === "hardware" ? "Check technical experts" : "Find a medical device lawyer"
  const choices = [starters, prompts.samples, prompts.outcomes][step] ?? [followupLabel]

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null")
      if (Array.isArray(saved?.answers) && saved.answers.length <= 3 &&
          saved.answers.every((answer: unknown) => typeof answer === "string") && typeof saved.followup === "string") setBrief(saved)
    } catch { /* The search also works in memory. */ }
    setLoaded(true)
  }, [storageKey])
  useEffect(() => {
    if (loaded) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(brief)) } catch { /* Storage is optional. */ }
    }
  }, [brief, loaded, storageKey])
  useEffect(() => {
    if (!scanning) return
    const timer = window.setTimeout(() => setScanning(false), 4800)
    return () => window.clearTimeout(timer)
  }, [scanning])
  useEffect(() => {
    const pane = conversation.current
    if (pane) pane.scrollTop = pane.scrollHeight
  }, [brief, scanning])

  function send(value: string) {
    const reply = value.trim()
    if (!reply || scanning || followup || !loaded) return
    if (step === 3 && (/\b(no|stop|cancel|skip|later)\b/i.test(reply) || !/\b(ok\w*|yes|sure|go|check|find|search|tech\w*|engineer\w*|lawyer|review|please)\b/i.test(reply))) {
      setHint("Choose the suggested search to continue, or open a profile from the first scan.")
      return
    }
    setHint("")
    setDraft("")
    if (step < 3) setBrief({ answers: [...answers, reply], followup: "" })
    else setBrief({ answers, followup: reply })
    if (step >= 2) { setScanning(true); setShowFirst(false) }
    else input.current?.focus()
  }

  function submit(event: FormEvent) { event.preventDefault(); send(draft) }

  return <div className={styles.layout}>
    <section className={styles.chat} aria-label="Recruitment brief">
      <header className={styles.chatHead}>
        <span className={styles.mark}><Telescope size={21} aria-hidden="true" /></span>
        <div><h2>Sherlock</h2><p>Recruitment brief</p></div>
        {step > 0 && <button type="button" className={ui.iconButton} title="Start a new search" aria-label="Start a new search" onClick={() => {
          setBrief(blank); setScanning(false); setShowFirst(false); setDraft(""); setHint("")
        }}><RotateCcw size={16} /></button>}
      </header>
      <div className={styles.transcript} ref={conversation} role="log" aria-label="Sherlock conversation" aria-live="polite">
        {questionsAsked.slice(0, step + 1).map((question, index) => <div className={styles.turn} key={index}>
          <p className={styles.speaker}>Sherlock</p><p>{question}</p>
          {answers[index] && <p className={styles.reply}><span className="sr-only">Your reply. </span>{answers[index]}</p>}
        </div>)}
        {step === 3 && <div className={styles.turn}>
          <p className={styles.speaker}>Sherlock</p>
          <p>{scanning && !followup ? "Searching the Sydney sample network for this brief…" : followupPrompt}</p>
          {followup && <><p className={styles.reply}>{followup}</p><p>{scanning ? "Running a second scan with the new specialty…" : "Your second shortlist is ready. Open a profile to plan the next conversation."}</p></>}
        </div>}
      </div>
      {!scanning && !followup && <div className={styles.composer}>
        <div className={styles.suggestions} aria-label="Suggested replies">{choices.map(choice =>
          <button type="button" key={choice} disabled={!loaded} onClick={() => send(choice)}>{choice}</button>
        )}</div>
        <form onSubmit={submit}><label className="sr-only" htmlFor="sherlock-reply">Your reply to Sherlock</label>
          <input id="sherlock-reply" ref={input} maxLength={280} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write a reply…" />
          <button aria-label="Send reply" type="submit" disabled={!draft.trim()}><CornerDownLeft size={17} /></button>
        </form>
        {hint && <p role="status">{hint}</p>}
      </div>}
      {followup && !scanning && <div className={styles.searchHistory}><Check size={16} />
        <button type="button" onClick={() => setShowFirst(!showFirst)}>{showFirst ? "Show second shortlist" : "Revisit first shortlist"}</button></div>}
    </section>
    <SearchPreview key={activeFocus + "-" + scanning} focus={activeFocus} detail={answers.slice(1).join(" ") + " " + followup} scanning={scanning} ready={step === 3 && !scanning} />
  </div>
}
