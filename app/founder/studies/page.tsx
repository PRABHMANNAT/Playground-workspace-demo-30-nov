import type { Metadata } from "next"
import Link from "next/link"
import { CreateStudyForm, StudyStatusForm } from "@/components/playground/study-forms"
import { getPlaygroundAccount, listStudies } from "@/lib/playground/database"
import { signInHref } from "@/lib/playground/routes"
import { getWorkspaceSession } from "@/lib/playground/session"

export const metadata: Metadata = { title: "Studies" }

export default async function FounderStudiesPage() {
  const [account, session] = await Promise.all([getPlaygroundAccount(), getWorkspaceSession()])
  const studies = account?.role === "founder" ? await listStudies(account) : null

  return (
    <>
      <header className="pg-page-heading"><h1>Studies</h1><p>Describe the task you want people to try and who should test it.</p></header>
      {studies ? (
        <div className="pg-profile-grid">
          <section aria-labelledby="new-study"><h2 id="new-study">New study</h2><CreateStudyForm /></section>
          <section aria-labelledby="recent-studies" className="pg-profile-facts">
            <h2 id="recent-studies">Recent studies</h2>
            {studies.length ? (
              <ul className="pg-study-list">
                {studies.map((study) => (
                  <li key={study.id}>
                    <h3>{study.title}</h3>
                    <p className="pg-fine">{study.status === "open" ? "Open" : study.status === "draft" ? "Draft" : "Closed"}</p>
                    <p>{study.task}</p>
                    <StudyStatusForm key={study.status} study={study} />
                  </li>
                ))}
              </ul>
            ) : <p className="pg-fine">Saved study drafts appear here.</p>}
          </section>
        </div>
      ) : (
        <section className="pg-empty">
          <h2>Studies require a connected founder account</h2>
          {!session && <Link className="pg-text-link" href={signInHref("founder", "/founder/studies")}>Sign in</Link>}
        </section>
      )}
    </>
  )
}
