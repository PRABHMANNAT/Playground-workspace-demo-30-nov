import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { TesterDirectory } from "@/components/playground/tester-directory"
import { TesterSearch } from "@/components/playground/tester-search"
import { getPlaygroundAccount, searchPublishedTesters } from "@/lib/playground/database"
import { demoTesters } from "@/lib/playground/testers"

export const metadata: Metadata = { title: "Founder workspace" }

function TestBriefExample() {
  return (
    <aside className="pg-field-note" aria-labelledby="field-note-title">
      <h2 id="field-note-title">A useful test starts with a task</h2>
      <p>“Can someone find the return policy on a phone?” gives a tester something specific to try.</p>
      <svg className="pg-test-trace" viewBox="0 0 328 108" fill="none" aria-hidden="true">
        <path d="M16 54h55l40-34h69l40 34h92M71 54l40 34h69l40-34M145 20v68" className="pg-trace-base" />
        <path d="M16 54h55l40 34h69l40-34h92" className="pg-trace-path" />
        <path d="M119 12v16m-8-8h16m43 68h20m-10-10v20M253 47v14m-7-7h14" className="pg-trace-tick" />
        <circle cx="16" cy="54" r="5" className="pg-trace-node" />
        <circle cx="71" cy="54" r="5" className="pg-trace-node" />
        <circle cx="220" cy="54" r="5" className="pg-trace-node" />
        <rect x="306" y="48" width="12" height="12" rx="1" className="pg-trace-end" />
      </svg>
    </aside>
  )
}

export default async function FounderPage() {
  const account = await getPlaygroundAccount()
  const live = account?.role === "founder"
  const testers = live ? (await searchPublishedTesters("", 1)).testers.slice(0, 3) : demoTesters

  return (
    <>
      <section className="pg-hero" aria-labelledby="founder-title">
        <div className="pg-hero-content">
          <h1 id="founder-title">Find testers who fit your study.</h1>
          <p className="pg-lead">Describe the flow you want tested. See how people with the right experience would approach it.</p>
          <TesterSearch />
        </div>
        <TestBriefExample />
      </section>

      <section className="pg-section" aria-labelledby="tester-directory-title">
        <header className="pg-section-heading">
          <div>
            <h2 id="tester-directory-title">{live ? "Tester directory" : "Example tester profiles"}</h2>
            <p>{live ? "Testers who have made their profiles visible to founders." : "Fictional profiles showing what you can compare before a session."}</p>
          </div>
          <Link className="pg-text-link" href="/founder/testers">Browse directory <ArrowRight size={16} aria-hidden="true" /></Link>
        </header>
        {testers.length > 0 ? <TesterDirectory testers={testers} /> : <div className="pg-empty">No testers have published a profile yet.</div>}
      </section>
    </>
  )
}
