"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Box, CalendarDays, ChevronRight, CircleCheck, ClipboardList, LayoutGrid, LogIn, Newspaper, Scale, ScanSearch, Stethoscope, Truck, UsersRound, Video } from "lucide-react"
import { useReducedMotion } from "framer-motion"
import { SherlockOrb } from "@/components/SherlockOrb"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { PlaygroundMark } from "./brand"
import { ThemeButton } from "./workspace-shell"
import styles from "./medtech-dashboard.module.css"

const specialists = [
  { role: "Medical device lawyer", topic: "Legal and regulatory questions", name: "Maya Rao", icon: Scale, agenda: "Bring your draft product claims and partnership questions to discuss with counsel." },
  { role: "Practicing physician", topic: "Clinical workflow advice", name: "Samir Patel", icon: Stethoscope, agenda: "Walk through device setup and ask where it would fit into a clinic visit." },
  { role: "3D product design engineer", topic: "Equipment modeling and design", name: "Jordan Lee", icon: Box, agenda: "Review the enclosure sketches, controls and CAD handoff for the prototype." },
  { role: "Medical hardware sourcing specialist", topic: "Suppliers and manufacturing", name: "Alex Morgan", icon: Truck, agenda: "Discuss supplier introductions, component availability and prototype lead times." },
] as const

const testers = [
  { name: "Priya Shah", focus: "Clinic device setup", background: "Clinical operations tester", evidence: "In the sample session, Priya flagged that the connection light and the ready light were easy to confuse." },
  { name: "Morgan Ellis", focus: "Home setup and accessibility", background: "Accessibility and onboarding tester", evidence: "In the sample session, Morgan looked for a plain-language confirmation after connecting the device." },
] as const

const articles = [
  { category: "Industry news", title: "Medical device news and updates", href: "https://www.fda.gov/medical-devices/medical-devices-news-and-events/cdrh-new-news-and-updates" },
  { category: "Supply chain", title: "Medical Device Shortages List", href: "https://www.fda.gov/medical-devices/medical-device-supply-chain-and-shortages/medical-device-shortages-list" },
  { category: "Prototyping", title: "3D Printing of Medical Devices", href: "https://www.fda.gov/medical-devices/products-and-medical-procedures/3d-printing-medical-devices" },
  { category: "Digital health", title: "Digital Health Center of Excellence", href: "https://www.fda.gov/medical-devices/digital-health-center-excellence" },
] as const

const times = [
  { value: "10:00", label: "10:00 AM" },
  { value: "11:30", label: "11:30 AM" },
  { value: "14:00", label: "2:00 PM" },
  { value: "16:00", label: "4:00 PM" },
] as const

type Specialist = (typeof specialists)[number]
type Call = { specialist: Specialist; date: string; time: string }
type Panel = "scan" | "brief" | Specialist

function localDate(date: Date) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  return parts.map((part) => String(part).padStart(2, "0")).join("-")
}

function PanelHeading({ icon, title, id, detail }: { icon: ReactNode; title: string; id: string; detail: string }) {
  return (
    <header className={styles.panelHeading}>
      <span className={styles.panelIcon} aria-hidden="true">{icon}</span>
      <div><h2 id={id}>{title}</h2><p>{detail}</p></div>
    </header>
  )
}

export function MedTechDashboard() {
  const [panel, setPanel] = useState<Panel | null>(null)
  const [calls, setCalls] = useState<Call[]>([])
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [tester, setTester] = useState<(typeof testers)[number]>(testers[0])
  const [scan, setScan] = useState<"ready" | "scanning" | "complete">("ready")
  const [announcement, setAnnouncement] = useState("")
  const reducedMotion = useReducedMotion()
  const returnFocus = useRef<HTMLButtonElement | null>(null)
  const testerInput = useRef<HTMLSelectElement | null>(null)
  const scanStatus = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (panel !== "scan" || scan !== "scanning") return
    const timeout = window.setTimeout(() => setScan("complete"), 1500)
    return () => window.clearTimeout(timeout)
  }, [panel, scan])

  useEffect(() => {
    if (panel !== "scan") return
    if (scan === "ready") testerInput.current?.focus()
    else scanStatus.current?.focus()
  }, [panel, scan])

  function openPanel(next: Panel, trigger?: HTMLButtonElement) {
    if (trigger) returnFocus.current = trigger
    if (next === "scan") {
      setTester(testers[0])
      setScan("ready")
    }
    if (typeof next === "object") {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setDate(localDate(tomorrow))
      setTime("")
    }
    setPanel(next)
  }

  const specialist = typeof panel === "object" ? panel : null
  const occupiedTimes = calls.filter((call) => call.date === date).map((call) => call.time)

  function planCall(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!specialist || !date || !time || occupiedTimes.includes(time)) return
    setCalls((current) => [...current, { specialist, date, time }].sort((a, b) =>
      (a.date + a.time).localeCompare(b.date + b.time)
    ))
    setAnnouncement(`Demo call added with ${specialist.name}.`)
    setPanel(null)
  }

  return (
    <div className={`pg-app ${styles.demo}`}>
      <a href="#playground-main" className="pg-skip">Skip to content</a>
      <div className={styles.layout}>
        <aside className={styles.rail} aria-label="Playground">
          <Link href="/founder" className={styles.railBrand} aria-label="Playground home"><PlaygroundMark /></Link>
          <nav aria-label="Founder dashboard">
            <a href="#playground-main" aria-label="Overview" title="Overview"><LayoutGrid aria-hidden="true" /></a>
            <a href="#experts" aria-label="Expert connections" title="Expert connections"><UsersRound aria-hidden="true" /></a>
            <a href="#tester-scans" aria-label="Tester scans" title="Tester scans"><ScanSearch aria-hidden="true" /></a>
            <a href="#calls" aria-label="Quick calls" title="Quick calls"><CalendarDays aria-hidden="true" /></a>
            <a href="#news" aria-label="MedTech news and resources" title="MedTech news and resources"><Newspaper aria-hidden="true" /></a>
          </nav>
          <div className={styles.railActions}>
            <ThemeButton />
            <Link href="/login" aria-label="Demo sign-in" title="Demo sign-in"><LogIn aria-hidden="true" /></Link>
          </div>
        </aside>

        <main className={styles.main} id="playground-main" tabIndex={-1}>
          <header className={styles.hero}>
            <p className={styles.eyebrow}>Playground <span aria-hidden="true">/</span> Founder workspace</p>
            <h1>MedTech dashboard<span>.</span></h1>
            <p className={styles.intro}>Validate your prototype with testers and the people who can help you build it.</p>
            <p className={styles.demoLabel}>Demo workspace <span aria-hidden="true">·</span> Sample profiles and calls</p>
          </header>

          <div className={styles.overview}>
            <section className={styles.panel} aria-labelledby="project-title">
              <PanelHeading id="project-title" icon={<ClipboardList />} title="Validation project" detail="1 active demo project" />
              <div className={styles.project}>
                <div className={styles.projectMeta}><span /> Prototype setup study</div>
                <h3>Home monitoring kit</h3>
                <p>Can someone unbox the kit, connect the device and tell when it’s ready?</p>
              </div>
              <button type="button" className={styles.textAction} onClick={(event) => openPanel("brief", event.currentTarget)}>
                Open test brief <ArrowRight size={16} aria-hidden="true" />
              </button>
            </section>

            <section className={styles.panel} id="experts" aria-labelledby="experts-title">
              <PanelHeading id="experts-title" icon={<UsersRound />} title="Expert connections" detail="Plan an introductory call" />
              <ul className={styles.expertList}>
                {specialists.map((expert) => (
                  <li key={expert.role}>
                    <button type="button" onClick={(event) => openPanel(expert, event.currentTarget)}>
                      <expert.icon size={16} aria-hidden="true" />
                      <span><strong>{expert.role}</strong><small>{expert.topic}</small></span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.panel} id="tester-scans" aria-labelledby="scans-title">
              <PanelHeading id="scans-title" icon={<ScanSearch />} title="Tester scans" detail="InGen Sherlock" />
              <div className={styles.scanPreview}>
                <span className={styles.initials} aria-hidden="true">PS</span>
                <div><h3>Priya Shah</h3><p>Clinic device setup</p></div>
              </div>
              <p className={styles.panelCopy}>Review a tester’s experience and sample feedback before inviting them to a study.</p>
              <div className={styles.scanActions}>
                <button type="button" className={styles.primary} onClick={(event) => openPanel("scan", event.currentTarget)}>
                  <ScanSearch size={16} aria-hidden="true" /> Scan tester profile
                </button>
                <Link className={styles.textAction} href="/founder/testers">Browse directory <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </section>
          </div>

          <div className={styles.details}>
            <section className={styles.panel} id="calls" aria-labelledby="calls-title">
              <PanelHeading id="calls-title" icon={<CalendarDays />} title="Quick calls" detail={calls.length ? `${calls.length} planned in this demo` : "Your demo agenda"} />
              <p className="sr-only" role="status">{announcement}</p>
              {calls.length ? (
                <ul className={styles.callList}>
                  {calls.map((call) => (
                    <li key={call.date + call.time}>
                      <time dateTime={`${call.date}T${call.time}`}>
                        {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${call.date}T00:00:00`))}
                        <small>{times.find((slot) => slot.value === call.time)?.label}</small>
                      </time>
                      <div><strong>{call.specialist.name}</strong><small>{call.specialist.role} · 15 min</small></div>
                      <button type="button" aria-label={`Remove call with ${call.specialist.name}`} onClick={() => {
                        setCalls((current) => current.filter((item) => item !== call))
                        setAnnouncement(`Demo call removed with ${call.specialist.name}.`)
                      }}>Remove</button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className={styles.emptyAgenda}>
                  <Video size={20} aria-hidden="true" />
                  <div><h3>No calls planned</h3><p>Choose a specialist to add a 15-minute call to this agenda.</p></div>
                </div>
              )}
              <a className={styles.textAction} href="#experts">View specialists <ArrowRight size={16} aria-hidden="true" /></a>
            </section>

            <section className={styles.panel} id="news" aria-labelledby="news-title">
              <PanelHeading id="news-title" icon={<Newspaper />} title="MedTech news & resources" detail="FDA watchlist" />
              <ul className={styles.newsList}>
                {articles.map(({ category, title, href }) => (
                  <li key={title}>
                    <a href={href} target="_blank" rel="noreferrer">
                      <span><small>{category} <span aria-hidden="true">·</span> FDA</small><strong>{title}</strong></span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>

      <Dialog open={panel !== null} onOpenChange={(open) => { if (!open) setPanel(null) }}>
        {panel !== null && (
          <DialogContent className={styles.dialog} onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnFocus.current?.focus()
          }}>
            {specialist && (
              <>
                <DialogTitle>{specialist.role}</DialogTitle>
                <DialogDescription>{specialist.name} · Sample specialist · 15-minute call</DialogDescription>
                <p className={styles.dialogCopy}>{specialist.agenda}</p>
                <form className={styles.dialogForm} onSubmit={planCall}>
                  <div className={styles.slotFields}>
                    <div className={styles.field}>
                      <label htmlFor="medtech-call-date">Date</label>
                      <input id="medtech-call-date" type="date" min={localDate(new Date())} value={date} onChange={(event) => { setDate(event.target.value); setTime("") }} required />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="medtech-call-time">Time</label>
                      <select id="medtech-call-time" value={time} onChange={(event) => setTime(event.target.value)} required>
                        <option value="">Select a time</option>
                        {times.map((slot) => <option key={slot.value} value={slot.value} disabled={occupiedTimes.includes(slot.value)}>{slot.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <p className={styles.dialogCopy}>This adds a sample call to your agenda. No invitation is sent.</p>
                  <button type="submit" className={styles.primary}><CalendarDays size={16} aria-hidden="true" /> Add demo call</button>
                </form>
              </>
            )}

            {panel === "brief" && (
              <>
                <DialogTitle>Home monitoring kit</DialogTitle>
                <DialogDescription>Prototype setup study · Sample test brief</DialogDescription>
                <p className={styles.dialogCopy}>Give testers an unopened prototype kit. Ask them to show how they would set it up without guidance.</p>
                <ol className={styles.briefSteps}>
                  <li>Unbox the kit and find the setup instructions.</li>
                  <li>Connect the device and explain what each status light means.</li>
                  <li>Point out anything that made it hard to tell whether setup was complete.</li>
                </ol>
                <button type="button" className={styles.primary} onClick={() => openPanel("scan")}>Scan a tester profile <ArrowRight size={16} aria-hidden="true" /></button>
              </>
            )}

            {panel === "scan" && (
              <>
                <DialogTitle>Scan a tester profile</DialogTitle>
                <DialogDescription>InGen Sherlock · Sample tester evidence</DialogDescription>
                {scan === "ready" && (
                  <form className={styles.dialogForm} onSubmit={(event) => { event.preventDefault(); setScan("scanning") }}>
                    <div className={styles.field}>
                      <label htmlFor="medtech-scan-tester">Tester</label>
                      <select id="medtech-scan-tester" ref={testerInput} value={tester.name} onChange={(event) => {
                        const selected = testers.find((item) => item.name === event.target.value)
                        if (selected) setTester(selected)
                      }}>
                        {testers.map((item) => <option key={item.name} value={item.name}>{item.name} · {item.focus}</option>)}
                      </select>
                    </div>
                    <button type="submit" className={styles.primary}><ScanSearch size={16} aria-hidden="true" /> Start scan</button>
                  </form>
                )}
                {scan === "scanning" && (
                  <div className={styles.scanProgress} role="status" tabIndex={-1} ref={scanStatus}>
                    <div aria-hidden="true">{reducedMotion ? <ScanSearch size={44} /> : <SherlockOrb status="analysing" />}</div>
                    <p>Scanning {tester.name}’s sample profile…</p>
                  </div>
                )}
                {scan === "complete" && (
                  <>
                    <div className={styles.scanResult} role="status" tabIndex={-1} ref={scanStatus}>
                      <CircleCheck size={20} aria-hidden="true" />
                      <div><h3>{tester.name}</h3><p>{tester.background} · {tester.focus}</p><p>{tester.evidence}</p></div>
                    </div>
                    <button type="button" className={styles.textAction} onClick={() => setScan("ready")}>Scan another tester <ArrowRight size={16} aria-hidden="true" /></button>
                  </>
                )}
              </>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
